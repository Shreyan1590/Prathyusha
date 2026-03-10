'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getLectureFullDetails } from '@/app/actions/history';
import { ArrowLeft, Clock, Calendar, User, FileText, BookOpen, Quote, Download, Languages, Eye, Type } from 'lucide-react';
import { format } from 'date-fns';

export default function SessionDetail() {
    const params = useParams();
    const router = useRouter();
    const sessionId = params.id as string;
    const [lecture, setLecture] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            if (!sessionId) return;
            const data = await getLectureFullDetails(sessionId);
            setLecture(data);
            setIsLoading(false);
        };
        fetchDetails();
    }, [sessionId]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
                <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold tracking-widest text-sm uppercase animate-pulse">Decrypting Session Archive...</p>
            </div>
        );
    }

    if (!lecture) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
                <FileText className="w-20 h-20 text-slate-800 mb-6" />
                <h1 className="text-3xl font-bold text-slate-400 mb-2">Archive Not Found</h1>
                <p className="text-slate-600 mb-8 max-w-md text-center">We couldn't locate the data for session <span className="text-red-400 font-mono">{sessionId}</span>. The recording might not have been finalized.</p>
                <button
                    onClick={() => router.back()}
                    className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all border border-slate-700"
                >
                    Return to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
            {/* Minimal Sticky Top Nav */}
            <nav className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/60 p-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all shadow-inner"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <h2 className="hidden md:block font-bold text-emerald-400 font-mono uppercase tracking-[0.2em] text-xs">
                            REPORT // {lecture.sessionId}
                        </h2>
                    </div>

                    <div className="flex gap-2">
                        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-lg text-sm font-bold border border-emerald-500/20 transition-all">
                            <Download className="w-4 h-4" /> EXPORT REPORT
                        </button>
                    </div>
                </div>
            </nav>

            <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">

                {/* Left Side: Header & Metadata (col-5) */}
                <div className="lg:col-span-5 space-y-8 sticky lg:top-32">
                    <header className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-bold text-emerald-400 tracking-wider">
                            <Calendar className="w-3.5 h-3.5" /> {format(new Date(lecture.startedAt), 'MMMM dd, yyyy')}
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black bg-gradient-to-r from-slate-50 to-slate-400 bg-clip-text text-transparent leading-tight tracking-tight">
                            {lecture.topic}
                        </h1>
                        <div className="flex items-center gap-6 text-slate-400 border-t border-slate-900 pt-4">
                            <div className="flex items-center gap-2">
                                <User className="w-5 h-5 text-blue-400" />
                                <span className="font-semibold text-slate-300">{lecture.lecturer}</span>
                            </div>
                            <div className="flex items-center gap-2 border-l border-slate-900 pl-6">
                                <Clock className="w-5 h-5 text-slate-600" />
                                <span className="font-mono text-sm tracking-widest">{format(new Date(lecture.startedAt), 'hh:mm a')}</span>
                            </div>
                        </div>
                    </header>

                    {/* Summary Card */}
                    <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[32px] relative overflow-hidden group shadow-2xl">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[60px] group-hover:bg-blue-500/10 transition-all" />
                        <h3 className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.2em] text-slate-500 mb-6">
                            <Quote className="w-4 h-4" /> Key Summary
                        </h3>
                        <p className="text-lg md:text-xl text-slate-300 leading-relaxed italic">
                            {lecture.summary || "No summary was provided for this session."}
                        </p>
                    </div>

                    {/* Notes Section */}
                    <div className="bg-slate-900/80 border border-slate-800 p-8 rounded-[32px] shadow-2xl">
                        <h3 className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.2em] text-slate-500 mb-6">
                            <BookOpen className="w-4 h-4 text-blue-400" /> Lecture Notes
                        </h3>
                        <div className="text-slate-400 leading-relaxed whitespace-pre-wrap">
                            {lecture.notes || "No additional notes were recorded for this session."}
                        </div>
                    </div>
                </div>

                {/* Right Side: Logs & Content (col-7) */}
                <div className="lg:col-span-7 mt-12 lg:mt-0 space-y-12">
                    {/* Transcription Content */}
                    <section className="bg-slate-900 border border-slate-800 rounded-[40px] p-8 md:p-12 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-50 bg-slate-800/40 rounded-bl-3xl border-l border-b border-slate-800 text-[10px] font-mono font-bold text-slate-600 tracking-tighter">
                            TRANSCRIPTION LOGS REPLAY
                        </div>
                        <h2 className="flex items-center gap-4 text-2xl font-black mb-10 text-slate-200">
                            <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center">
                                <Type className="w-5 h-5" />
                            </div>
                            Full Recorded Speech
                        </h2>

                        <div className="space-y-8">
                            {lecture.transcriptions.length > 0 ? (
                                lecture.transcriptions.map((t: any, idx: number) => (
                                    <div key={idx} className="group/item flex gap-6">
                                        <span className="shrink-0 font-mono text-xs text-slate-700 pt-1.5 opacity-0 group-hover/item:opacity-100 transition-all">
                                            {format(new Date(t.timestamp), 'mm:ss')}
                                        </span>
                                        <p className="text-xl md:text-2xl lg:text-3xl font-medium leading-relaxed text-slate-400 group-hover/item:text-slate-200 transition-all">
                                            {t.originalText}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-20 text-slate-700 italic border border-dashed border-slate-800 rounded-3xl">
                                    No transcription data found for this session.
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl flex flex-col items-center">
                            <Languages className="w-6 h-6 text-emerald-400 mb-2" />
                            <span className="text-2xl font-black">{lecture.translations.length}</span>
                            <span className="text-[10px] uppercase tracking-widest text-slate-600 font-bold">Translations</span>
                        </div>
                        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl flex flex-col items-center">
                            <Eye className="w-6 h-6 text-blue-400 mb-2" />
                            <span className="text-2xl font-black">{lecture.signLogs.length}</span>
                            <span className="text-[10px] uppercase tracking-widest text-slate-600 font-bold">Gestures</span>
                        </div>
                        <div className="hidden md:flex bg-slate-900/50 border border-slate-800 p-6 rounded-3xl flex-col items-center">
                            <FileText className="w-6 h-6 text-amber-500 mb-2" />
                            <span className="text-2xl font-black">{lecture.brailleLogs.length}</span>
                            <span className="text-[10px] uppercase tracking-widest text-slate-600 font-bold">Braille Bytes</span>
                        </div>
                    </div>
                </div>

            </main>

            <footer className="p-12 border-t border-slate-900 text-center text-slate-700 text-xs font-bold uppercase tracking-[0.4em]">
                END OF EDUVERSE ARCHIVE REPORT // {lecture.sessionId}
            </footer>
        </div>
    );
}
