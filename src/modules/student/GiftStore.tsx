import React, { useEffect, useMemo, useState } from 'react';
import { Learner } from '../../core/types';
import { CurriculumService } from '../../services/curriculumService';
import { StudyCoinIcon } from '../shared/StudyCoinIcon';
import { ProfileAvatar } from '../shared/ProfileAvatar';
import { SundayMegaTournament } from './SundayMegaTournament';
import {
  Sparkles,
  Zap,
  Crown,
  Award,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Flame,
  ExternalLink
} from 'lucide-react';

interface GiftStoreProps {
  learner: Learner;
  onRefreshLearner: () => void;
  onNavigateToPremium?: () => void;
}

function getSessionToken(): string {
  try {
    return localStorage.getItem('al_student_token') || sessionStorage.getItem('al_student_token') || '';
  } catch {
    return '';
  }
}

const PROFILE_COSMETICS = [
  { id: 'frame:aurora', type: 'FRAME', name: 'Aurora Pulse Frame', cost: 800, preview: 'ring-2 ring-indigo-400 animate-pulse', desc: 'Animated indigo-violet avatar glow' },
  { id: 'frame:crown', type: 'FRAME', name: 'Golden Crown Frame', cost: 1500, preview: 'ring-2 ring-amber-400', desc: 'Royal gold border on profile & leagues' },
  { id: 'frame:cyber', type: 'FRAME', name: 'Cyber Neon Frame', cost: 2500, preview: 'ring-2 ring-cyan-400 animate-pulse', desc: 'Ultra-rare animated neon scholar ring' },
  { id: 'title:Board Topper', type: 'TITLE', name: 'Board Topper', cost: 1200, preview: 'bg-amber-100 text-amber-900 border-amber-300', desc: 'Leaderboard & profile flex title' },
  { id: 'title:Physics Wizard', type: 'TITLE', name: 'Physics Wizard', cost: 1200, preview: 'bg-indigo-100 text-indigo-900 border-indigo-300', desc: 'Rare science mastery title' },
  { id: 'title:Math Grandmaster', type: 'TITLE', name: 'Math Grandmaster', cost: 1500, preview: 'bg-emerald-100 text-emerald-900 border-emerald-300', desc: 'Elite mathematics title' },
  { id: 'title:NCERT Legend', type: 'TITLE', name: 'NCERT Legend', cost: 2000, preview: 'bg-violet-100 text-violet-900 border-violet-300', desc: 'Top scholar prestige title' }
];

