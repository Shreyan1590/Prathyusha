import { processBrailleChunk } from '../processing/brailleEncoder';
import { processTribalTranslation, TribalLanguage } from '../processing/tribalDictionary';
import { processSignLanguage } from '../processing/signMapper';
import { prisma } from '../lib/prisma';

interface TranscriptionPayload {
    sessionId: string;
    text: string;
    socketId?: string;
    io?: any; // Socket.io server instance (only available on custom server)
}

/**
 * The core async engine that fans out the transcription text to all 3 accessible formats in parallel.
 * This runs < 2 seconds latency. 
 */
export const runParallelTranscriptionWorkers = async (payload: TranscriptionPayload) => {
    const { sessionId, text, io } = payload;

    try {
        // We assume the Lecture exists, but we should do a safe check or connectOrCreate
        // If not existing, we skip DB logging or create a dummy to prevent crashing
        const lecture = await prisma.lecture.findUnique({ where: { sessionId } });
        const lectureId = lecture ? lecture.id : null;

        // 1. Kick off all 3 processing routines simultaneously
        const tribalLangs: TribalLanguage[] = ['Gondi', 'Santhali', 'Kurukh']; // Default broadcast target list

        // We start the promises but don't await immediately to maximize parallelism
        const braillePromise = processBrailleChunk(text);
        const signPromise = processSignLanguage(text);

        // Process top 3 tribal languages concurrently
        const tribalPromises = tribalLangs.map(lang =>
            processTribalTranslation(text, lang).then(res => ({ lang, text: res }))
        );

        // 2. Await all results
        const [brailleResult, signResult, tribalResults] = await Promise.all([
            braillePromise,
            signPromise,
            Promise.all(tribalPromises)
        ]);

        // 3. Database Write (Fire-and-forget or awaited)
        // In Vercel we would await to ensure the lambda doesn't die before write completes.
        if (lectureId) {
            // Background DB operations
            await Promise.all([
                prisma.brailleLog.create({
                    data: { lectureId, brailleText: brailleResult }
                }),
                prisma.translation.createMany({
                    data: tribalResults.map(tr => ({
                        lectureId, language: tr.lang, translatedText: tr.text
                    }))
                }),
                // Sign Language logs might be bulky, storing sequence
                prisma.signLanguageLog.create({
                    data: {
                        lectureId,
                        word: text.substring(0, 50), // Summary of the chunk
                        gestureId: JSON.stringify(signResult)
                    }
                })
            ]);
        }

        // 4. Real-time Broadcasting (if running via Custom Server)
        if (io) {
            io.to(sessionId).emit('braille_update', { text: brailleResult });
            io.to(sessionId).emit('sign_update', { sequence: signResult });
            tribalResults.forEach(tr => {
                io.to(sessionId).emit('translation_update', { language: tr.lang, text: tr.text });
            });
        }

        // If running serverless (no socket), we just return the payloads to the API route caller
        return {
            success: true,
            braille: brailleResult,
            signs: signResult,
            translations: tribalResults
        };

    } catch (error) {
        console.error("Worker Engine Failed:", error);
        return { success: false, error };
    }
};
