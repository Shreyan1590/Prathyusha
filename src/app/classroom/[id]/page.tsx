'use client';

import { useEffect, useState } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, ArrowLeft } from 'lucide-react';

import TranscriptionPanel from '@/components/containers/TranscriptionPanel';
import TribalTranslationPanel from '@/components/containers/TribalTranslationPanel';
import SignLanguagePanel from '@/components/containers/SignLanguagePanel';
import BraillePanel from '@/components/containers/BraillePanel';

import type { TribalLanguage } from '@/processing/tribalDictionary';
import type { GestureSequence } from '@/processing/signMapper';

import { getSessionData } from '@/app/actions/session';

export default function ClassroomDashboard() {
    const params = useParams();
    const router = useRouter();
    const sessionId = params.id as string;
    const { socket, isConnected } = useSocket();

    const [lectureInfo, setLectureInfo] = useState<{ lecturer: string, topic: string } | null>(null);

    // Active States for 4 Panels
    const [transcriptionStream, setTranscriptionStream] = useState('');
    const [transcriptionHistory, setTranscriptionHistory] = useState<string[]>([]);

    const [brailleStream, setBrailleStream] = useState('');
    const [brailleHistory, setBrailleHistory] = useState<string[]>([]);

    const [activeTribalLang, setActiveTribalLang] = useState<TribalLanguage>('Gondi');
    const [tribalData, setTribalData] = useState<Record<TribalLanguage, { text: string; history: string[] }>>({
        Gondi: { text: '', history: [] },
        Santhali: { text: '', history: [] },
        Kurukh: { text: '', history: [] },
        Bhili: { text: '', history: [] },
        Toda: { text: '', history: [] }
    });

    const [currentGestureSequence, setCurrentGestureSequence] = useState<GestureSequence[]>([]);

    useEffect(() => {
        const fetchHistory = async () => {
            const data = await getSessionData(sessionId);
            if (data) {
                setLectureInfo({ lecturer: data.lecturer, topic: data.topic });
                setTranscriptionHistory((data.transcriptions as any[]).map(t => t.originalText).slice(-20));
                setBrailleHistory((data.brailleLogs as any[]).map(b => b.brailleText).slice(-20));

                // Categorize translations
                const newTribalData = { ...tribalData };
                (data.translations as any[]).forEach(tr => {
                    const lang = tr.language as TribalLanguage;
                    if (newTribalData[lang]) {
                        newTribalData[lang].history.push(tr.translatedText);
                        if (newTribalData[lang].history.length > 20) newTribalData[lang].history.shift();
                    }
                });
                setTribalData(newTribalData);
            }
        };
        fetchHistory();
    }, [sessionId]);

    useEffect(() => {
        if (socket && isConnected) {
            socket.emit('join-session', sessionId);

            // Listeners
            socket.on('transcription_update', (data: { text: string }) => {
                setTranscriptionStream(data.text);
                setTranscriptionHistory(prev => {
                    // Keep only last 20 for memory
                    const updated = [...prev, data.text];
                    if (updated.length > 20) updated.shift();
                    return updated;
                });

                // Clear stream rapidly for that dynamic sentence-by-sentence effect
                setTimeout(() => setTranscriptionStream(''), 3000);
            });

            socket.on('braille_update', (data: { text: string }) => {
                setBrailleStream(data.text);
                setBrailleHistory(prev => {
                    const updated = [...prev, data.text];
                    if (updated.length > 20) updated.shift();
                    return updated;
                });
                setTimeout(() => setBrailleStream(''), 3000);
            });

            socket.on('translation_update', (data: { language: TribalLanguage, text: string }) => {
                setTribalData(prev => {
                    const langData = prev[data.language];
                    const newHistory = [...langData.history, data.text];
                    if (newHistory.length > 20) newHistory.shift();

                    return {
                        ...prev,
                        [data.language]: {
                            text: data.text,
                            history: newHistory
                        }
                    };
                });

                // Clear active text specifically for the languages
                setTimeout(() => {
                    setTribalData(prev => ({
                        ...prev,
                        [data.language]: { ...prev[data.language], text: '' }
                    }));
                }, 3000);
            });

            socket.on('sign_update', (data: { sequence: GestureSequence[] }) => {
                setCurrentGestureSequence(data.sequence);
                // It clears itself via interval loop locally within the component
            });

        }

        return () => {
            // Don't auto-disconnect from room on hot reload, but cleanup listeners
            if (socket) {
                socket.off('transcription_update');
                socket.off('braille_update');
                socket.off('translation_update');
                socket.off('sign_update');
            }
        };
    }, [socket, isConnected, sessionId]);

    if (!isConnected) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-950">
                <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col p-4 md:p-6 lg:p-8">
            {/* Header */}
            <header className="flex items-center justify-between mb-6 bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/')}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                            {lectureInfo?.topic || 'Inclusive Classroom'}
                        </h1>
                        <p className="text-slate-400 text-sm font-medium tracking-wide">
                            LECTURER: <span className="text-blue-400">{lectureInfo?.lecturer || '...'}</span> | SESSION ID: <span className="text-emerald-400 font-mono">{sessionId.toUpperCase()}</span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase">Live WebSockets Syncing</span>
                    </div>
                </div>
            </header>

            {/* 4-Panel Grid Layout */}
            <main className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 min-h-0">
                {/* Top Left: Transcription */}
                <section className="h-[400px] md:h-auto overflow-hidden">
                    <TranscriptionPanel stream={transcriptionStream} history={transcriptionHistory} />
                </section>

                {/* Top Right: Tribal Translation */}
                <section className="h-[400px] md:h-auto overflow-hidden">
                    <TribalTranslationPanel
                        translations={tribalData}
                        activeLanguage={activeTribalLang}
                        onLanguageChange={setActiveTribalLang}
                    />
                </section>

                {/* Bottom Left: Sign Language Avatar Visual */}
                <section className="h-[450px] md:h-auto overflow-hidden">
                    <SignLanguagePanel gestureSequence={currentGestureSequence} />
                </section>

                {/* Bottom Right: Braille Panel */}
                <section className="h-[400px] md:h-auto overflow-hidden">
                    <BraillePanel brailleStream={brailleStream} brailleHistory={brailleHistory} />
                </section>
            </main>

        </div>
    );
}
