import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Bot,
  Layers,
  FileText,
  Wifi,
  Trophy,
  Pause,
  Play
} from 'lucide-react';

interface WheelFeature {
  id: string;
  shortTitle: string;
  boldPrefix: string;
  titleSuffix: string;
  watermark: string;
  icon: React.ReactNode;
  accentColor: string;
  bullets: string[];
}

const WHEEL_FEATURES: WheelFeature[] = [
  {
    id: 'data-driven',
    shortTitle: 'Data-driven\nLearning',
    boldPrefix: 'Data-driven',
    titleSuffix: 'Learning',
    watermark: 'Data-driven Learning',
    icon: <BarChart3 className="w-6 h-6 text-indigo-600" />,
    accentColor: '#4F46E5',
    bullets: [
      'Adaptive NCERT & CBSE diagnostics across 3,600+ curated questions.',
      'Instant Mistake Vault tracking to pinpoint weak chapters before exams.',
      'Immediate quiz feedback with step-by-step explanations on core concepts.',
      'Personalized mailbox study notes & progress reports every session.'
    ]
  },
  {
    id: 'nova-ai',
    shortTitle: 'Nova AI\n24/7 Tutor',
    boldPrefix: 'Nova AI',
    titleSuffix: '24/7 Tutor',
    watermark: 'Nova AI Tutor',
    icon: <Bot className="w-6 h-6 text-sky-600" />,
    accentColor: '#0284C7',
    bullets: [
      'Instant doubt solving for Classes 1–12 in English and Hinglish.',
      'Attach textbook question photos for step-by-step visual explanations.',
      'Warm, child-safe study buddy designed specifically for school learners.',
      'Always online 24/7 for late-night revision and homework help.'
    ]
  },
  {
    id: 'mastery-loop',
    shortTitle: '6-Level\nMastery Loop',
    boldPrefix: '6-Level',
    titleSuffix: 'Mastery Loop',
    watermark: '6-Level Loop',
    icon: <Layers className="w-6 h-6 text-violet-600" />,
    accentColor: '#7C3AED',
    bullets: [
      'Structured 6-level progression per subject calibrated to CBSE & Cambridge.',
      'Concept Builders, Speed Sprints, and Board-Style Mock Tests.',
      'Daily streaks, Weekly Challenges, and Scholar Leagues for consistency.',
      'Verified digital certificates upon completing full subject mastery.'
    ]
  },
  {
    id: 'study-vault',
    shortTitle: 'Printable\nStudy Vault',
    boldPrefix: 'Printable',
    titleSuffix: 'Study Vault',
    watermark: 'Study Vault',
    icon: <FileText className="w-6 h-6 text-emerald-600" />,
    accentColor: '#059669',
    bullets: [
      '1-click printable vector PDF practice worksheets for screen-free study.',
      'Dedicated rough-work calculation scratchpad on every worksheet.',
      'Detachable step-by-step NCERT solutions for effortless self-checking.',
      'Built-in Pomodoro timer, quick notes & Focus Mode in the Windows App.'
    ]
  },
  {
    id: 'school-wifi',
    shortTitle: 'School Wi-Fi\nLive Tests',
    boldPrefix: 'School Wi-Fi',
    titleSuffix: 'Live Tests',
    watermark: 'School Wi-Fi Tests',
    icon: <Wifi className="w-6 h-6 text-amber-600" />,
    accentColor: '#D97706',
    bullets: [
      'Teachers build digital class tests in 60 seconds using the CBSE bank.',
      'Same-Wi-Fi network lock + 6-digit Classroom PIN blocks home cheating.',
      'Real-time class rankings, weak-point diagnostics & 1-click CSV export.',
      '40 Lite / 20 Plus student A-Codes included in the ₹2,499 School Pack.'
    ]
  },
  {
    id: 'coins-rewards',
    shortTitle: 'Study Coins\n& Rewards',
    boldPrefix: 'Study Coins',
    titleSuffix: '& Rewards',
    watermark: 'Study Rewards',
    icon: <Trophy className="w-6 h-6 text-rose-600" />,
    accentColor: '#E11D48',
    bullets: [
      'Earn Study Coins for every correct answer, streak milestone, and 1v1 Duel.',
      'Redeem coins in the Gift Store for stationery, bottles & digital vouchers.',
      'Daily Spin Wheel and Mistake Vault bonuses reward consistent practice.',
      'Motivates students to study independently without parental reminders.'
    ]
  }
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function createWedgePath(cx: number, cy: number, rInner: number, rOuter: number, startAngle: number, endAngle: number) {
  const p1 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p3 = polarToCartesian(cx, cy, rInner, startAngle);
  const p4 = polarToCartesian(cx, cy, rInner, endAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 1 ${p4.x} ${p4.y}`,
    'Z'
  ].join(' ');
}

export const FeatureWheelSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % WHEEL_FEATURES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeFeature = WHEEL_FEATURES[activeIndex];
  const sliceAngle = 360 / WHEEL_FEATURES.length; // 60 deg

  return (
    <section className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      <div
        className="bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm relative overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT: INTERACTIVE 6-SLICE FEATURE WHEEL WITH "AL" IN CENTER */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <div className="relative w-[300px] h-[300px] sm:w-[350px] sm:h-[350px] select-none">
              <svg viewBox="0 0 360 360" className="w-full h-full overflow-visible">
                <defs>
                  <filter id="wheel-shadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.12" />
                  </filter>
                  <filter id="active-slice-shadow" x="-25%" y="-25%" width="150%" height="150%">
                    <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#4f46e5" floodOpacity="0.18" />
                  </filter>
                </defs>

                {/* Subtle outer base ring */}
                <circle cx="180" cy="180" r="154" fill="#ffffff" filter="url(#wheel-shadow)" />

                {WHEEL_FEATURES.map((feat, idx) => {
                  // Offset so index 0 sits at top-left (~270-330 deg) like reference
                  const startAngle = idx * sliceAngle - 90;
                  const endAngle = startAngle + sliceAngle;
                  const midAngle = startAngle + sliceAngle / 2;
                  const isActive = idx === activeIndex;

                  // Pop active slice outward slightly
                  const popOffset = isActive ? 10 : 0;
                  const offsetVec = polarToCartesian(0, 0, popOffset, midAngle);

                  const rInner = 54;
                  const rOuter = isActive ? 162 : 152;
                  const pathD = createWedgePath(180, 180, rInner, rOuter, startAngle, endAngle);

                  const labelPos = polarToCartesian(180, 180, isActive ? 112 : 106, midAngle);

                  return (
                    <g
                      key={feat.id}
                      transform={`translate(${offsetVec.x}, ${offsetVec.y})`}
                      onClick={() => setActiveIndex(idx)}
                      className="cursor-pointer transition-all duration-500 ease-out"
                      filter={isActive ? 'url(#active-slice-shadow)' : undefined}
                    >
                      <path
                        d={pathD}
                        fill={isActive ? '#ffffff' : '#f8fafc'}
                        stroke={isActive ? feat.accentColor : '#e2e8f0'}
                        strokeWidth={isActive ? 2 : 1}
                        className="transition-colors duration-300 hover:fill-white"
                      />

                      {/* ForeignObject to render crisp Lucide icon + multiline label */}
                      <foreignObject
                        x={labelPos.x - 42}
                        y={labelPos.y - 34}
                        width="84"
                        height="68"
                        className="pointer-events-none"
                      >
                        <div className="w-full h-full flex flex-col items-center justify-center text-center px-1">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center mb-1 transition-transform duration-300 ${
                              isActive ? 'bg-indigo-50 scale-110 shadow-xs' : 'bg-white/90'
                            }`}
                          >
                            {feat.icon}
                          </div>
                          <span
                            className={`text-[9.5px] leading-tight whitespace-pre-line ${
                              isActive ? 'font-black text-slate-900' : 'font-semibold text-slate-500'
                            }`}
                          >
                            {feat.shortTitle}
                          </span>
                        </div>
                      </foreignObject>
                    </g>
                  );
                })}
              </svg>

              {/* Center Hub with "AL" */}
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[94px] h-[94px] rounded-full bg-white border-2 border-slate-100 shadow-[0_6px_24px_rgba(15,23,42,0.1)] flex flex-col items-center justify-center pointer-events-none z-10"
              >
                <span className="text-2xl font-black tracking-tight bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent leading-none">
                  AL
                </span>
                <span className="text-[8px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                  AcademicLevel
                </span>
              </div>
            </div>

            {/* Play / Pause & Dots Control */}
            <div className="flex items-center space-x-2 mt-2">
              <button
                type="button"
                onClick={() => setIsPaused(!isPaused)}
                className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-slate-800 text-[10px] font-bold inline-flex items-center space-x-1 cursor-pointer shadow-2xs"
                title={isPaused ? 'Resume auto-rotation' : 'Pause auto-rotation'}
              >
                {isPaused ? <Play className="w-3 h-3 text-emerald-600" /> : <Pause className="w-3 h-3" />}
                <span>{isPaused ? 'Auto' : 'Paused on hover'}</span>
              </button>
              <div className="flex items-center space-x-1.5">
                {WHEEL_FEATURES.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    aria-label={f.watermark}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === activeIndex ? 'w-5 bg-indigo-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: ANIMATED FEATURE DETAILS + FAINT WATERMARK TITLE */}
          <div className="lg:col-span-7 relative space-y-6 py-2">
            {/* Large Faint Background Watermark Title */}
            <div
              key={`wm-${activeFeature.id}`}
              className="pointer-events-none select-none text-3xl sm:text-5xl font-black text-slate-200/70 tracking-tight leading-none -mb-6 sm:-mb-8 animate-fadeIn"
            >
              {activeFeature.watermark}
            </div>

            {/* Foreground Heading */}
            <div key={`hd-${activeFeature.id}`} className="relative z-10 space-y-5 animate-fadeIn">
              <h2 className="text-2xl sm:text-3xl font-normal text-slate-800 tracking-tight">
                <strong className="font-black text-slate-950">{activeFeature.boldPrefix}</strong>{' '}
                {activeFeature.titleSuffix}
              </h2>

              <ul className="space-y-4">
                {activeFeature.bullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start space-x-3.5">
                    <span className="mt-1.5 w-3 h-3 rounded-full bg-sky-500/20 flex items-center justify-center shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                    </span>
                    <span className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                      {bullet}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
