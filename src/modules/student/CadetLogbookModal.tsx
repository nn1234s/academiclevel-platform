import React, { useState, useEffect } from 'react';
import { Learner } from '../../core/types';
import { X, Lock, Sparkles, BookOpen, Award, CheckCircle2, Trash2, Compass } from 'lucide-react';
import confetti from 'canvas-confetti';

export interface CadetStamp {
  id: string;
  name: string;
  emoji: string;
  category: string;
  unlockText: string;
  unlockCondition: (learner: Learner) => boolean;
  bgGradient: string;
  borderColor: string;
}

export const ALL_CADET_STAMPS: CadetStamp[] = [
  {
    id: 'iron_owl_cadet',
    name: 'Iron Owl Initiate',
    emoji: '🦉',
    category: 'Starter Rank',
    unlockText: 'Joined Class 5 Final Primary Cadets!',
    unlockCondition: () => true,
    bgGradient: 'from-blue-500/20 to-indigo-500/20',
    borderColor: 'border-blue-400'
  },
  {
    id: 'cadet_compass',
    name: 'Mission Compass',
    emoji: '🧭',
    category: 'Starter Rank',
    unlockText: 'Ready to navigate Class 5!',
    unlockCondition: () => true,
    bgGradient: 'from-cyan-500/20 to-sky-500/20',
    borderColor: 'border-cyan-400'
  },
  {
    id: 'first_sortie',
    name: 'First Quiz Mission',
    emoji: '🎯',
    category: 'Quiz Mastery',
    unlockText: 'Complete 1 quiz',
    unlockCondition: (l) => (l.quizzesCompletedCount || 0) >= 1,
    bgGradient: 'from-emerald-500/20 to-teal-500/20',
    borderColor: 'border-emerald-400'
  },
  {
    id: 'squad_leader',
    name: 'Squad Leader (3 Quizzes)',
    emoji: '🎖️',
    category: 'Quiz Mastery',
    unlockText: 'Complete 3 quizzes',
    unlockCondition: (l) => (l.quizzesCompletedCount || 0) >= 3,
    bgGradient: 'from-amber-500/20 to-yellow-500/20',
    borderColor: 'border-amber-400'
  },
  {
    id: 'tactical_ace',
    name: 'Tactical Ace (5 Quizzes)',
    emoji: '🏅',
    category: 'Quiz Mastery',
    unlockText: 'Complete 5 quizzes',
    unlockCondition: (l) => (l.quizzesCompletedCount || 0) >= 5,
    bgGradient: 'from-indigo-500/20 to-violet-500/20',
    borderColor: 'border-indigo-400'
  },
  {
    id: 'chief_cadet',
    name: 'Chief Cadet (10 Quizzes)',
    emoji: '🦅',
    category: 'Quiz Mastery',
    unlockText: 'Complete 10 quizzes',
    unlockCondition: (l) => (l.quizzesCompletedCount || 0) >= 10,
    bgGradient: 'from-rose-500/20 to-orange-500/20',
    borderColor: 'border-rose-400'
  },
  {
    id: 'level_1_seal',
    name: 'Level 1 Cleared',
    emoji: '🛡️',
    category: 'Progression',
    unlockText: 'Clear 1 full syllabus level',
    unlockCondition: (l) => (l.levelsCompletedCount || 0) >= 1,
    bgGradient: 'from-sky-500/20 to-blue-500/20',
    borderColor: 'border-sky-400'
  },
  {
    id: 'level_3_seal',
    name: 'Wing Commander (3 Levels)',
    emoji: '🚀',
    category: 'Progression',
    unlockText: 'Clear 3 syllabus levels',
    unlockCondition: (l) => (l.levelsCompletedCount || 0) >= 3,
    bgGradient: 'from-purple-500/20 to-fuchsia-500/20',
    borderColor: 'border-purple-400'
  },
  {
    id: 'streak_2',
    name: '2-Day Cadet Drill',
    emoji: '🔥',
    category: 'Consistency',
    unlockText: 'Reach a 2-day study streak',
    unlockCondition: (l) => (l.currentStreakDays || 0) >= 2 || (l.longestStreakDays || 0) >= 2,
    bgGradient: 'from-orange-500/20 to-amber-500/20',
    borderColor: 'border-orange-400'
  },
  {
    id: 'streak_5',
    name: 'Iron Discipline (5-Day Streak)',
    emoji: '⚡',
    category: 'Consistency',
    unlockText: 'Reach a 5-day study streak',
    unlockCondition: (l) => (l.currentStreakDays || 0) >= 5 || (l.longestStreakDays || 0) >= 5,
    bgGradient: 'from-yellow-500/20 to-amber-500/20',
    borderColor: 'border-yellow-400'
  },
  {
    id: 'decimal_decoder',
    name: 'Decimal Decoder',
    emoji: '🔢',
    category: 'Math Ops',
    unlockText: 'Earn 50+ Study Coins',
    unlockCondition: (l) => (l.coinBalance || 0) >= 50,
    bgGradient: 'from-teal-500/20 to-emerald-500/20',
    borderColor: 'border-teal-400'
  },
  {
    id: 'geometry_architect',
    name: 'Geometry Architect',
    emoji: '📐',
    category: 'Math Ops',
    unlockText: 'Earn 150+ Study Coins',
    unlockCondition: (l) => (l.coinBalance || 0) >= 150,
    bgGradient: 'from-blue-500/20 to-cyan-500/20',
    borderColor: 'border-blue-400'
  },
  {
    id: 'anatomy_specialist',
    name: 'Science Lab Specialist',
    emoji: '🔬',
    category: 'Science Ops',
    unlockText: 'Complete 2 quizzes & 2-day streak',
    unlockCondition: (l) => (l.quizzesCompletedCount || 0) >= 2 && (l.longestStreakDays || 0) >= 2,
    bgGradient: 'from-emerald-500/20 to-lime-500/20',
    borderColor: 'border-emerald-400'
  },
  {
    id: 'solar_navigator',
    name: 'Space & Earth Navigator',
    emoji: '🌍',
    category: 'Science Ops',
    unlockText: 'Complete 7 quizzes',
    unlockCondition: (l) => (l.quizzesCompletedCount || 0) >= 7,
    bgGradient: 'from-cyan-500/20 to-indigo-500/20',
    borderColor: 'border-cyan-400'
  },
  {
    id: 'treasury_cadet',
    name: 'Golden Vault Cadet',
    emoji: '💎',
    category: 'Vault',
    unlockText: 'Collect 300+ Study Coins',
    unlockCondition: (l) => (l.coinBalance || 0) >= 300,
    bgGradient: 'from-amber-400/30 to-yellow-300/30',
    borderColor: 'border-amber-400'
  },
  {
    id: 'final_primary_grad',
    name: 'Final Primary Graduate',
    emoji: '🎓',
    category: 'Honor',
    unlockText: 'Complete 15 quizzes',
    unlockCondition: (l) => (l.quizzesCompletedCount || 0) >= 15,
    bgGradient: 'from-indigo-600/25 to-blue-500/25',
    borderColor: 'border-indigo-500'
  }
];

