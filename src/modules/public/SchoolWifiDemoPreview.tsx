import React, { useState } from 'react';
import { Wifi, Lock, Sparkles, KeyRound, ShieldAlert, CheckSquare, ArrowRight } from 'lucide-react';

interface SchoolWifiDemoPreviewProps {
  onGetSchoolPack?: () => void;
}

/**
 * Strictly non-functional, read-only Demo Preview of the
 * "Create Digital Class Tests on Your School Wi-Fi" builder.
 * Does NOT call any API, generate any real PIN, or grant real Teacher Dashboard access.
 */
export const SchoolWifiDemoPreview: React.FC<SchoolWifiDemoPreviewProps> = ({ onGetSchoolPack }) => {
  const [demoNoticeVisible, setDemoNoticeVisible] = useState(false);

  return (
    <div className="bg-white border-2 border-emerald-200 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xl text-left space-y-5 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              Create Digital Class Tests on Your School Wi-Fi
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              Non-Functional Demo Preview • Live builder unlocked inside verified Teacher Admin accounts
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-mono font-bold text-slate-600 uppercase">
          DEMO PREVIEW ONLY
        </span>
      </div>

      {/* Read-only sample fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 opacity-90">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="block text-[10px] font-bold uppercase text-slate-400">Exam Title</span>
          <span className="text-xs font-bold text-slate-800">Class 10 Science • Mid-Term</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="block text-[10px] font-bold uppercase text-slate-400">Board &amp; Duration</span>
          <span className="text-xs font-bold text-slate-800">CBSE / ICSE • 30 Mins</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="block text-[10px] font-bold uppercase text-slate-400">Classroom PIN</span>
          <span className="text-xs font-mono font-black text-indigo-700 tracking-widest">LOCKED (DEMO)</span>
        </div>
      </div>

      {/* 1-Click AI & CBSE Question Bank Auto-Pick (Disabled Demo Pills) */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-600 flex items-center space-x-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>1-Click AI &amp; CBSE/ICSE Question Bank Auto-Pick (Demo)</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {['+5 AI/CBSE Qs', '+10 AI/CBSE Qs', '+15 AI/CBSE Qs', '+ Custom Teacher MCQ'].map(label => (
            <button
              key={label}
              type="button"
              onClick={() => setDemoNoticeVisible(true)}
              className="px-3 py-1.5 rounded-lg bg-indigo-50/80 border border-indigo-200 text-[11px] font-bold text-indigo-800 cursor-not-allowed opacity-85"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Strict Same School Wi-Fi Lock Checkbox */}
      <div
        onClick={() => setDemoNoticeVisible(true)}
        className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between gap-3 cursor-pointer"
      >
        <div className="flex items-center space-x-2.5">
          <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <p className="text-xs font-extrabold text-emerald-950">
              Strict Same School Wi-Fi Lock (Block home/mobile data)
            </p>
            <p className="text-[11px] text-emerald-800/80">
              Automatically binds exam access to your school router&apos;s public IP address.
            </p>
          </div>
        </div>
        <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
      </div>

      {/* Launch Button (Non-Functional Demo) */}
      <button
        type="button"
        onClick={() => setDemoNoticeVisible(true)}
        className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
      >
        <KeyRound className="w-4 h-4" />
        <span>Launch Live School Test &amp; Generate PIN</span>
      </button>

      {demoNoticeVisible && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-150">
          <div className="flex items-start space-x-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Demo Preview Only:</strong> Nothing works in this public demo. Activate the{' '}
              <strong>₹2,499 Institutional School Pack</strong> and sign in as a Teacher Admin to launch real Same-Wi-Fi tests and generate live 6-digit PINs.
            </span>
          </div>
          {onGetSchoolPack && (
            <button
              type="button"
              onClick={onGetSchoolPack}
              className="shrink-0 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] flex items-center space-x-1 cursor-pointer"
            >
              <span>Unlock School Pack</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
