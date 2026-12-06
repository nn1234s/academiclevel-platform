import React, { useEffect, useState } from 'react';
import { Learner } from '../../core/types';
import { Trophy, Clock, Sparkles, CheckCircle2, ArrowRight, Award, Zap } from 'lucide-react';
import { StudyCoinIcon } from '../shared/StudyCoinIcon';

interface SundayMegaTournamentProps {
  learner: Learner;
  onRefreshLearner: () => void;
}

interface TourneyQuestion {
  id: string;
  text: string;
  options: string[];
  topicTag?: string;
  subjectId?: string;
}

interface LeaderboardRow {
  id: string;
  name: string;
  isCurrentUser?: boolean;
  grade: number;
  score: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  rank: number;
}

function getSessionToken(): string {
  try {
    return localStorage.getItem('al_student_token') || sessionStorage.getItem('al_student_token') || '';
  } catch {
    return '';
  }
}

export const SundayMegaTournament: React.FC<SundayMegaTournamentProps> = ({
  learner,
  onRefreshLearner
}) => {
  const [statusData, setStatusData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startTimeMs, setStartTimeMs] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resultBanner, setResultBanner] = useState<string>('');

  const loadStatus = async () => {
    // Strictly only visible on Sundays (day === 0)
    if (new Date().getDay() !== 0) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/tournaments/sunday/status?learnerId=${encodeURIComponent(learner.id)}&grade=${learner.grade}`
      );
      const data = await res.json();
      if (data?.success && data?.visible) {
        setStatusData(data);
      } else {
        setStatusData(null);
      }
    } catch {
      setStatusData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, [learner.id, learner.grade]);

  // Only visible on Sundays!
  if (new Date().getDay() !== 0) return null;
  if (loading || !statusData || !statusData.visible) return null;

  const questions: TourneyQuestion[] = statusData.questions || [];
  const leaderboard: LeaderboardRow[] = statusData.leaderboard || [];
  const entry = statusData.entry;

  const handleEnter = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const token = getSessionToken();
      const res = await fetch('/api/tournaments/sunday/enter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'x-session-token': token } : {})
        },
        body: JSON.stringify({ learnerId: learner.id })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Could not enter Sunday Mega-Tournament.');
        return;
      }
      onRefreshLearner();
      setAnswers({});
      setQIndex(0);
      setStartTimeMs(Date.now());
      setIsPlaying(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (finalAnswers: Record<string, number>) => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const token = getSessionToken();
      const elapsedSec = Math.max(10, Math.round((Date.now() - startTimeMs) / 1000));
      const res = await fetch('/api/tournaments/sunday/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'x-session-token': token } : {})
        },
        body: JSON.stringify({
          learnerId: learner.id,
          answers: finalAnswers,
          timeSpentSeconds: elapsedSec
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Failed to submit tournament.');
        return;
      }
      setIsPlaying(false);
      if (data.coinsWon > 0) {
        setResultBanner(
          `🏆 Rank #${data.rank} in Class ${learner.grade}! You won +${data.coinsWon} Study Coins & "${data.badgeAwarded}"!`
        );
      } else {
        setResultBanner(
          `✅ Completed! You ranked #${data.rank} in Class ${learner.grade} (${data.entry?.score || 0}/10).`
        );
      }
      onRefreshLearner();
      await loadStatus();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentQ = questions[qIndex];

  return (
    <section className="bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 text-white border-2 border-amber-400/50 rounded-3xl p-5 sm:p-8 shadow-2xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/15 pb-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 text-amber-300" />
            <span>Sunday Only • Weekend Mega-Tournament</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Class {learner.grade} All-India Sunday Mock Test
          </h2>
          <p className="text-xs text-indigo-200 max-w-2xl">
            Compete exclusively against Class {learner.grade} scholars! Entry Fee: <strong>100 Study Coins</strong> • Top 3 win a massive prize pot: <strong>🥇 1,500</strong> • <strong>🥈 800</strong> • <strong>🥉 400 Coins</strong> + Special Champion Badge!
          </p>
        </div>

        {!isPlaying && (!entry || entry.status !== 'COMPLETED') && (
          <button
            type="button"
            disabled={submitting}
            onClick={handleEnter}
            className="shrink-0 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <StudyCoinIcon className="w-4 h-4" />
            <span>{entry?.status === 'ENTERED' ? 'Resume Class Mock Test' : 'Enter Mock Test (100 Coins)'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-200 font-semibold">
          {errorMsg}
        </div>
      )}

      {resultBanner && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-xs sm:text-sm text-emerald-200 font-bold flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{resultBanner}</span>
        </div>
      )}

      {isPlaying && currentQ ? (
        <div className="bg-white text-slate-900 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
              Question {qIndex + 1} of {questions.length} • Class {learner.grade}
            </span>
            <span className="inline-flex items-center space-x-1 text-amber-700">
              <Clock className="w-3.5 h-3.5" />
              <span>Speed breaks ties!</span>
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">{currentQ.text}</h3>

          <div className="space-y-2">
            {currentQ.options.map((opt, idx) => {
              const selected = answers[currentQ.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    const next = { ...answers, [currentQ.id]: idx };
                    setAnswers(next);
                    if (qIndex + 1 < questions.length) {
                      setQIndex(qIndex + 1);
                    } else {
                      handleSubmit(next);
                    }
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-3 ${
                    selected
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 text-slate-800'
                  }`}
                >
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 font-black text-xs flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Class-wise Bot + Student Leaderboard */
        <div className="bg-white/10 border border-white/15 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-300 flex items-center space-x-2">
              <Award className="w-4 h-4" />
              <span>Live Class {learner.grade} All-India Leaderboard</span>
            </h3>
            <span className="text-[11px] font-mono text-indigo-200">
              Top 3 Win 1,500 / 800 / 400 Coins
            </span>
          </div>

          <div className="space-y-1.5">
            {leaderboard.map(row => (
              <div
                key={row.id}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs ${
                  row.isCurrentUser
                    ? 'bg-emerald-500/25 border border-emerald-400/50 text-white font-black'
                    : 'bg-white/5 border border-white/10 text-indigo-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 text-center font-mono font-black text-amber-300">
                    {row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`}
                  </span>
                  <span>{row.name}</span>
                </div>
                <div className="flex items-center space-x-4 font-mono text-[11px]">
                  <span className="text-emerald-300 font-bold">{row.score}/10</span>
                  <span className="text-indigo-300">{row.timeSpentSeconds}s</span>
                  {row.rank <= 3 && (
                    <span className="hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold">
                      <Zap className="w-3 h-3" />
                      <span>{row.rank === 1 ? '+1,500c' : row.rank === 2 ? '+800c' : '+400c'}</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
