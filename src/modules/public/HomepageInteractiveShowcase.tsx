import React, { useMemo, useState } from 'react';
import { Board, Grade } from '../../core/types';
import { CurriculumService } from '../../services/curriculumService';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  BookOpen,
  Award,
  ShieldCheck,
  Lightbulb,
  Brain,
  Zap,
  RotateCcw,
  Layers,
  Play
} from 'lucide-react';

interface DemoQuestion {
  id: string;
  gradeLabel: string;
  grade: Grade;
  subject: string;
  chapter: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  novaExplanation: string;
  examTrick: string;
}

const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 'demo-math-10',
    gradeLabel: 'Class 10 • Mathematics',
    grade: 10,
    subject: 'Mathematics',
    chapter: 'Trigonometric Identities',
    question: 'If sin θ + cos θ = √2, what is the value of sin θ · cos θ?',
    options: ['1 / 4', '1 / 2', '1', '√2 / 2'],
    correctIndex: 1,
    hint: 'Square both sides of sin θ + cos θ = √2 and use sin²θ + cos²θ = 1!',
    novaExplanation:
      'Square both sides: (sin θ + cos θ)² = (√2)² → sin²θ + cos²θ + 2·sin θ·cos θ = 2. Since sin²θ + cos²θ = 1, we get 1 + 2·sin θ·cos θ = 2, so sin θ·cos θ = 1/2!',
    examTrick: 'Whenever you see (sin θ + cos θ) = k in CBSE Boards, immediately think: sin θ·cos θ = (k² − 1) / 2. Plugging k = √2 gives (2 − 1)/2 = 1/2 in 3 seconds!'
  },
  {
    id: 'demo-sci-8',
    gradeLabel: 'Class 8 • Science',
    grade: 8,
    subject: 'Science',
    chapter: 'Force & Pressure',
    question: 'Why do school bags have wide straps instead of thin strings?',
    options: [
      'Wide straps reduce the weight of the books',
      'Wide straps increase contact area, reducing pressure on shoulders',
      'Thin strings increase gravitational pull',
      'Wide straps increase friction with air'
    ],
    correctIndex: 1,
    hint: 'Remember the formula: Pressure = Force ÷ Area.',
    novaExplanation:
      'Think of Pressure = Force / Area like stepping on sand with heels vs. flat sneakers! The weight (Force) stays the same, so making the strap wider increases Area and cuts down Pressure on your shoulders.',
    examTrick: 'Same Force + Bigger Area = Smaller Pressure. That single rule solves camels’ wide feet, sharp knives, and tractor tyres in one go!'
  },
  {
    id: 'demo-math-4',
    gradeLabel: 'Class 4 • Mathematics',
    grade: 4,
    subject: 'Mathematics',
    chapter: 'Fractions & Decimals',
    question: 'A pizza is cut into 8 equal slices. Riya eats 3 slices and Aarav eats 2 slices. What fraction of the pizza is LEFT?',
    options: ['5 / 8', '3 / 8', '2 / 8', '3 / 5'],
    correctIndex: 1,
    hint: 'First add the slices eaten (3 + 2), then subtract from 8 total slices!',
    novaExplanation:
      'Total slices = 8. Slices eaten = 3 + 2 = 5 slices. Slices left = 8 − 5 = 3 slices out of 8, which is 3/8 of the pizza!',
    examTrick: 'Always underline the last word in fraction word problems ("eaten" vs "LEFT") — most students lose 1 mark by picking 5/8 instead of 3/8!'
  },
  {
    id: 'demo-cs-12',
    gradeLabel: 'Class 12 • Physics',
    grade: 12,
    subject: 'Physics',
    chapter: 'Electrostatics & Capacitance',
    question: 'If the distance between the plates of a parallel-plate capacitor is doubled (air medium), its capacitance becomes:',
    options: ['Doubled (2C)', 'Halved (C/2)', 'Four times (4C)', 'Unchanged (C)'],
    correctIndex: 1,
    hint: 'Recall C = ε₀A / d — how does C depend on plate separation d?',
    novaExplanation:
      'For a parallel-plate capacitor, C = ε₀A / d. Capacitance C is inversely proportional to separation d. Doubling d cuts C in half (C/2)!',
    examTrick: 'Remember "Area helps, Distance hurts": C ∝ A/d. Double A → 2C; Double d → C/2!'
  }
];