export const GiftStore: React.FC<GiftStoreProps> = ({ learner, onRefreshLearner }) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [certSubjectId, setCertSubjectId] = useState<string>('math');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const subjects = useMemo(
    () => CurriculumService.getSubjects(learner.board || 'CBSE', learner.grade || 10),
    [learner.board, learner.grade]
  );

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  const doubleCoinMsLeft = learner.doubleCoinUntil
    ? Math.max(0, new Date(learner.doubleCoinUntil).getTime() - nowMs)
    : 0;
  const isDoubleCoinActive = doubleCoinMsLeft > 0;

  let unlockedCosmetics: string[] = [];
  try {
    unlockedCosmetics = learner.unlockedCosmeticsJson ? JSON.parse(learner.unlockedCosmeticsJson) : [];
  } catch {
    unlockedCosmetics = [];
  }
  if (!Array.isArray(unlockedCosmetics)) unlockedCosmetics = [];

  const callRedeemDigital = async (payload: Record<string, any>, key: string) => {
    setBusyId(key);
    setStatusMsg(null);
    try {
      const token = getSessionToken();
      const res = await fetch('/api/store/redeem-digital', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'x-session-token': token } : {})
        },
        body: JSON.stringify({ learnerId: learner.id, ...payload })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusMsg({ type: 'error', text: data.error || 'Could not complete redemption.' });
        return;
      }
      setStatusMsg({ type: 'success', text: data.message });
      onRefreshLearner();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'Network error.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-8 text-slate-900">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <ProfileAvatar learner={learner} sizeClass="w-16 h-16" textClass="text-xl" roundedClass="rounded-2xl" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-[10px] font-black uppercase tracking-wider text-indigo-200">
                100% Instant Digital Rewards
              </span>
              {learner.activeTitle && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                  {learner.activeTitle}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Study Coin Rewards Store</h1>
            <p className="text-xs text-indigo-200">
              Spend Study Coins on 24-Hour Pro Passes, 2x Coin Boosters, rare Profile Frames &amp; Titles, and Tiered Mastery Certificates!
            </p>
          </div>
        </div>

        <div className="bg-white/10 border border-white/20 rounded-2xl px-5 py-3.5 flex items-center space-x-3 shrink-0">
          <StudyCoinIcon className="w-8 h-8" glow />
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-indigo-200 font-bold">Your Balance</span>
            <span className="text-2xl font-black text-amber-300 tabular-nums">
              {(learner.coinBalance || 0).toLocaleString()} Coins
            </span>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center space-x-2.5 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Sunday-Only Class-Wise Mega-Tournament */}
      <SundayMegaTournament learner={learner} onRefreshLearner={onRefreshLearner} />

      {/* 1. 24-Hour Pro Pass & 30-Minute 2x Coin Booster */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 24-Hour Pro Pass */}
        <div className="bg-white border-2 border-amber-300 rounded-3xl p-6 shadow-md flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black uppercase">
                <Crown className="w-3.5 h-3.5 text-amber-600" />
                <span>24-Hour Pro Pass</span>
              </span>
              <span className="font-mono font-black text-sm text-amber-700">2,000 Coins</span>
            </div>
            <h2 className="text-xl font-black text-slate-900">Unlock Full Pro Access for 24 Hours</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Unlock unlimited CBSE quizzes, all curriculum chapters, and 24/7 Nova AI for a full 24 hours using your Study Coins — instant activation!
            </p>
          </div>
          <button
            type="button"
            disabled={busyId === 'PRO_PASS_24H' || (learner.coinBalance || 0) < 2000}
            onClick={() => callRedeemDigital({ itemType: 'PRO_PASS_24H' }, 'PRO_PASS_24H')}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-white font-black text-xs sm:text-sm shadow-md cursor-pointer transition-all"
          >
            {busyId === 'PRO_PASS_24H' ? 'Activating 24h Pro Pass...' : 'Unlock 24-Hour Pro Pass (2,000 Coins)'}
          </button>
        </div>

        {/* 30-Minute 2x Coin Booster */}
        <div className="bg-white border-2 border-indigo-200 rounded-3xl p-6 shadow-md flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 text-[11px] font-black uppercase">
                <Zap className="w-3.5 h-3.5 text-indigo-600" />
                <span>Double-XP / 2x Coin Booster</span>
              </span>
              <span className="font-mono font-black text-sm text-indigo-700">1,000 Coins</span>
            </div>
            <h2 className="text-xl font-black text-slate-900">30-Minute 2x Study Coin Booster</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Activate right before a study sprint! Every quiz reward, QOTD, and daily quest earns <strong>2× Study Coins</strong> for 30 minutes to help you climb the leaderboard faster.
            </p>
            {isDoubleCoinActive && (
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                <span>2x Booster ACTIVE ({Math.ceil(doubleCoinMsLeft / 60000)} min left)</span>
              </div>
            )}
          </div>
          <button
            type="button"
            disabled={busyId === 'COIN_BOOSTER_30M' || (learner.coinBalance || 0) < 1000}
            onClick={() => callRedeemDigital({ itemType: 'COIN_BOOSTER_30M' }, 'COIN_BOOSTER_30M')}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-xs sm:text-sm shadow-md cursor-pointer transition-all"
          >
            {busyId === 'COIN_BOOSTER_30M' ? 'Activating Booster...' : 'Activate 30-Min 2x Booster (1,000 Coins)'}
          </button>
        </div>
      </div>

      {/* 2. Exclusive Profile Frames & Leaderboard Titles */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-violet-700 bg-violet-50 border border-violet-200 px-2.5 py-0.5 rounded-full">
              Rare Flex Cosmetics
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-1.5">Exclusive Profile Frames &amp; Titles</h2>
            <p className="text-xs text-slate-600">
              Animated avatar borders and leaderboard titles that show off your grind across AcademicLevel.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROFILE_COSMETICS.map(item => {
            const isUnlocked = unlockedCosmetics.includes(item.id);
            const isEquipped =
              (item.type === 'FRAME' && learner.avatarFrame === item.id) ||
              (item.type === 'TITLE' && learner.activeTitle === item.name);

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      {item.type}
                    </span>
                    <span className="text-xs font-mono font-black text-amber-700">
                      {isUnlocked ? 'OWNED' : `${item.cost.toLocaleString()}c`}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-slate-900">{item.name}</h3>
                  <p className="text-[11px] text-slate-600">{item.desc}</p>
                </div>

                <button
                  type="button"
                  disabled={busyId === item.id || isEquipped || (!isUnlocked && (learner.coinBalance || 0) < item.cost)}
                  onClick={() => callRedeemDigital({ itemType: 'COSMETIC', itemId: item.id }, item.id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer disabled:opacity-60 ${
                    isEquipped
                      ? 'bg-emerald-600 text-white'
                      : isUnlocked
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {isEquipped ? 'Equipped ✓' : isUnlocked ? 'Equip Now' : `Unlock (${item.cost.toLocaleString()} Coins)`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Tiered Mastery Certificates (Verifiable on /verify) */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              Verifiable on /verify
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-1.5">Tiered Mastery Certificates</h2>
            <p className="text-xs text-slate-600">
              Requires both Study Coins and a high quiz score in your chosen subject to unlock Gold or Platinum credentials.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <label className="text-xs font-bold text-slate-700">Subject:</label>
            <select
              value={certSubjectId}
              onChange={e => setCertSubjectId(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Gold Certificate */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-300 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 font-black text-amber-900 text-sm">
                <Award className="w-5 h-5 text-amber-600" />
                <span>Gold Subject Certificate</span>
              </div>
              <span className="font-mono font-black text-xs text-amber-800">1,000 Coins + ≥80% Score</span>
            </div>
            <p className="text-xs text-amber-900/80">
              Issued with a unique verification token on <a href="/verify" className="underline font-bold">/verify</a> once you achieve 80%+ in a subject quiz.
            </p>
            <button
              type="button"
              disabled={busyId === 'CERT_GOLD' || (learner.coinBalance || 0) < 1000}
              onClick={() => callRedeemDigital({ itemType: 'TIERED_CERTIFICATE', subjectId: certSubjectId, tier: 'GOLD' }, 'CERT_GOLD')}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs cursor-pointer"
            >
              {busyId === 'CERT_GOLD' ? 'Checking Score & Issuing...' : 'Claim Gold Certificate (1,000 Coins)'}
            </button>
          </div>

          {/* Platinum Certificate */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white border border-indigo-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 font-black text-cyan-300 text-sm">
                <ShieldCheck className="w-5 h-5 text-cyan-300" />
                <span>Platinum Subject Certificate</span>
              </div>
              <span className="font-mono font-black text-xs text-cyan-300">1,800 Coins + ≥90% Score</span>
            </div>
            <p className="text-xs text-indigo-200">
              Highest academic distinction on AcademicLevel — requires 90%+ subject mastery and 1,800 Coins.
            </p>
            <button
              type="button"
              disabled={busyId === 'CERT_PLATINUM' || (learner.coinBalance || 0) < 1800}
              onClick={() => callRedeemDigital({ itemType: 'TIERED_CERTIFICATE', subjectId: certSubjectId, tier: 'PLATINUM' }, 'CERT_PLATINUM')}
              className="w-full py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-slate-950 font-black text-xs cursor-pointer"
            >
              {busyId === 'CERT_PLATINUM' ? 'Checking Score & Issuing...' : 'Claim Platinum Certificate (1,800 Coins)'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
