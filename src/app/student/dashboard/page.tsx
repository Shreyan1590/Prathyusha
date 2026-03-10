'use client';

import { useState, useEffect } from 'react';
import { getStudentHistory } from '@/app/actions/history';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, Calendar, FileText, ChevronRight, GraduationCap, History } from 'lucide-react';
import { format } from 'date-fns';

export default function StudentDashboard() {
    const router = useRouter();
    const [history, setHistory] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            const savedSessions = JSON.parse(localStorage.getItem('joined_sessions') || '[]');
            if (savedSessions.length > 0) {
                const data = await getStudentHistory(savedSessions);
                setHistory(data);
            }
            setIsLoading(false);
        };
        fetchHistory();
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 p-6 md:p-12 max-w-6xl mx-auto">
            <header className="mb-12 flex items-center justify-between border-b border-slate-800 pb-8">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => router.push('/')}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent italic">
                            STUDENT PORTAL
                        </h1>
                        <p className="text-slate-500 font-medium tracking-widest mt-1">YOUR RECENT LEARNING SESSIONS</p>
                    </div>
                </div>
            </header>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-4">
                    <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                    <p className="text-slate-500 font-medium animate-pulse">SYNCING YOUR SESSIONS...</p>
                </div>
            ) : history.length === 0 ? (
                <div className="text-center py-32 bg-slate-900/40 border border-dashed border-slate-800 rounded-3xl">
                    <History className="w-16 h-16 text-slate-800 mx-auto mb-6" />
                    <h3 className="text-2xl font-bold text-slate-400">No History Found</h3>
                    <p className="text-slate-600 mt-2">Join a classroom session to see it archived here.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {history.map((lecture) => (
                        <div
                            key={lecture.id}
                            onClick={() => router.push(`/history/${lecture.sessionId}`)}
                            className="group bg-slate-900/50 border border-slate-800 rounded-3xl p-8 hover:bg-slate-900 hover:border-blue-500/30 transition-all cursor-pointer relative overflow-hidden shadow-xl"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[80px] group-hover:bg-blue-500/10 transition-all" />

                            <div className="flex justify-between items-start mb-6">
                                <div className="p-3 bg-blue-500/10 rounded-2xl">
                                    <GraduationCap className="w-6 h-6 text-blue-400" />
                                </div>
                                <span className="bg-slate-950 border border-slate-800 px-3 py-1 rounded-full text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                                    {lecture.sessionId}
                                </span>
                            </div>

                            <h3 className="text-2xl font-bold text-slate-200 group-hover:text-blue-400 transition-colors mb-2 line-clamp-1">
                                {lecture.topic}
                            </h3>

                            <p className="text-slate-400 font-medium text-sm mb-4">
                                LECTURER: <span className="text-slate-300">{lecture.lecturer}</span>
                            </p>

                            <div className="flex flex-wrap gap-4 text-sm text-slate-600 mb-6">
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4" />
                                    {format(new Date(lecture.startedAt), 'MMM dd, yyyy')}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Clock className="w-4 h-4" />
                                    {format(new Date(lecture.startedAt), 'hh:mm a')}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-6 border-t border-slate-800/50">
                                <span className="text-xs font-bold text-slate-600 uppercase tracking-widest group-hover:text-blue-400/70 transition-colors">
                                    Review Session
                                </span>
                                <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
