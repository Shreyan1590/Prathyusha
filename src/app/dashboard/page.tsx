'use client';

import { useState, useEffect, useRef } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, Users, ArrowRight } from 'lucide-react';
import { createSession } from '../actions/session';

export default function TeacherDashboard() {
    const router = useRouter();
    const { socket, isConnected } = useSocket();

    const [sessionId, setSessionId] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');

    const recognitionRef = useRef<any>(null);
    const isRecordingRef = useRef(false);
    const sessionIdRef = useRef('');
    const socketRef = useRef(socket);

    useEffect(() => { isRecordingRef.current = isRecording; }, [isRecording]);
    useEffect(() => { sessionIdRef.current = sessionId; }, [sessionId]);
    useEffect(() => { socketRef.current = socket; }, [socket]);

    useEffect(() => {
        // Generate random 6-character session ID string strictly once on mount
        const initialSessionId = Math.random().toString(36).substring(2, 8).toUpperCase();
        setSessionId(initialSessionId);
        sessionIdRef.current = initialSessionId;

        // Initialize Speech Recognition
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true; // Send results as they are spoken for real-time
            recognition.lang = 'en-US';

            recognition.onresult = (event: any) => {
                let interimTranscript = '';
                let finalTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;

                        // Emit final chunk to WebSockets (Custom Server will process this!)
                        const currentSocket = socketRef.current;
                        if (currentSocket && currentSocket.connected) {
                            const text = event.results[i][0].transcript.trim();
                            if (text) {
                                currentSocket.emit('audio_chunk', { sessionId: sessionIdRef.current, text });
                            }
                        }
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                setTranscript(finalTranscript || interimTranscript);
            };

            recognition.onerror = (event: any) => {
                console.error('Speech recognition error', event.error);
                if (event.error === 'not-allowed') {
                    setIsRecording(false);
                    alert('Microphone access denied. Please allow microphone permissions.');
                }
            };

            recognition.onend = () => {
                // Auto-restart if we didn't manually stop it
                if (isRecordingRef.current) {
                    try {
                        recognition.start();
                    } catch (e) {
                        // ignore
                    }
                }
            };

            recognitionRef.current = recognition;
        } else {
            console.warn("Your browser does not support the Web Speech API.");
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    const toggleRecording = async () => {
        if (!recognitionRef.current) return;

        if (isRecordingRef.current) {
            recognitionRef.current.stop();
            setIsRecording(false);
        } else {
            // First time or resuming, ensure session is created in the database
            const created = await createSession(sessionIdRef.current);
            if (!created) {
                alert("Failed to create session in the database.");
                return;
            }

            setTranscript('');
            try {
                recognitionRef.current.start();
                setIsRecording(true);
                // Join the room as teacher
                socketRef.current?.emit('join-session', sessionIdRef.current);
            } catch (e) {
                // Ignore if it's already started
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 p-6 md:p-12 max-w-5xl mx-auto">
            <header className="mb-12 flex justify-between items-end border-b border-slate-800 pb-6">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                        Teacher Control Panel
                    </h1>
                    <p className="text-slate-400 mt-2">EduVerse Real-Time Broadcasting</p>
                </div>

                <div className="text-right">
                    <p className="text-sm font-semibold text-slate-500 tracking-widest uppercase mb-1">Session Protocol</p>
                    <div className="bg-slate-900 border-2 border-slate-700 rounded-lg px-4 py-2 font-mono text-xl text-emerald-400 font-bold tracking-[0.2em] shadow-inner">
                        {sessionId || '------'}
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                <div className="md:col-span-1 space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${isRecording ? 'from-red-500 to-rose-400' : 'from-slate-700 to-slate-600'}`} />

                        <h2 className="font-semibold text-slate-300 mb-6 flex items-center gap-2">
                            <Mic className="w-5 h-5 text-slate-400" /> Audio Capture
                        </h2>

                        <button
                            onClick={toggleRecording}
                            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300 ${isRecording
                                ? 'bg-red-500/10 text-red-400 border-2 border-red-500/50 hover:bg-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.2)]'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white border-2 border-transparent'
                                }`}
                        >
                            {isRecording ? <MicOff className="w-6 h-6 animate-pulse" /> : <Mic className="w-6 h-6" />}
                            {isRecording ? 'End Live Lecture' : 'Start Live Lecture'}
                        </button>

                        {isRecording && (
                            <p className="text-center text-sm text-slate-400 mt-4 animate-pulse">
                                Live transcription and parallel processing active.
                            </p>
                        )}
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                        <h2 className="font-semibold text-slate-300 mb-4 flex items-center gap-2">
                            <Users className="w-5 h-5 text-blue-400" /> Student View Room
                        </h2>
                        <button
                            onClick={() => router.push(`/classroom/${sessionId}`)}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-semibold transition-colors flex items-center justify-center gap-2"
                        >
                            Enter Classroom UI <ArrowRight className="w-4 h-4" />
                        </button>
                        <p className="text-xs text-slate-500 text-center mt-3">
                            Students go to the above link with your Session ID.
                        </p>
                    </div>
                </div>

                <div className="md:col-span-2">
                    <div className="h-full min-h-[400px] bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col">
                        <h2 className="font-semibold text-slate-300 mb-4 border-b border-slate-800 pb-4">
                            Real-Time Transcription Monitor
                        </h2>

                        <div className="flex-1 overflow-y-auto w-full relative">
                            {!isRecording && !transcript && (
                                <div className="absolute inset-0 flex items-center justify-center text-slate-600 italic">
                                    Press "Start Live Lecture" to begin capturing audio.
                                </div>
                            )}

                            <div className="text-2xl md:text-3xl leading-relaxed text-slate-300 font-medium">
                                {transcript}
                                {isRecording && (
                                    <span className="inline-block w-3 h-8 ml-2 bg-emerald-500 animate-pulse align-middle" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
