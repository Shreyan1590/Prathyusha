'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, GraduationCap, Users, Mic, History as HistoryIcon, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { verifySession } from './actions/session';

export default function Home() {
  const router = useRouter();
  const [studentSessionId, setStudentSessionId] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const handleStudentJoin = async () => {
    if (!studentSessionId) return;
    setIsJoining(true);

    const isValid = await verifySession(studentSessionId);
    if (isValid) {
      // Save to local storage for student history
      const joined = JSON.parse(localStorage.getItem('joined_sessions') || '[]');
      if (!joined.includes(studentSessionId.toUpperCase())) {
        joined.push(studentSessionId.toUpperCase());
        localStorage.setItem('joined_sessions', JSON.stringify(joined));
      }
      router.push(`/classroom/${studentSessionId.toUpperCase()}`);
    } else {
      alert("Invalid session code or classroom does not exist.");
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 relative overflow-hidden flex flex-col items-center justify-center p-6">
      {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 blur-[120px] rounded-full" />
      </div>

      <main className="max-w-4xl w-full text-center space-y-12">
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight">
            Inclusive <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Classroom</span> for Every Student
          </h1>
          <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto">
            Breaking barriers with real-time Gondi/Toda translation, sign language visuals, and braille output.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Teacher Portal Card */}
          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-[32px] hover:border-emerald-500/30 transition-all group relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[80px] group-hover:bg-emerald-500/10 transition-all" />
            <div className="mb-6 inline-flex p-4 bg-emerald-500/10 rounded-2xl">
              <Mic className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Teacher Portal</h2>
            <p className="text-slate-400 mb-8 text-sm leading-relaxed">
              Start a live lecture session with full accessibility streaming and auto-archiving.
            </p>
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-lg transition-all shadow-lg hover:shadow-emerald-500/20 flex items-center justify-center gap-2 group/btn"
            >
              Start Broadcasting <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-all" />
            </button>
          </div>

          {/* Student Access Card */}
          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-[32px] hover:border-blue-500/30 transition-all group relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-[80px] group-hover:bg-blue-600/10 transition-all" />
            <div className="mb-6 inline-flex p-4 bg-blue-600/10 rounded-2xl">
              <Users className="w-8 h-8 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Student Classroom</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="ENTER CLASSROOM CODE"
                value={studentSessionId}
                onChange={(e) => setStudentSessionId(e.target.value.toUpperCase())}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-center font-mono text-xl tracking-[0.3em] font-bold text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:text-slate-700 placeholder:text-xs placeholder:tracking-widest"
              />
              <button
                onClick={handleStudentJoin}
                disabled={isJoining}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold text-lg transition-all shadow-lg hover:shadow-blue-600/20 flex items-center justify-center gap-2"
              >
                {isJoining ? <Loader2 className="w-6 h-6 animate-spin" /> : "Join Classroom"}
              </button>

              <button
                onClick={() => router.push('/student/dashboard')}
                className="text-slate-500 hover:text-blue-400 text-xs font-bold uppercase tracking-widest transition-all p-2 flex items-center justify-center gap-2 mx-auto"
              >
                <HistoryIcon className="w-3.5 h-3.5" /> View Session History
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
