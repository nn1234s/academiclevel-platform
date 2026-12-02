import React, { useState, useEffect } from 'react';
import { ApiClient } from '../../core/api/apiClient';
import { useAuth } from '../../core/auth/AuthContext';
import { StorageRLSLayer } from '../../core/storage/StorageRLSLayer';
import {
  KeyRound,
  School,
  User,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  GraduationCap
} from 'lucide-react';

interface SchoolStudentRedeemPanelProps {
  onBack: () => void;
  onSuccessGoDashboard: () => void;
}

export const SchoolStudentRedeemPanel: React.FC<SchoolStudentRedeemPanelProps> = ({
  onBack,
  onSuccessGoDashboard
}) => {
  const { currentLearner, isAuthenticated, refreshCurrentLearner } = useAuth();
  const isLoggedInStudent = Boolean(isAuthenticated && currentLearner && currentLearner.role === 'STUDENT');

  const [code, setCode] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [fullName, setFullName] = useState(isLoggedInStudent ? (currentLearner?.fullName || '') : '');
  const [grade, setGrade] = useState<number>(isLoggedInStudent ? (currentLearner?.grade || 10) : 10);
  const [section, setSection] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{
    message: string;
    generatedEmail?: string | null;
    generatedPassword?: string | null;
  } | null>(null);

  // Pre-fill code from URL query (?code=AL-SCH-...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get('code');
      const urlSchool = params.get('school');
      if (urlCode) setCode(urlCode.trim().toUpperCase());
      if (urlSchool) setSchoolName(urlSchool.trim());
    } catch {}
  }, []);

  useEffect(() => {
    if (isLoggedInStudent && currentLearner?.fullName && !fullName) {
      setFullName(currentLearner.fullName);
    }
    if (isLoggedInStudent && currentLearner?.grade) {
      setGrade(currentLearner.grade);
    }
  }, [currentLearner, isLoggedInStudent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!code.trim()) {
      setErrorMsg('Please enter the School A-Code given by your teacher.');
      return;
    }
    if (!schoolName.trim()) {
      setErrorMsg('Please enter your School Name.');
      return;
    }
    if (!fullName.trim()) {
      setErrorMsg('Please enter your Full Name.');
      return;
    }
    if (!section.trim()) {
      setErrorMsg('Please enter your Section (e.g. A, B, C).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await ApiClient.redeemSchoolStudentPanel({
        code: code.trim().toUpperCase(),
        schoolName: schoolName.trim(),
        fullName: fullName.trim(),
        grade,
        section: section.trim().toUpperCase(),
        email: !isLoggedInStudent && email.trim() ? email.trim() : undefined,
        password: !isLoggedInStudent && password.trim() ? password.trim() : undefined,
        learnerId: isLoggedInStudent && currentLearner ? currentLearner.id : undefined
      });

      if (!res.success || !res.learner) {
        setErrorMsg(res.error || 'Could not redeem School A-Code. Please check your code.');
        return;
      }

      if (res.token && typeof window !== 'undefined') {
        try { localStorage.setItem('al_student_token', res.token); } catch {}
      }
      StorageRLSLayer.saveLearner(res.learner, res.learner.id);
      StorageRLSLayer.setSession({
        learnerId: res.learner.id,
        email: res.learner.email,
        role: res.learner.role
      });
      refreshCurrentLearner();

      setSuccessData({
        message: res.message || 'School A-Code Activated!',
        generatedEmail: res.generatedEmail,
        generatedPassword: res.generatedPassword
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Activation failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-10 sm:py-16">
        <div className="bg-white rounded-3xl border-2 border-emerald-300 p-6 sm:p-8 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">School Pass Activated! 🎉</h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {successData.message}
          </p>

          {(successData.generatedEmail || successData.generatedPassword) && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-left space-y-1.5 text-xs">
              <div className="font-black text-indigo-950 uppercase tracking-wider text-[10px]">
                Save Your Student Login Details
              </div>
              {successData.generatedEmail && (
                <div>
                  <span className="text-slate-500">Login ID: </span>
                  <strong className="font-mono text-indigo-900">{successData.generatedEmail}</strong>
                </div>
              )}
              {successData.generatedPassword && (
                <div>
                  <span className="text-slate-500">Password: </span>
                  <strong className="font-mono text-indigo-900">{successData.generatedPassword}</strong>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onSuccessGoDashboard}
            className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm inline-flex items-center justify-center space-x-2 shadow-lg cursor-pointer"
          >
            <span>Open My Student Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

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
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-blue-900 to-indigo-900 text-white p-6 sm:p-8 space-y-2.5">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/30 text-amber-300 text-xs font-bold">
            <KeyRound className="w-3.5 h-3.5" />
            <span>School Student Activation Panel</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Redeem Your Teacher&apos;s A-Code
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
            Enter the A-Code shared by your teacher along with your school details to unlock full CBSE access and +25 Bonus Coins.
          </p>
        </div>

        {/* Form (No Parent PIN) */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. A-Code */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
              School A-Code *
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-amber-600 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. AL-SCH-LTE-XXXX-1234"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-amber-50/60 border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono font-black text-sm uppercase text-slate-900"
              />
            </div>
          </div>

          {/* 2. School Name */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
              School Name *
            </label>
            <div className="relative">
              <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={schoolName}
                onChange={e => setSchoolName(e.target.value)}
                placeholder="e.g. Kendriya Vidyalaya No. 13"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm font-semibold text-slate-900"
              />
            </div>
          </div>

          {/* 3. Student Name */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
              Student Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm font-semibold text-slate-900"
              />
            </div>
          </div>

          {/* 4. Class & Section */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
                Class *
              </label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <select
                  value={grade}
                  onChange={e => setGrade(Number(e.target.value))}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm font-semibold text-slate-900"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(g => (
                    <option key={g} value={g}>Class {g}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
                Section *
              </label>
              <input
                type="text"
                maxLength={6}
                value={section}
                onChange={e => setSection(e.target.value.toUpperCase())}
                placeholder="e.g. A, B, C"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm font-bold uppercase text-slate-900"
              />
            </div>
          </div>

          {/* Optional Email/Password if not logged in as a student */}
          {!isLoggedInStudent && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
              <div className="text-[11px] font-bold text-slate-700">
                Optional Account Credentials <span className="text-slate-400 font-normal">(Leave blank to auto-generate a quick School Login ID)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email (optional)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 outline-none focus:border-indigo-500"
                />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Password (optional, min 6)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-sm inline-flex items-center justify-center space-x-2 shadow-lg transition-all cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isSubmitting ? 'Activating School Pass...' : 'Activate School Pass Now'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
