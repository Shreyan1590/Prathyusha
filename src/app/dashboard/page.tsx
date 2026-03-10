'use client';

import { useState, useEffect, useRef } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, Users, ArrowRight, Loader2 } from 'lucide-react';
import { createSession } from '@/app/actions/session';
import { endSession } from '@/app/actions/history';

export default function TeacherDashboard() {
    const router = useRouter();
    const { socket, isConnected } = useSocket();

    // Session Creation State
    const [facultyName, setFacultyName] = useState('');
    const [facultyId, setFacultyId] = useState('');
    const [topic, setTopic] = useState('');
    const [isSessionCreated, setIsSessionCreated] = useState(false);
    const [sessionId, setSessionId] = useState('');

    // End Session Modal State
    const [showEndModal, setShowEndModal] = useState(false);
    const [summary, setSummary] = useState('');
    const [notes, setNotes] = useState('');
    const [isEnding, setIsEnding] = useState(false);

    // Recording State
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

    const startSession = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!facultyName || !topic) {
            alert("Please fill in the faculty name and topic.");
            return;
        }

        // Generate random 6-character session ID string
        const newSessionId = Math.random().toString(36).substring(2, 8).toUpperCase();

        const created = await createSession(newSessionId, facultyName, facultyId, topic);
        if (created) {
            setSessionId(newSessionId);
            sessionIdRef.current = newSessionId;
            setIsSessionCreated(true);
        } else {
            alert("Failed to create session in the database.");
        }
    };

    const toggleRecording = async () => {
        if (!recognitionRef.current) return;

        if (isRecordingRef.current) {
            recognitionRef.current.stop();
            setIsRecording(false);
            isRecordingRef.current = false;
        } else {
            setTranscript('');
            try {
                recognitionRef.current.start();
                setIsRecording(true);
                isRecordingRef.current = true;
                // Join the room as teacher
                socketRef.current?.emit('join-session', sessionIdRef.current);
            } catch (e) {
                // Ignore if it's already started
            }
        }
    };

    const handleEndSession = async () => {
        setIsEnding(true);
        const result = await endSession(sessionId, summary, notes);
        if (result) {
            router.push('/dashboard/history');
        } else {
            alert("Failed to finalize session.");
            setIsEnding(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 p-6 md:p-12 max-w-5xl mx-auto relative">
            {/* End Session Modal */}
            {showEndModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl animate-in fade-in zoom-in duration-300">
                        <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-red-400 to-rose-400 bg-clip-text text-transparent">
                            Finalize Session
                        </h2>
                        <p className="text-slate-400 mb-8">Save a brief summary and notes for the students before ending.</p>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">Session Summary</label>
                                <textarea
                                    value={summary}
                                    onChange={(e) => setSummary(e.target.value)}
                                    rows={3}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 text-slate-200 resize-none transition-all"
                                    placeholder="Briefly describe what was covered today..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">Additional Notes</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    rows={5}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 text-slate-200 resize-none transition-all"
                                    placeholder="Enter detailed notes, links, or follow-up tasks..."
                                />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={() => setShowEndModal(false)}
                                    className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl font-bold transition-all border border-slate-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleEndSession}
                                    disabled={isEnding}
                                    className="flex-2 px-12 py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-red-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isEnding ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                                    {isEnding ? 'Finalizing...' : 'Save & End Session'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <header className="mb-12 flex justify-between items-end border-b border-slate-800 pb-6">
                <div className="flex items-center gap-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                            Teacher Dashboard
                        </h1>
                        <p className="text-slate-400 mt-1">EduVerse Real-Time Inclusive Broadcasting</p>
                    </div>
                    {isSessionCreated && (
                        <button
                            onClick={() => router.push('/dashboard/history')}
                            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-sm font-medium transition-all"
                        >
                            View History
                        </button>
                    )}
                </div>

                <div className="text-right">
                    <p className="text-sm font-semibold text-slate-500 tracking-widest uppercase mb-1">Session Protocol</p>
                    <div className="bg-slate-900 border-2 border-slate-700 rounded-lg px-4 py-2 font-mono text-xl text-emerald-400 font-bold tracking-[0.2em] shadow-inner">
                        {sessionId || '------'}
                    </div>
                </div>
            </header>

            {!isSessionCreated ? (
                <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
                    <h2 className="text-2xl font-bold mb-6 text-slate-200">Generate Classroom Session</h2>
                    <form onSubmit={startSession} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-2">Faculty Name</label>
                            <input
                                type="text"
                                value={facultyName}
                                onChange={(e) => setFacultyName(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-200"
                                placeholder="e.g. Dr. Smith"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-2">Faculty ID</label>
                            <input
                                type="text"
                                value={facultyId}
                                onChange={(e) => setFacultyId(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-200"
                                placeholder="e.g. FAC-123"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-2">Lecture Topic</label>
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-200"
                                placeholder="e.g. Advanced AI Accessibility"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-emerald-500/20"
                        >
                            Generate Classroom & Start
                        </button>
                    </form>
                </div>
            ) : (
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
                                className="w-full py-3 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/50 rounded-xl text-blue-400 font-semibold transition-colors flex items-center justify-center gap-2 mb-4"
                            >
                                Enter Classroom UI <ArrowRight className="w-4 h-4" />
                            </button>

                            <button
                                onClick={() => setShowEndModal(true)}
                                className="w-full py-3 bg-red-600/10 hover:bg-red-600/20 border border-red-600/50 rounded-xl text-red-400 font-semibold transition-colors flex items-center justify-center gap-2"
                            >
                                End Session & Save <ArrowRight className="w-4 h-4" />
                            </button>

                            <p className="text-xs text-slate-500 text-center mt-3">
                                End the session to save notes and summary.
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
            )}
        </div>
    );
}
