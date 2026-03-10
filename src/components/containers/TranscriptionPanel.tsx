'use client';

import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';

interface TranscriptionPanelProps {
    stream: string;
    history: string[];
}

export default function TranscriptionPanel({ stream, history }: TranscriptionPanelProps) {
    return (
        <div className="flex flex-col h-full bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
            <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 flex items-center gap-2">
                <FileText className="text-blue-400 w-5 h-5" />
                <h2 className="text-sm font-semibold text-slate-200 tracking-wider uppercase">Live Transcription</h2>
            </div>

            <div className="flex-1 p-5 overflow-y-auto flex flex-col justify-end space-y-4">
                {history.length === 0 && !stream && (
                    <div className="h-full flex items-center justify-center text-slate-500 italic">
                        Waiting for teacher to speak...
                    </div>
                )}

                {history.map((text, idx) => (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 0.6, y: 0 }}
                        key={`hist-${idx}`}
                    >
                        <p className="text-slate-300 text-lg md:text-xl font-medium">{text}</p>
                    </motion.div>
                ))}

                {stream && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-xl"
                    >
                        <p className="text-white text-xl md:text-2xl font-bold">{stream}</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
