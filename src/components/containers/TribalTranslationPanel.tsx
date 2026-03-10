'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Languages } from 'lucide-react';
import type { TribalLanguage } from '@/processing/tribalDictionary';

interface TribalTranslationPanelProps {
    translations: Record<TribalLanguage, { text: string; history: string[] }>;
    activeLanguage: TribalLanguage;
    onLanguageChange: (lang: TribalLanguage) => void;
}

const SUPPORTED_LANGUAGES: TribalLanguage[] = ['Gondi', 'Santhali', 'Kurukh', 'Bhili', 'Toda'];

export default function TribalTranslationPanel({
    translations,
    activeLanguage,
    onLanguageChange
}: TribalTranslationPanelProps) {

    const currentData = translations[activeLanguage] || { text: '', history: [] };

    return (
        <div className="flex flex-col h-full bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
            <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Languages className="text-emerald-400 w-5 h-5" />
                    <h2 className="text-sm font-semibold text-slate-200 tracking-wider uppercase">Tribal Translation</h2>
                </div>

                <select
                    value={activeLanguage}
                    onChange={(e) => onLanguageChange(e.target.value as TribalLanguage)}
                    className="bg-slate-900 border border-slate-600 text-sm text-slate-200 rounded px-2 py-1 outline-none focus:border-emerald-500"
                >
                    {SUPPORTED_LANGUAGES.map(lang => (
                        <option key={lang} value={lang}>{lang} Dialect</option>
                    ))}
                </select>
            </div>

            <div className="flex-1 p-5 overflow-y-auto flex flex-col justify-end space-y-4">
                {currentData.history.length === 0 && !currentData.text && (
                    <div className="h-full flex items-center justify-center text-slate-500 italic">
                        Waiting for translation...
                    </div>
                )}

                {currentData.history.map((text, idx) => (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 0.7, scale: 1 }}
                        key={`tr-hist-${activeLanguage}-${idx}`}
                    >
                        <p className="text-slate-300 text-lg md:text-xl font-medium">{text}</p>
                    </motion.div>
                ))}

                <AnimatePresence mode="popLayout">
                    {currentData.text && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-emerald-900/20 border-l-4 border-emerald-500 p-4 rounded-r-xl"
                        >
                            <p className="text-emerald-100 text-xl md:text-2xl font-bold">{currentData.text}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