interface CadetLogbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  learner: Learner;
  onStartQuiz: () => void;
}

export const CadetLogbookModal: React.FC<CadetLogbookModalProps> = ({
  isOpen,
  onClose,
  learner,
  onStartQuiz
}) => {
  const [activeTab, setActiveTab] = useState<'LOGBOOK' | 'ALL_STAMPS'>('LOGBOOK');
  const [placedStamps, setPlacedStamps] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`al_cadet_logbook_${learner.id}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return ['iron_owl_cadet', 'cadet_compass'];
  });
  const [selectedStamp, setSelectedStamp] = useState<CadetStamp | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(`al_cadet_logbook_${learner.id}`, JSON.stringify(placedStamps));
    } catch {}
  }, [placedStamps, learner.id]);

  if (!isOpen) return null;

  const isStampUnlocked = (s: CadetStamp) => {
    if (learner.role === 'SUPER_ADMIN') return true;
    return s.unlockCondition(learner);
  };

  const unlockedStamps = ALL_CADET_STAMPS.filter(isStampUnlocked);
  const unlockedCount = unlockedStamps.length;
  const progressPercent = Math.round((unlockedCount / ALL_CADET_STAMPS.length) * 100);

  const handleTogglePlaceStamp = (stampId: string) => {
    if (placedStamps.includes(stampId)) {
      setPlacedStamps(prev => prev.filter(id => id !== stampId));
    } else {
      setPlacedStamps(prev => [...prev, stampId]);
      confetti({
        particleCount: 40,
        spread: 55,
        origin: { y: 0.6 }
      });
    }
  };

  const handleClearLogbook = () => {
    if (window.confirm('Clear all stamped medals from your Cadet Logbook page? You can stamp them back anytime!')) {
      setPlacedStamps([]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-white border-2 border-indigo-300 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 my-auto">
        {/* Cadet Book Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-blue-900 to-indigo-800 p-4 sm:p-6 text-white flex items-center justify-between shadow-md flex-shrink-0">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-3xl sm:text-4xl shadow-inner">
              🦉
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-black tracking-tight">
                  Final Primary Cadet Logbook
                </h2>
                <span className="px-2.5 py-0.5 bg-amber-400 text-slate-950 text-[10px] sm:text-xs font-black rounded-full">
                  {unlockedCount} / {ALL_CADET_STAMPS.length} Medals
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-indigo-200 mt-0.5">
                Class 5 Final Primary Cadets • Stamp earned medals into your official field logbook!
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close Cadet Logbook"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex-shrink-0 flex-wrap gap-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('LOGBOOK')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                activeTab === 'LOGBOOK'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>My Cadet Logbook ({placedStamps.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('ALL_STAMPS')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                activeTab === 'ALL_STAMPS'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>All {ALL_CADET_STAMPS.length} Medals</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <div className="w-28 bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-black text-indigo-700">{progressPercent}%</span>
          </div>
        </div>

        {/* Book Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#f8fafc] space-y-6">
          {activeTab === 'LOGBOOK' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Open Cadet Field Logbook Page */}
              <div className="lg:col-span-2 bg-white border-2 border-indigo-200 rounded-3xl p-5 sm:p-6 shadow-md relative min-h-[340px] flex flex-col justify-between bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]">
                <div className="flex items-center justify-between border-b-2 border-dashed border-indigo-200 pb-3 mb-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600 flex items-center space-x-1">
                      <Compass className="w-3.5 h-3.5" />
                      <span>Cadet Field Dossier • Class 5</span>
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      {learner.fullName.split(' ')[0]}&apos;s Achievement Logbook
                    </h3>
                  </div>

                  {placedStamps.length > 0 && (
                    <button
                      onClick={handleClearLogbook}
                      className="text-xs text-rose-500 hover:text-rose-700 font-bold flex items-center space-x-1 cursor-pointer bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Page</span>
                    </button>
                  )}
                </div>

                {placedStamps.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-10 space-y-3">
                    <div className="text-5xl opacity-50">📘</div>
                    <p className="text-sm font-bold text-slate-500">
                      Your Cadet Logbook page is clean!
                    </p>
                    <p className="text-xs text-slate-400 max-w-xs">
                      Click any unlocked medal from your Cadet Kit on the right to stamp it here!
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 content-start">
                    {placedStamps.map(sid => {
                      const stamp = ALL_CADET_STAMPS.find(s => s.id === sid);
                      if (!stamp) return null;
                      return (
                        <div
                          key={sid}
                          onClick={() => handleTogglePlaceStamp(sid)}
                          title="Click to remove from logbook page"
                          className={`group relative p-3 rounded-2xl border-2 ${stamp.borderColor} bg-gradient-to-br ${stamp.bgGradient} flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:scale-105 shadow-xs`}
                        >
                          <span className="text-3xl sm:text-4xl drop-shadow-sm">{stamp.emoji}</span>
                          <span className="text-[11px] font-black text-slate-800 mt-1.5 leading-tight">
                            {stamp.name}
                          </span>
                          <span className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-black items-center justify-center hidden group-hover:flex shadow">
                            ×
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Tip: Tap any medal to stamp or un-stamp it!</span>
                  <span className="font-mono font-bold text-indigo-700">Iron Owl Verified 🦉</span>
                </div>
              </div>

              {/* Right Col: Unlocked Medals Tray */}
              <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Cadet Medal Kit ({unlockedCount})</span>
                  </h4>
                </div>

                <div className="grid grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {unlockedStamps.map(stamp => {
                    const isPlaced = placedStamps.includes(stamp.id);
                    return (
                      <button
                        key={stamp.id}
                        type="button"
                        onClick={() => handleTogglePlaceStamp(stamp.id)}
                        className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center space-y-1 ${
                          isPlaced
                            ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-100'
                            : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <span className="text-2xl">{stamp.emoji}</span>
                        <span className="text-[10px] font-bold text-slate-800 leading-tight">{stamp.name}</span>
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                          isPlaced ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {isPlaced ? 'Stamped ✓' : 'Stamp +'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 mt-auto border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartQuiz();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-black shadow-md cursor-pointer"
                  >
                    Earn More Medals in Quizzes →
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ALL 16 MEDALS CATALOG */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {ALL_CADET_STAMPS.map(stamp => {
                const unlocked = isStampUnlocked(stamp);
                return (
                  <div
                    key={stamp.id}
                    onClick={() => setSelectedStamp(stamp)}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center text-center space-y-2 ${
                      unlocked
                        ? `${stamp.borderColor} bg-gradient-to-br ${stamp.bgGradient} shadow-xs hover:scale-[1.02]`
                        : 'border-slate-200 bg-slate-100/70 opacity-75'
                    }`}
                  >
                    <div className="relative">
                      <span className={`text-4xl ${unlocked ? '' : 'grayscale opacity-50'}`}>
                        {stamp.emoji}
                      </span>
                      {!unlocked && (
                        <span className="absolute -bottom-1 -right-2 w-5 h-5 rounded-full bg-slate-700 text-white flex items-center justify-center">
                          <Lock className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block">
                        {stamp.category}
                      </span>
                      <h5 className="text-xs font-black text-slate-900">{stamp.name}</h5>
                    </div>
                    <p className="text-[10px] text-slate-600 leading-snug">
                      {stamp.unlockText}
                    </p>
                    {unlocked ? (
                      <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Unlocked</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
                        <Lock className="w-3 h-3" />
                        <span>Locked</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Stamp Detail Toast */}
        {selectedStamp && (
          <div className="px-4 sm:px-6 py-3 bg-indigo-50 border-t border-indigo-200 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-xl">{selectedStamp.emoji}</span>
              <span>
                <strong>{selectedStamp.name}:</strong> {selectedStamp.unlockText}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedStamp(null)}
              className="text-indigo-700 font-bold hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
