'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, GraduationCap, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { verifySession } from './actions/session';

export default function Home() {
  const router = useRouter();
  const [isVerifying, setIsVerifying] = useState(false);

  const handleStudentJoin = async () => {
    const id = prompt("Enter 6-character Session ID to join:");
    if (!id) return;

    setIsVerifying(true);
    const isValid = await verifySession(id);
    setIsVerifying(false);

    if (isValid) {
      router.push(`/classroom/${id.toLowerCase()}`);
    } else {
      alert("Invalid Session ID or session no longer exists.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="z-10 text-center max-w-3xl px-6"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-sm font-medium text-slate-300 mb-8">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          Next.js App Router Edition
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
          Real-Time Inclusive <br />
          <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            Classroom Platform
          </span>
        </h1>

        <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          Broadcasting live educational lectures seamlessly translating speech into Text, Sign Language, Braille, and Tribal dialects in parallel.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-xl mx-auto">
          <button
            onClick={() => router.push('/dashboard')}
            className="group relative p-1 rounded-2xl bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 transition-all shadow-[0_0_40px_rgba(59,130,246,0.3)] hover:shadow-[0_0_60px_rgba(59,130,246,0.5)]"
          >
            <div className="bg-slate-900 rounded-xl px-6 py-8 h-full flex flex-col items-center justify-center transition-colors group-hover:bg-slate-900/80">
              <GraduationCap className="w-12 h-12 text-blue-400 mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Teacher Login</h2>
              <p className="text-sm text-slate-400 mb-4">Start broadcasting a live lecture</p>
              <div className="flex items-center text-blue-400 font-semibold group-hover:translate-x-1 transition-transform">
                Enter Dashboard <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </button>

          <button
            onClick={handleStudentJoin}
            disabled={isVerifying}
            className="group relative p-1 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 transition-all shadow-[0_0_40px_rgba(16,185,129,0.2)] hover:shadow-[0_0_60px_rgba(16,185,129,0.4)] disabled:opacity-50"
          >
            <div className="bg-slate-900 rounded-xl px-6 py-8 h-full flex flex-col items-center justify-center transition-colors group-hover:bg-slate-900/80">
              <Users className="w-12 h-12 text-emerald-400 mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">{isVerifying ? 'Verifying...' : 'Student Login'}</h2>
              <p className="text-sm text-slate-400 mb-4">Join an active classroom session</p>
              <div className="flex items-center text-emerald-400 font-semibold group-hover:translate-x-1 transition-transform">
                Join Session <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </button>
        </div>

      </motion.div>
    </div>
  );
}


