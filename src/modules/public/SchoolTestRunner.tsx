import React, { useState, useEffect } from 'react';
import { ApiClient } from '../../core/api/apiClient';
import { useAuth } from '../../core/auth/AuthContext';
import {
  Wifi,
  Lock,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  ArrowRight,
  School,
  Award,
  AlertTriangle,
  ShieldCheck,
  User
} from 'lucide-react';

interface SchoolTestRunnerProps {
  onBack: () => void;
}

export const SchoolTestRunner: React.FC<SchoolTestRunnerProps> = ({ onBack }) => {
  const { currentLearner } = useAuth();

  // Stage: 'JOIN' -> 'TAKING' -> 'RESULT'
  const [stage, setStage] = useState<'JOIN' | 'TAKING' | 'RESULT'>('JOIN');

  // Join inputs
  const [pinCode, setPinCode] = useState('');
  const [studentName, setStudentName] = useState(currentLearner?.fullName || '');
  const [rollNumber, setRollNumber] = useState('');
  const [joinError, setJoinError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Active test state
  const [activeTest, setActiveTest] = useState<any>(null);
  const [verifiedIp, setVerifiedIp] = useState<string>('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Result state
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (currentLearner?.fullName && !studentName) {
      setStudentName(currentLearner.fullName);
    }
  }, [currentLearner, studentName]);

  // Countdown Timer
  useEffect(() => {
    if (stage !== 'TAKING' || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, secondsLeft]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError('');

    if (!pinCode.trim() || pinCode.trim().length < 4) {
      setJoinError('Please enter the 6-digit Classroom PIN displayed by your teacher.');
      return;
    }
    if (!studentName.trim()) {
      setJoinError('Please enter your Full Name before starting the exam.');
      return;
    }

    setIsJoining(true);
    try {
      const res = await ApiClient.joinSchoolTestByPin(pinCode.trim());
      if (!res.success || !res.test) {
        setJoinError(res.error || 'Could not join test. Check the PIN and your school Wi-Fi.');
        return;
      }
      setActiveTest(res.test);
      setVerifiedIp(res.studentIp || '');
      setAnswers({});
      setCurrentIdx(0);
      setSecondsLeft((res.test.durationMinutes || 20) * 60);
      setStage('TAKING');
    } catch (err: any) {
      setJoinError(err.message || 'Failed to connect to classroom test server.');
    } finally {
      setIsJoining(false);
    }
  };

  const handleSubmit = async (autoSubmit = false) => {
    if (!activeTest || isSubmitting) return;
    if (!autoSubmit) {
      const answeredCount = Object.keys(answers).length;
      const total = activeTest.questions?.length || 0;
      if (answeredCount < total) {
        const proceed = window.confirm(
          `You have answered ${answeredCount} out of ${total} questions. Submit your test now?`
        );
        if (!proceed) return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await ApiClient.submitSchoolTest(activeTest.id, {
        studentId: currentLearner?.id || null,
        studentName: studentName.trim(),
        rollNumber: rollNumber.trim(),
        answers
      });
      if (!res.success) {
        alert(res.error || 'Submission failed. Make sure you are still on school Wi-Fi.');
        return;
      }
      setResult(res);
      setStage('RESULT');
    } catch (err: any) {
      alert(err.message || 'Submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ==========================================
  // STAGE 1: ENTER CLASSROOM PIN & VERIFY WIFI
  // ==========================================
  if (stage === 'JOIN') {
    return (
      <div className="max-w-xl mx-auto px-4 py-8 sm:py-12 space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-600 hover:text-indigo-600 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-950 via-blue-900 to-indigo-900 text-white p-6 sm:p-8 space-y-3">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold">
              <Wifi className="w-3.5 h-3.5 text-emerald-300" />
              <span>School Local Wi-Fi Exam Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Join In-School Live Test
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
              Enter the 6-digit Classroom PIN from your teacher&apos;s screen. Your computer must be connected to the <strong>same school Wi-Fi network</strong>.
            </p>
          </div>

          <form onSubmit={handleJoin} className="p-6 sm:p-8 space-y-5">
            {joinError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-2.5 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{joinError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
                6-Digit Classroom PIN *
              </label>
              <input
                type="text"
                maxLength={6}
                value={pinCode}
                onChange={e => setPinCode(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 482910"
                className="w-full px-4 py-3.5 text-center text-2xl font-black font-mono tracking-[0.4em] rounded-2xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
                  Student Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={studentName}
                    onChange={e => setStudentName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
                  Roll No. / Section (Optional)
                </label>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={e => setRollNumber(e.target.value)}
                  placeholder="e.g. 10-A / Roll 14"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 font-semibold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isJoining}
              className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm inline-flex items-center justify-center space-x-2 shadow-lg transition-all cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isJoining ? 'Verifying School Wi-Fi & PIN...' : 'Verify School Wi-Fi & Start Test'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // STAGE 2: TAKING THE TIMED SCHOOL TEST
  // ==========================================
  if (stage === 'TAKING' && activeTest) {
    const questions = activeTest.questions || [];
    const currentQ = questions[currentIdx];
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="max-w-3xl mx-auto px-4 py-6 sm:py-10 space-y-6">
        {/* Top Exam Header Bar */}
        <div className="bg-slate-900 text-white rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-[11px] font-bold text-emerald-300">
              <Wifi className="w-3.5 h-3.5" />
              <span>School Wi-Fi Verified ({verifiedIp || 'Local LAN'})</span>
              <span>•</span>
              <span>Class {activeTest.grade} {activeTest.subject}</span>
            </div>
            <h2 className="text-base sm:text-lg font-black">{activeTest.title}</h2>
            <p className="text-[11px] text-slate-400">
              Student: <strong className="text-white">{studentName}</strong> {rollNumber ? `(${rollNumber})` : ''} • Teacher: {activeTest.teacherName}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className={`px-3.5 py-2 rounded-2xl font-mono font-black text-base flex items-center space-x-2 ${
              secondsLeft < 120 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse' : 'bg-white/10 text-amber-300 border border-white/15'
            }`}>
              <Clock className="w-4 h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit(false)}
              className="px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xs cursor-pointer transition-colors"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Test'}
            </button>
          </div>
        </div>

        {/* Question Card */}
        {currentQ && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Question {currentIdx + 1} of {questions.length}</span>
              <span>{answeredCount} / {questions.length} Answered</span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-relaxed">
              {currentQ.text}
            </h3>

            <div className="space-y-3">
              {(currentQ.options || []).map((opt: string, optIdx: number) => {
                const isSelected = answers[currentQ.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => setAnswers(prev => ({ ...prev, [currentQ.id]: optIdx }))}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center space-x-3 cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-bold shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 font-medium'
                    }`}
                  >
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="text-xs sm:text-sm">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center space-x-1.5 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <div className="flex flex-wrap gap-1.5 justify-center">
                {questions.map((q: any, idx: number) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-7 h-7 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                      idx === currentIdx
                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-200'
                        : answers[q.id] !== undefined
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs inline-flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSubmit(false)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs inline-flex items-center space-x-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Finish &amp; Submit</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // STAGE 3: INSTANT SCORECARD & EXPLANATIONS
  // ==========================================
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center mx-auto text-emerald-300">
          <Award className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">Test Submitted Successfully!</h1>
        <p className="text-xs sm:text-sm text-indigo-200">
          {activeTest?.title} • Recorded for <strong className="text-white">{studentName}</strong>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <div className="px-6 py-3 rounded-2xl bg-white/10 border border-white/15">
            <div className="text-3xl font-black text-amber-300">{result?.score} / {result?.maxScore}</div>
            <div className="text-[11px] text-slate-300">Total Score</div>
          </div>
          <div className="px-6 py-3 rounded-2xl bg-white/10 border border-white/15">
            <div className="text-3xl font-black text-emerald-300">{result?.accuracy}%</div>
            <div className="text-[11px] text-slate-300">Accuracy</div>
          </div>
        </div>
      </div>

      {/* Detailed Answer Key */}
      <div className="space-y-3">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider px-1">
          Answer Review &amp; Explanations
        </h3>
        {(result?.breakdown || []).map((item: any, idx: number) => (
          <div
            key={item.id || idx}
            className={`bg-white rounded-2xl p-5 border shadow-2xs space-y-2 ${
              item.isCorrect ? 'border-emerald-200' : 'border-rose-200'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-900">
                Q{idx + 1}. {item.text}
              </span>
              {item.isCorrect ? (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Correct</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold shrink-0">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Incorrect</span>
                </span>
              )}
            </div>

            <div className="text-xs space-y-1 text-slate-600">
              <div>
                Your Answer:{' '}
                <strong className={item.isCorrect ? 'text-emerald-700' : 'text-rose-600'}>
                  {item.chosenIndex >= 0 ? item.options[item.chosenIndex] : 'Not Answered'}
                </strong>
              </div>
              {!item.isCorrect && (
                <div>
                  Correct Answer:{' '}
                  <strong className="text-emerald-700">{item.options[item.correctIndex]}</strong>
                </div>
              )}
              {item.explanation && (
                <p className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-1">
                  <strong>Explanation:</strong> {item.explanation}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center pt-2">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm cursor-pointer"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};
