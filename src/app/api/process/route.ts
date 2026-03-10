import { NextResponse } from 'next/server';
import { runParallelTranscriptionWorkers } from '@/workers/transcriptionEngine';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const { sessionId, text } = await req.json();

        if (!sessionId || !text) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
        }

        // Step 1: Save base transcription
        // If lecture doesn't exist, we skip DB logging or create a dummy
        let lectureId = null;
        const lecture = await prisma.lecture.findUnique({ where: { sessionId } });
        if (lecture) {
            lectureId = lecture.id;
            await prisma.transcription.create({
                data: { lectureId, originalText: text }
            });
        }

        // Step 2: Fire parallel workers
        // This executes Braille, Tribal, and Sign mapping
        const results = await runParallelTranscriptionWorkers({ sessionId, text });

        // Step 3: Return payload
        // The frontend client can then take this response and emit it via Socket.io 
        // to broadcast to all students instantly.
        return NextResponse.json(results);

    } catch (error: any) {
        console.error('API /process error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