interface InteractiveDemoProps {
  onStartFree: () => void;
}

export const InteractiveQuizDemoSection: React.FC<InteractiveDemoProps> = ({ onStartFree }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  const q = DEMO_QUESTIONS[activeIdx];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === q.correctIndex;

  const selectQuestion = (idx: number) => {
    setActiveIdx(idx);
    setSelectedOption(null);
    setShowHint(false);
  };

  return (
    <section id="interactive-demo" className="max-w-6xl mx-auto px-2 sm:px-4">
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-10 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-bold tracking-widest text-indigo-700 uppercase bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
              <Play className="w-3 h-3 fill-indigo-700" />
              <span>Try AcademicLevel • Interactive Demo (No Sign-Up Needed)</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2.5 tracking-tight">
              Experience an AI Quiz &amp; Nova Explanation Live
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Pick any class below and answer a real sample question right now — zero registration required.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_QUESTIONS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectQuestion(idx)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer border ${
                  activeIdx === idx
                    ? 'bg-[#3F51B5] text-white border-[#3F51B5] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.gradeLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question Card */}
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-indigo-700">
                CBSE {q.gradeLabel} • {q.chapter}
              </span>
              <button
                type="button"
                onClick={() => setShowHint(h => !h)}
                className="inline-flex items-center space-x-1 text-amber-700 hover:text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide Hint' : 'Ask Nova for Hint'}</span>
              </button>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
              {q.question}
            </h3>

            {showHint && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium">
                <strong>Nova Hint:</strong> {q.hint}
              </div>
            )}

            <div className="space-y-2.5">
              {q.options.map((opt, i) => {
                const chosen = selectedOption === i;
                const correct = i === q.correctIndex;
                let style = 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 text-slate-800';
                if (isAnswered) {
                  if (correct) {
                    style = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                  } else if (chosen) {
                    style = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    style = 'bg-white border-slate-200 text-slate-400 opacity-75';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => setSelectedOption(i)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${style} ${
                      !isAnswered ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-black flex items-center justify-center shrink-0 text-slate-700">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span>{opt}</span>
                    </div>
                    {isAnswered && correct && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {isAnswered && chosen && !correct && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => selectQuestion((activeIdx + 1) % DEMO_QUESTIONS.length)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Try Next Sample Question</span>
                </button>
                <button
                  type="button"
                  onClick={onStartFree}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#FF6D00] hover:bg-[#E65100] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  <span>Unlock 3,600+ Free &amp; Pro Quizzes</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Instant Nova AI Explanation Panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 text-white rounded-2xl p-5 sm:p-6 border border-indigo-500/30 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-md">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs font-black tracking-wide">Nova AI Tutor</p>
                  <p className="text-[10px] text-indigo-300">Instant Step-by-Step Breakdown</p>
                </div>
              </div>
              {isAnswered && (
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    isCorrect
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                  }`}
                >
                  {isCorrect ? '+15 Demo Coins 🪙' : 'Concept Breakdown'}
                </span>
              )}
            </div>

            {!isAnswered ? (
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2.5 text-xs text-indigo-100">
                <p className="font-bold text-white">Waiting for your answer...</p>
                <p className="text-indigo-200/90 leading-relaxed">
                  Pick any option on the left! Whether you get it right or wrong, Nova instantly shows:
                </p>
                <ul className="space-y-1.5 text-[11px] text-indigo-200">
                  <li>• Why the correct answer works step-by-step</li>
                  <li>• A memorable <em>*Psst...*</em> exam shortcut</li>
                  <li>• Study Coins reward &amp; streak progress</li>
                </ul>
              </div>
            ) : (
              <div className="space-y-3 text-xs animate-in fade-in duration-200">
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 space-y-1.5">
                  <p className="font-black text-emerald-300">
                    {isCorrect ? 'Spot on! 🎉 Here is why it works:' : 'Good try! 💡 Here is the exact breakdown:'}
                  </p>
                  <p className="text-indigo-100 leading-relaxed">{q.novaExplanation}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-400/10 border border-amber-300/25 space-y-1">
                  <p className="text-[11px] font-black text-amber-300">✨ Psst... Nova Exam Trick:</p>
                  <p className="text-[11px] text-amber-100 leading-relaxed">{q.examTrick}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

interface CurriculumExplorerProps {
  selectedBoard: Board;
  selectedGrade: Grade;
  onSelectGrade: (grade: Grade) => void;
  onExploreCourse: (board: Board, grade: Grade) => void;
  onTryDemo: () => void;
}

export const CurriculumExplorerSection: React.FC<CurriculumExplorerProps> = ({
  selectedBoard,
  selectedGrade,
  onSelectGrade,
  onExploreCourse,
  onTryDemo
}) => {
  const subjects = useMemo(
    () => CurriculumService.getSubjects(selectedBoard, selectedGrade),
    [selectedBoard, selectedGrade]
  );

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const activeSubject = subjects.find(s => s.id === selectedSubjectId) || subjects[0];

  const chapters = useMemo(() => {
    if (!activeSubject) return [];
    return CurriculumService.getChaptersForSubject(selectedBoard, selectedGrade, activeSubject.id);
  }, [selectedBoard, selectedGrade, activeSubject]);

  return (
    <section id="curriculum-explorer" className="max-w-6xl mx-auto px-2 sm:px-4">
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-10 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-bold tracking-widest text-indigo-700 uppercase bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
              <Layers className="w-3 h-3" />
              <span>Curriculum Explorer • Classes 1–12</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              Explore Classes, Subjects &amp; Chapters Before Signing Up
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Browse the live {selectedBoard} Class 1–12 syllabus, inspect chapter topics, or jump straight into a sample quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExploreCourse(selectedBoard, selectedGrade)}
            className="shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <span>Open Full Class {selectedGrade} Course</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Class 1-12 Selector Pills */}
        <div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            1. Select Class (1 to 12)
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5">
            {([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as Grade[]).map(g => (
              <button
                key={g}
                type="button"
                onClick={() => onSelectGrade(g)}
                className={`py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
                  selectedGrade === g
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Cl {g}
              </button>
            ))}
          </div>
        </div>

        {/* Subjects & Chapters Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Subjects List */}
          <div className="lg:col-span-4 space-y-2">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              2. Subjects ({subjects.length} Available)
            </p>
            <div className="space-y-2">
              {subjects.map(sub => {
                const isActive = activeSubject?.id === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSubjectId(sub.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <span className="text-xl shrink-0">{sub.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold truncate">{sub.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{sub.description}</p>
                      </div>
                    </div>
                    <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chapters List */}
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                3. {activeSubject?.name} Chapters ({chapters.length} Chapters • Class {selectedGrade})
              </p>
              <button
                type="button"
                onClick={onTryDemo}
                className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Try Sample Quiz ↑
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {chapters.map((ch, idx) => (
                <div
                  key={ch.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition-all flex flex-col justify-between space-y-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                        Ch {idx + 1} • {ch.questionCount} Qs
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold">{ch.estimatedMinutes} min</span>
                    </div>
                    <h4 className="text-xs font-extrabold text-slate-900 leading-snug">{ch.title}</h4>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{ch.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/70">
                    <span className="text-[10px] font-semibold text-emerald-700">✓ Free Preview</span>
                    <button
                      type="button"
                      onClick={() => onExploreCourse(selectedBoard, selectedGrade)}
                      className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer flex items-center space-x-1"
                    >
                      <span>Practice</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface MeetNovaProps {
  onTryNova: () => void;
}

const NOVA_EXAMPLES = [
  {
    id: 'mistake',
    tab: 'Wrong Answer Breakdown',
    studentMsg: 'I picked 25 cm² for the area of a triangle with base 10 cm and height 5 cm. Why is it wrong?',
    novaReply:
      'Ooh, super close! 😄 You multiplied base × height (10 × 5 = 50), or forgot the half! A triangle is literally half of a rectangle:\n\n• Formula: Area = ½ × base × height = ½ × 10 × 5 = 25 cm²! Wait—25 cm² IS right! 🎉 You nailed it, and if you ever see 50 in the options, that’s the rectangle trap!',
    tip: 'Psst... Draw a quick rectangle around any triangle in your rough sheet — it reminds your brain to divide by 2 every single time!'
  },
  {
    id: 'concept',
    tab: 'Simple Everyday Analogy',
    studentMsg: 'Explain Ohm’s Law (V = I × R) without boring textbook definitions.',
    novaReply:
      'Think of electricity like water flowing through a pipe! 🚰⚡\n\n• Voltage (V) = Water pressure pushing the flow\n• Current (I) = How much water actually flows per second\n• Resistance (R) = How narrow or bumpy the pipe is\n\nMore pressure (V) → more flow (I). Narrower pipe (R) → less flow!',
    tip: 'Psst... Cover the letter you want in the V-I-R triangle: cover I and you see V/R; cover R and you see V/I!'
  },
  {
    id: 'photo',
    tab: 'Step-by-Step Math',
    studentMsg: 'How do I solve 500 − 267 without making borrowing mistakes across zeros?',
    novaReply:
      'Zero-borrowing used to trip everyone up — here’s the clean 2-step trick! ✨\n\n1. Subtract 1 from BOTH numbers: 500 → 499, and 267 → 266.\n2. Now subtract 499 − 266 with ZERO borrowing: 9−6=3, 9−6=3, 4−2=2 → 233!',
    tip: 'Psst... The "minus 1 from both" hack works on 1000 − 438 (999 − 437 = 562) in 4 seconds flat!'
  }
];

export const MeetNovaSection: React.FC<MeetNovaProps> = ({ onTryNova }) => {
  const [activeExample, setActiveExample] = useState(0);
  const ex = NOVA_EXAMPLES[activeExample];

  return (
    <section className="max-w-6xl mx-auto px-2 sm:px-4">
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-indigo-500/20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-bold tracking-widest text-indigo-300 uppercase bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 rounded-full">
              <Brain className="w-3.5 h-3.5" />
              <span>Meet Nova • 24/7 AI Study Buddy</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Not a Robotic Chatbot — A Warm, Kid-Safe Tutor Built for CBSE
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed">
              Nova adapts to Classes 1–12, uses everyday analogies instead of dry jargon, shares <em>*Psst...*</em> exam shortcuts, and stays 100% child-safe with zero distracting ads.
            </p>
            <div className="space-y-2 pt-1">
              {NOVA_EXAMPLES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveExample(idx)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer border ${
                    activeExample === idx
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-md'
                      : 'bg-white/5 border-white/10 text-indigo-200 hover:bg-white/10'
                  }`}
                >
                  <span>{item.tab}</span>
                  <Zap className="w-3.5 h-3.5 opacity-80" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onTryNova}
              className="mt-2 inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg cursor-pointer transition-colors"
            >
              <span>Open Full Nova AI Tutor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Interactive Chat Simulation */}
          <div className="lg:col-span-7 bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-xs">
                  N
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Nova AI • Interactive Example</p>
                  <p className="text-[10px] text-emerald-600 font-bold">● Child-Safe K–12 Mode Active</p>
                </div>
              </div>
              <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                {ex.tab}
              </span>
            </div>

            {/* Student Bubble */}
            <div className="flex justify-end">
              <div className="max-w-[85%] bg-indigo-600 text-white rounded-2xl rounded-br-sm px-4 py-3 text-xs leading-relaxed shadow-xs">
                {ex.studentMsg}
              </div>
            </div>

            {/* Nova Reply Bubble */}
            <div className="flex justify-start">
              <div className="max-w-[92%] bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl rounded-bl-sm px-4 py-3.5 text-xs leading-relaxed space-y-2.5">
                <p className="whitespace-pre-line">{ex.novaReply}</p>
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950 font-medium">
                  ✨ <strong>{ex.tip}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface CertificateShowcaseProps {
  onStartEarning: () => void;
}

const SAMPLE_CERTIFICATES = [
  {
    id: 'subject',
    label: 'Subject Mastery',
    title: 'Certificate of Subject Mastery',
    student: 'Aarav Sharma',
    classBoard: 'CBSE Class 10 • Mathematics',
    score: '96% Mastery',
    certId: 'AL-2026-M10-8492',
    accent: 'from-indigo-600 to-violet-600'
  },
  {
    id: 'honour',
    label: 'Class Honour Roll',
    title: 'Annual Academic Honour Roll',
    student: 'Ananya Verma',
    classBoard: 'CBSE Class 8 • All Subjects',
    score: '15/15 Chapters Cleared',
    certId: 'AL-2026-HR8-3104',
    accent: 'from-amber-500 to-orange-600'
  },
  {
    id: 'olympiad',
    label: 'Olympiad Merit',
    title: 'National Olympiad Distinction',
    student: 'Rohan Nair',
    classBoard: 'CBSE Class 6 • Science & Logic',
    score: 'Top 5% Scholar',
    certId: 'AL-2026-OLY-5921',
    accent: 'from-emerald-600 to-teal-600'
  }
];

export const CertificateShowcaseSection: React.FC<CertificateShowcaseProps> = ({ onStartEarning }) => {
  const [activeCert, setActiveCert] = useState(0);
  const cert = SAMPLE_CERTIFICATES[activeCert];

  return (
    <section className="max-w-6xl mx-auto px-2 sm:px-4">
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-10 shadow-xl space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-bold tracking-widest text-amber-800 uppercase bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              <Award className="w-3.5 h-3.5" />
              <span>Certificate Showcase • Verifiable Credentials</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              Earn Verified AcademicLevel Certificates
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Every certificate carries a unique verification ID backed by real quiz mastery.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_CERTIFICATES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCert(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  activeCert === idx
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Sample Certificate Preview */}
          <div className="lg:col-span-7">
            <div className="p-2 rounded-2xl bg-gradient-to-br from-amber-200 via-yellow-100 to-indigo-200 shadow-lg">
              <div className="bg-white rounded-xl p-6 sm:p-8 border-2 border-amber-300/80 text-center space-y-4 relative overflow-hidden">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>ACADEMICLEVEL • ZINGQUARK</span>
                  <span className="text-emerald-700 font-bold flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>VERIFIED ID: {cert.certId}</span>
                  </span>
                </div>

                <div className={`inline-flex px-4 py-1 rounded-full text-white text-[11px] font-black bg-gradient-to-r ${cert.accent}`}>
                  {cert.title}
                </div>

                <div className="space-y-1 py-2">
                  <p className="text-[11px] uppercase tracking-widest text-slate-400 font-bold">Proudly Awarded To</p>
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{cert.student}</p>
                  <p className="text-xs font-bold text-indigo-700">{cert.classBoard}</p>
                </div>

                <div className="flex items-center justify-center gap-4 pt-3 border-t border-slate-100 text-xs">
                  <span className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-extrabold border border-emerald-200">
                    {cert.score}
                  </span>
                  <span className="text-slate-500 font-semibold">Instant PDF &amp; Print Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* How Students Earn Them */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-base font-black text-slate-900">How Students Earn Certificates</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="w-7 h-7 rounded-xl bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900">Complete Chapter Quizzes</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Practice chapter-wise MCQs with Nova AI hints and build mastery across your class syllabus.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="w-7 h-7 rounded-xl bg-amber-500 text-white font-black text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900">Hit Mastery Threshold</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Score 70%+ across required subject levels or finish the full-class honour track.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900">Download &amp; Verify Anytime</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Generate your verifiable certificate in 1 click with a unique ID parents &amp; teachers can trust.
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onStartEarning}
              className="w-full py-3 rounded-xl bg-[#FF6D00] hover:bg-[#E65100] text-white font-black text-xs shadow-md cursor-pointer flex items-center justify-center space-x-1.5 transition-colors"
            >
              <span>Start Earning Your First Certificate</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
