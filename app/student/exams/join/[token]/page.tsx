"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Lock,
  RotateCw,
  Sparkles,
  User,
  Users
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { PublicExamDetails } from "@/lib/api-types";

export default function StudentDirectJoinExamPage({
  params
}: {
  params: Promise<{ token: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const token = resolvedParams.token;

  const [exam, setExam] = useState<PublicExamDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [studentName, setStudentName] = useState("");
  const [studentRoll, setStudentRoll] = useState("");
  const [studentSection, setStudentSection] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [entryKeyInput, setEntryKeyInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    clientApi
      .studentGetPublicExam(token)
      .then((data) => {
        setExam(data);
        if (data.section) setStudentSection(data.section);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Could not find this examination. The link may have expired or is invalid.");
        setLoading(false);
      });
  }, [token]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exam || !studentName.trim() || !studentRoll.trim()) {
      alert("Please enter your full name and student roll number.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await clientApi.studentJoinExam(token, {
        entryKey: entryKeyInput.trim() || undefined,
        studentName: studentName.trim(),
        studentRoll: studentRoll.trim(),
        section: studentSection.trim(),
        email: studentEmail.trim()
      });

      if (res?.tokens?.accessToken) {
        document.cookie = `examcraft_access=${res.tokens.accessToken}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        if (res.user) {
          document.cookie = `examcraft_user=${encodeURIComponent(JSON.stringify(res.user))}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        }
        localStorage.setItem("examcraft_access_token", res.tokens.accessToken);
      }

      // Seamlessly redirect to the exam CBT take runner
      router.push(`/student/exams/${exam.id}/take`);
    } catch (err: any) {
      setError(err.message || "Failed to enter examination room. Please verify your entry key.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-1">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Examination Room
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Please submit your student credentials to begin your scheduled assessment.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center shadow-xl space-y-4">
            <RotateCw className="h-8 w-8 animate-spin text-emerald-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              Loading examination details...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && !exam && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-xl space-y-4">
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-rose-500/10 text-rose-500 mb-1">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Examination Not Found</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {error}
            </p>
            <Link
              href="/student/exams/join"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold transition hover:opacity-90"
            >
              Enter Code Manually
            </Link>
          </div>
        )}

        {/* Exam Preview & Form */}
        {!loading && exam && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-6">
            {/* Exam Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-200/60 dark:border-emerald-800/40 space-y-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-600 text-white">
                  {exam.subjectName}
                </span>
                <h2 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  {exam.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {exam.className} {exam.section ? `• Section ${exam.section}` : ""} • {exam.academicSession}
                </p>
              </div>

              {/* Badges Grid */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-200/40 dark:border-emerald-800/30 text-center">
                <div className="p-2 rounded-xl bg-white/60 dark:bg-slate-900/60">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Duration</span>
                  <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3 text-emerald-600" />
                    {exam.durationMinutes} min
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-white/60 dark:bg-slate-900/60">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Marks</span>
                  <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1 mt-0.5">
                    <BookOpen className="h-3 w-3 text-blue-600" />
                    {exam.totalMarks} pts
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-white/60 dark:bg-slate-900/60">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Pass Marks</span>
                  <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1 mt-0.5">
                    <CheckCircle2 className="h-3 w-3 text-amber-600" />
                    {exam.passMarks} pts
                  </span>
                </div>
              </div>
            </div>

            {/* Student Info Form */}
            <form onSubmit={handleJoin} className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-600" />
                Participant Information
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tanvir Ahmed"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Student Roll Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 104"
                    value={studentRoll}
                    onChange={(e) => setStudentRoll(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Section
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. A"
                    value={studentSection}
                    onChange={(e) => setStudentSection(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Email Address / Student ID <span className="text-slate-400 text-[10px]">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="e.g. student@school.edu"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {exam.requiresEntryKey && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1 flex items-center justify-between">
                    <span>Entry Passcode / Access Key <span className="text-rose-500">*</span></span>
                    <span className="text-[10px] text-slate-400">Required by teacher</span>
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="e.g. EXAM-8291"
                      value={entryKeyInput}
                      onChange={(e) => setEntryKeyInput(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-emerald-600/20 transition mt-2"
              >
                {submitting ? (
                  <>
                    <RotateCw className="h-4 w-4 animate-spin" />
                    Entering Examination Room...
                  </>
                ) : (
                  <>
                    Start Examination Now
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        <p className="text-center text-xs text-slate-400">
          ExamCraft Intelligent Examination Platform • Safe & Monitored
        </p>
      </div>
    </div>
  );
}
