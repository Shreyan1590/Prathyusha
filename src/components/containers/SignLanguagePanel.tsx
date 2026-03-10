'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HandMetal } from 'lucide-react';
import type { GestureSequence } from '@/processing/signMapper';

interface SignLanguagePanelProps {
    gestureSequence: GestureSequence[];
}

export default function SignLanguagePanel({ gestureSequence }: SignLanguagePanelProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout>();

    // Play animation whenever a new sequence arrives
    useEffect(() => {
        if (gestureSequence.length > 0) {
            setCurrentIndex(0);
            setIsPlaying(true);
        }
    }, [gestureSequence]);

    useEffect(() => {
        if (isPlaying && gestureSequence.length > 0) {
            intervalRef.current = setInterval(() => {
                setCurrentIndex((prev) => {
                    if (prev >= gestureSequence.length - 1) {
                        setIsPlaying(false);
                        clearInterval(intervalRef.current);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1800); // 1.8 seconds per sign gesture
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isPlaying, gestureSequence]);

    const currentGesture = gestureSequence[currentIndex];

    return (
        <div className="flex flex-col h-full bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
            <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 flex items-center gap-2">
                <HandMetal className="text-amber-400 w-5 h-5" />
                <h2 className="text-sm font-semibold text-slate-200 tracking-wider uppercase">Sign Language Visuals</h2>
            </div>

            <div className="flex-1 p-6 flex flex-col items-center justify-center bg-slate-950/50 relative">
                {!currentGesture ? (
                    <div className="text-slate-500 italic text-center">
                        Waiting for signing gesture...
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center w-full max-w-sm">

                        {/* The "Avatar" Window */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`gesture-${currentIndex}-${currentGesture.word}`}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.1 }}
                                transition={{ duration: 0.3 }}
                                className="w-48 h-48 md:w-64 md:h-64 bg-slate-800 rounded-3xl shadow-2xl flex items-center justify-center border-4 border-amber-500/30 relative overflow-hidden"
                            >
                                {/* Background pulse effect */}
                                <div className="absolute inset-0 bg-amber-500/10 animate-pulse pointer-events-none" />

                                <span className="text-8xl md:text-9xl drop-shadow-2xl z-10">
                                    {currentGesture.emoji}
                                </span>

                                {/* Spell Indicator */}
                                {currentGesture.emoji === '🔤' && (
                                    <div className="absolute top-4 right-4 bg-red-500/20 text-red-300 text-xs px-2 py-1 rounded font-bold uppercase border border-red-500/30">
                                        SPELL
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>

                        {/* Gesture Description */}
                        <div className="mt-8 bg-slate-800/80 w-full p-4 rounded-xl border border-slate-700 text-center shadow-lg">
                            <p className="text-amber-300 font-bold text-xl mb-1 uppercase tracking-wider">
                                {currentGesture.word}
                            </p>
                            <p className="text-slate-400 text-sm h-10 flex items-center justify-center">
                                {currentGesture.description}
                            </p>
                        </div>

                        {/* Subtitle Track */}
                        <div className="mt-6 flex flex-wrap justify-center gap-2 w-full">
                            {gestureSequence.map((gesture, idx) => (
                                <span
                                    key={idx}
                                    className={`text-xs md:text-sm px-2 py-1 rounded-md transition-colors ${idx === currentIndex
                                            ? 'bg-amber-500 text-slate-900 font-bold scale-110'
                                            : idx < currentIndex
                                                ? 'text-slate-500'
                                                : 'text-slate-300'
                                        }`}
                                >
                                    {gesture.word}
                                </span>
                            ))}
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
}
