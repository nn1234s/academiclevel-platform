import React, { useState, useEffect, useCallback } from 'react';
import { ApiClient } from '../../core/api/apiClient';
import {
  Wifi,
  Plus,
  Trash2,
  Sparkles,
  Play,
  Square,
  RefreshCw,
  BarChart3,
  Copy,
  Check,
  Download,
  Lock,
  Users,
  Clock,
  BookOpen,
  AlertTriangle
} from 'lucide-react';

interface TeacherWifiTestManagerProps {
  teacherId: string;
  schoolName?: string;
}

interface DraftQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  marks: number;
}

export const TeacherWifiTestManager: React.FC<TeacherWifiTestManagerProps> = ({
  teacherId,
  schoolName
}) => {
  // Active & past tests
  const [tests, setTests] = useState<any[]>([]);
  const [currentIp, setCurrentIp] = useState<string>('');
  const [isLoadingTests, setIsLoadingTests] = useState(false);

  // Builder state
  const [showBuilder, setShowBuilder] = useState(false);
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState<number>(10);
  const [subject, setSubject] = useState<string>('SCIENCE');
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [requireSameWifi, setRequireSameWifi] = useState<boolean>(true);
  const [questions, setQuestions] = useState<DraftQuestion[]>([]);
  const [isLoadingBank, setIsLoadingBank] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [builderError, setBuilderError] = useState('');

  // Custom question form
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState<number>(0);
  const [qExplanation, setQExplanation] = useState('');

  // Results viewer state
  const [selectedTestResults, setSelectedTestResults] = useState<{
    test: any;
    submissions: any[];
  } | null>(null);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);

  const loadTests = useCallback(async () => {
    if (!teacherId) return;
    setIsLoadingTests(true);
    try {
      const res = await ApiClient.getTeacherSchoolTests(teacherId);
      if (res.success) {
        setTests(res.tests || []);
        setCurrentIp(res.currentIp || '');
      }
    } catch (err) {
      console.error('Failed to load school tests:', err);
    } finally {
      setIsLoadingTests(false);
    }
  }, [teacherId]);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const handleLoadFromBank = async (count: number) => {
    setIsLoadingBank(true);
    setBuilderError('');
    try {
      const res = await ApiClient.getSchoolTestBankQuestions(grade, subject, count);
      if (res.success && res.questions?.length > 0) {
        const mapped: DraftQuestion[] = res.questions.map((q, idx) => ({
          id: q.id || `bank_${Date.now()}_${idx}`,
          text: q.text,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation || '',
          marks: 1
        }));
        setQuestions(prev => [...prev, ...mapped]);
      } else {
        setBuilderError('No CBSE bank questions matched that grade/subject. You can add custom questions below!');
      }
    } catch (err: any) {
      setBuilderError(err.message || 'Could not load questions from bank.');
    } finally {
      setIsLoadingBank(false);
    }
  };

  const handleAddCustomQuestion = () => {
    if (!qText.trim() || !optA.trim() || !optB.trim()) {
      setBuilderError('Custom question requires question text and at least Options A & B.');
      return;
    }
    const opts = [optA.trim(), optB.trim()];
    if (optC.trim()) opts.push(optC.trim());
    if (optD.trim()) opts.push(optD.trim());

    const safeCorrect = Math.min(correctIdx, opts.length - 1);
    setQuestions(prev => [
      ...prev,
      {
        id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        text: qText.trim(),
        options: opts,
        correctIndex: safeCorrect,
        explanation: qExplanation.trim(),
        marks: 1
      }
    ]);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectIdx(0);
    setQExplanation('');
    setBuilderError('');
  };

  const handleLaunchTest = async () => {
    setBuilderError('');
    if (!title.trim()) {
      setBuilderError('Please enter a test title (e.g., "Class 10 Science Unit Test 1").');
      return;
    }
    if (questions.length === 0) {
      setBuilderError('Add at least 1 question (or load from the CBSE Question Bank) before launching.');
      return;
    }

    setIsLaunching(true);
    try {
      const res = await ApiClient.createSchoolTest({
        teacherId,
        title: title.trim(),
        grade,
        subject,
        durationMinutes,
        requireSameWifi,
        questions,
        schoolName
      });
      if (!res.success) {
        setBuilderError(res.error || 'Failed to launch school test.');
        return;
      }
      setShowBuilder(false);
      setTitle('');
      setQuestions([]);
      await loadTests();
    } catch (err: any) {
      setBuilderError(err.message || 'Error launching test.');
    } finally {
      setIsLaunching(false);
    }
  };

  const handleToggleTest = async (testId: string, action: 'END' | 'REOPEN' | 'RELOCK_WIFI') => {
    try {
      const res = await ApiClient.toggleSchoolTest(testId, action);
      if (res.success) {
        await loadTests();
        if (selectedTestResults && selectedTestResults.test.id === testId) {
          handleViewResults(testId);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  const handleViewResults = async (testId: string) => {
    try {
      const res = await ApiClient.getSchoolTestResults(testId);
      if (res.success && res.test) {
        setSelectedTestResults({ test: res.test, submissions: res.submissions || [] });
      }
    } catch (err: any) {
      alert(err.message || 'Could not load results.');
    }
  };

  const handleExportCsv = () => {
    if (!selectedTestResults) return;
    const { test, submissions } = selectedTestResults;
    const rows = [
      ['Rank', 'Student Name', 'Roll / Section', 'Score', 'Max Score', 'Accuracy (%)', 'Device Network IP', 'Submitted At']
    ];
    submissions.forEach((s, idx) => {
      rows.push([
        String(idx + 1),
        `"${String(s.studentName || '').replace(/"/g, '""')}"`,
        `"${String(s.rollNumber || '-').replace(/"/g, '""')}"`,
        String(s.score),
        String(s.maxScore),
        String(s.accuracy),
        s.studentNetworkIp || '',
        s.submittedAt || ''
      ]);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${test.title.replace(/[^a-z0-9]/gi, '_')}_Results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Info Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-blue-900 to-indigo-900 text-white rounded-3xl p-5 sm:p-6 border border-indigo-400/30 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-400 text-emerald-950 text-[11px] font-black uppercase tracking-wider">
              <Wifi className="w-3.5 h-3.5" />
              <span>IN-SCHOOL SAME WI-FI EXAMS</span>
            </span>
            {currentIp && (
              <span className="text-[11px] font-mono bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15 text-indigo-100">
                School Wi-Fi IP: {currentIp}
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-black">
            Create Digital Class Tests on Your School Wi-Fi
          </h2>
          <p className="text-xs text-indigo-100 max-w-2xl leading-relaxed">
            Build a custom quiz or auto-pick CBSE questions, then project the 6-digit Classroom PIN. Only student PCs connected to <strong>your school&apos;s Wi-Fi network</strong> can enter and submit.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowBuilder(!showBuilder)}
          className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs sm:text-sm inline-flex items-center justify-center space-x-2 shadow-md cursor-pointer shrink-0 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{showBuilder ? 'Close Test Builder' : 'Create New School Test'}</span>
        </button>
      </div>

      {/* ========================================== */}
      {/* TEST BUILDER PANEL                         */}
      {/* ========================================== */}
      {showBuilder && (
        <div className="bg-white rounded-3xl border-2 border-indigo-200 p-5 sm:p-7 shadow-md space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <span>New Digital School Test</span>
            </h3>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              {questions.length} Question{questions.length === 1 ? '' : 's'} Added
            </span>
          </div>

          {builderError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{builderError}</span>
            </div>
          )}

          {/* Basic Test Config */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase">Test Title *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Class 10 Science — Unit Test 1"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase">Class / Grade</label>
              <select
                value={grade}
                onChange={e => setGrade(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-300 font-semibold outline-none"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(g => (
                  <option key={g} value={g}>Class {g}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase">Subject</label>
              <select
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-300 font-semibold outline-none"
              >
                {['SCIENCE', 'MATH', 'ENGLISH', 'SOCIAL', 'COMPUTER', 'PHYSICS', 'CHEMISTRY', 'BIOLOGY'].map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="flex items-center space-x-3">
              <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                <Clock className="w-4 h-4 text-indigo-600" />
                <span>Duration (Minutes):</span>
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={durationMinutes}
                onChange={e => setDurationMinutes(Number(e.target.value))}
                className="w-20 px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white text-center"
              />
            </div>

            <label className="flex items-center space-x-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={requireSameWifi}
                onChange={e => setRequireSameWifi(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600"
              />
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Strict Same School Wi-Fi Lock (Block home/mobile data)</span>
            </label>
          </div>

          {/* 1-Click Auto-Pick from CBSE Bank */}
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-black text-indigo-950 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>1-Click Auto-Pick from AcademicLevel CBSE Bank</span>
              </div>
              <p className="text-[11px] text-indigo-700">
                Instantly pull verified Class {grade} {subject} questions into your test.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {[5, 10, 15].map(cnt => (
                <button
                  key={cnt}
                  type="button"
                  disabled={isLoadingBank}
                  onClick={() => handleLoadFromBank(cnt)}
                  className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  + {cnt} Questions
                </button>
              ))}
            </div>
          </div>

          {/* Add Custom Question Form */}
          <div className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-slate-50/50">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Or Add a Custom Question
            </h4>
            <input
              type="text"
              value={qText}
              onChange={e => setQText(e.target.value)}
              placeholder="Type your question here..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { label: 'Option A *', val: optA, set: setOptA, idx: 0 },
                { label: 'Option B *', val: optB, set: setOptB, idx: 1 },
                { label: 'Option C', val: optC, set: setOptC, idx: 2 },
                { label: 'Option D', val: optD, set: setOptD, idx: 3 }
              ].map(o => (
                <div key={o.idx} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={correctIdx === o.idx}
                    onChange={() => setCorrectIdx(o.idx)}
                    title="Mark as correct answer"
                    className="w-4 h-4 text-emerald-600 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={o.val}
                    onChange={e => o.set(e.target.value)}
                    placeholder={o.label}
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
              <input
                type="text"
                value={qExplanation}
                onChange={e => setQExplanation(e.target.value)}
                placeholder="Optional explanation shown after submission..."
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomQuestion}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center space-x-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Question</span>
              </button>
            </div>
          </div>

          {/* Preview Added Questions */}
          {questions.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-3 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900">
                      {idx + 1}. {q.text}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-semibold">
                      Correct Answer: {q.options[q.correctIndex]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuestions(prev => prev.filter(item => item.id !== q.id))}
                    className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                    title="Remove question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={isLaunching}
              onClick={handleLaunchTest}
              className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm inline-flex items-center space-x-2 shadow-lg cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              <span>{isLaunching ? 'Launching Test...' : 'Launch Live School Test & Generate PIN'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* ACTIVE & PAST SCHOOL TESTS LIST            */}
      {/* ========================================== */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
            Your School Wi-Fi Tests ({tests.length})
          </h3>
          <button
            type="button"
            onClick={loadTests}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center space-x-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTests ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {tests.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">No school tests created yet.</p>
            <p className="text-xs text-slate-500">
              Click <strong>Create New School Test</strong> above to generate a live 6-digit Classroom PIN for your students!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tests.map(t => (
              <div
                key={t.id}
                className={`bg-white rounded-3xl p-5 border shadow-sm space-y-4 ${
                  t.status === 'LIVE' ? 'border-emerald-300 ring-2 ring-emerald-50' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        t.status === 'LIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {t.status === 'LIVE' ? '● LIVE NOW' : 'ENDED'}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        Class {t.grade} • {t.subject} • {t.questionCount} Qs
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-base font-black text-slate-900">{t.title}</h4>
                  </div>

                  {/* Classroom PIN Display */}
                  <div className="text-right shrink-0">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Classroom PIN</div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(t.pinCode);
                        setCopiedPin(t.id);
                        setTimeout(() => setCopiedPin(null), 2000);
                      }}
                      className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 font-mono font-black text-base cursor-pointer hover:bg-indigo-100"
                      title="Copy Classroom PIN"
                    >
                      <span>{t.pinCode}</span>
                      {copiedPin === t.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-indigo-500" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="inline-flex items-center space-x-1 font-semibold">
                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{t.submissionCount} Submitted</span>
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center space-x-1 font-mono">
                    <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t.requireSameWifi ? `Locked: ${t.networkIp}` : 'Open Wi-Fi'}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleViewResults(t.id)}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Live Results ({t.submissionCount})</span>
                  </button>

                  {t.status === 'LIVE' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleTest(t.id, 'RELOCK_WIFI')}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center space-x-1 cursor-pointer"
                        title="Update locked IP to your current Wi-Fi"
                      >
                        <Wifi className="w-3.5 h-3.5" />
                        <span>Sync Wi-Fi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleTest(t.id, 'END')}
                        className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center space-x-1 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <span>End Test</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleTest(t.id, 'REOPEN')}
                      className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold inline-flex items-center space-x-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Reopen Live</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* LIVE RESULTS TABLE MODAL / DRAWER          */}
      {/* ========================================== */}
      {selectedTestResults && (
        <div className="bg-white rounded-3xl border-2 border-indigo-200 p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h4 className="text-base font-black text-slate-900">
                Live Results — {selectedTestResults.test.title}
              </h4>
              <p className="text-xs text-slate-500">
                PIN: <strong className="font-mono">{selectedTestResults.test.pinCode}</strong> • {selectedTestResults.submissions.length} Submissions
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => handleViewResults(selectedTestResults.test.id)}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Refresh
              </button>
              <button
                type="button"
                onClick={() => setSelectedTestResults(null)}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          {selectedTestResults.submissions.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No students have submitted this test yet. Share PIN <strong>{selectedTestResults.test.pinCode}</strong> with your class!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <th className="py-2 pr-3">Rank</th>
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2 pr-3">Roll / Sec</th>
                    <th className="py-2 pr-3">Score</th>
                    <th className="py-2 pr-3">Accuracy</th>
                    <th className="py-2">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedTestResults.submissions.map((s, idx) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-black text-indigo-600">#{idx + 1}</td>
                      <td className="py-2.5 pr-3 font-bold text-slate-900">{s.studentName}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{s.rollNumber || '-'}</td>
                      <td className="py-2.5 pr-3 font-black text-slate-900">{s.score} / {s.maxScore}</td>
                      <td className="py-2.5 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.accuracy >= 75
                            ? 'bg-emerald-100 text-emerald-800'
                            : s.accuracy >= 45
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {s.accuracy}%
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-400 font-mono text-[10px]">
                        {new Date(s.submittedAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
