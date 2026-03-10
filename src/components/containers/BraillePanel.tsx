'use client';

import { motion } from 'framer-motion';
import { Grip, Download } from 'lucide-react';

interface BraillePanelProps {
    brailleStream: string;
    brailleHistory: string[];
}

export default function BraillePanel({ brailleStream, brailleHistory }: BraillePanelProps) {

    const handleDownloadBRF = () => {
        const fullText = brailleHistory.join('\n') + '\n' + brailleStream;
        const blob = new Blob([fullText], { type: 'text/brf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lecture_${Date.now()}.brf`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="flex flex-col h-full bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
            <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Grip className="text-indigo-400 w-5 h-5" />
                    <h2 className="text-sm font-semibold text-slate-200 tracking-wider uppercase">Braille Output</h2>
                </div>
                <button
                    onClick={handleDownloadBRF}
                    className="text-xs flex items-center gap-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded transition-colors border border-indigo-500/30"
                    title="Export as .brf Tactile Printer file"
                >
                    <Download className="w-3 h-3" /> .BRF
                </button>
            </div>

            <div className="flex-1 p-5 overflow-y-auto flex flex-col justify-end space-y-4">
                {brailleHistory.length === 0 && !brailleStream && (
                    <div className="h-full flex items-center justify-center text-slate-500 italic">
                        ⠺⠁⠊⠞⠊⠝⠛...
                    </div>
                )}

                {brailleHistory.map((text, idx) => (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.6 }}
                        key={`brl-hist-${idx}`}
                    >
                        <p className="text-slate-400 text-3xl md:text-4xl tracking-widest">{text}</p>
                    </motion.div>
                ))}

                {brailleStream && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-indigo-900/20 border-l-4 border-indigo-500 p-4 rounded-r-xl"
                    >
                        <p className="text-indigo-100 text-4xl md:text-5xl font-bold tracking-widest">{brailleStream}</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
