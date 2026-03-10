'use client';

import { useState, useEffect } from 'react';
import { getTeacherHistory } from '@/app/actions/history';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, FileText, ChevronRight, BookOpen, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function TeacherHistory() {
    const router = useRouter();
    const [history, setHistory] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            // In a real app, we'd get the actual logged-in facultyId
            // For now, we fetch all or a default one
            const data = await getTeacherHistory('');
            setHistory(data);
            setIsLoading(false);
        };
        fetchHistory();
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 p-6 md:p-12 max-w-6xl mx-auto">
            <header className="mb-12 flex items-center justify-between border-b border-slate-800 pb-8">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent italic">
                            LECTURE ARCHIVE
                        </h1>
                        <p className="text-slate-500 font-medium tracking-widest mt-1">TEACHER HISTORY & RECORDS</p>
                    </div>
                </div>
            </header>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-4">
                    <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                    <p className="text-slate-500 font-medium animate-pulse">RETRIVING ARCHIVES...</p>
                </div>
            ) : history.length === 0 ? (
                <div className="text-center py-32 bg-slate-900/40 border border-dashed border-slate-800 rounded-3xl">
                    <BookOpen className="w-16 h-16 text-slate-800 mx-auto mb-6" />
                    <h3 className="text-2xl font-bold text-slate-400">No Sessions Found</h3>
                    <p className="text-slate-600 mt-2">Start your first lecture to see it here.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {history.map((lecture) => (
                        <div
                            key={lecture.id}
                            onClick={() => router.push(`/history/${lecture.sessionId}`)}
                            className="group bg-slate-900/50 border border-slate-800 rounded-3xl p-8 hover:bg-slate-900 hover:border-emerald-500/30 transition-all cursor-pointer relative overflow-hidden shadow-xl"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[80px] group-hover:bg-emerald-500/10 transition-all" />

                            <div className="flex justify-between items-start mb-6">
                                <div className="p-3 bg-emerald-500/10 rounded-2xl">
                                    <FileText className="w-6 h-6 text-emerald-400" />
                                </div>
                                <span className="bg-slate-950 border border-slate-800 px-3 py-1 rounded-full text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                                    ID: {lecture.sessionId}
                                </span>
                            </div>

                            <h3 className="text-2xl font-bold text-slate-200 group-hover:text-emerald-400 transition-colors mb-2 line-clamp-1">
                                {lecture.topic}
                            </h3>

                            <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-6">
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4" />
                                    {format(new Date(lecture.startedAt), 'MMM dd, yyyy')}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Clock className="w-4 h-4" />
                                    {format(new Date(lecture.startedAt), 'hh:mm a')}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <FileText className="w-4 h-4" />
                                    {lecture._count.transcriptions} Transcriptions
                                </div>
                            </div>

                            {lecture.summary && (
                                <p className="text-slate-400 text-sm line-clamp-2 italic mb-6">
                                    "{lecture.summary}"
                                </p>
                            )}

                            <div className="flex items-center justify-between pt-6 border-t border-slate-800/50">
                                <span className="text-xs font-bold text-slate-600 uppercase tracking-widest group-hover:text-emerald-500/70 transition-colors">
                                    View Full Report
                                </span>
                                <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
