"use client";

import React, { useState } from "react";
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

export default function StudentJoinExamGenericPage() {
  const [codeOrKey, setCodeOrKey] = useState("");
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [exam, setExam] = useState<PublicExamDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [studentName, setStudentName] = useState("");
  const [studentRoll, setStudentRoll] = useState("");
  const [studentSection, setStudentSection] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [entryKeyInput, setEntryKeyInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeOrKey.trim()) return;
    setError(null);
    setLoadingPreview(true);
    setExam(null);

    // Extract code from full URL if student pasted a complete link
    let lookupTarget = codeOrKey.trim();
    if (lookupTarget.includes("/join/")) {
      const parts = lookupTarget.split("/join/");
      lookupTarget = parts[parts.length - 1].split("?")[0].split("/")[0];
    }

    try {
      const data = await clientApi.studentGetPublicExam(lookupTarget);
      setExam(data);
      if (data.section) setStudentSection(data.section);
    } catch (err: any) {
      setError(err.message || "Examination not found with this code or key.");
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exam || !studentName.trim() || !studentRoll.trim()) {
      alert("Please enter your name and roll number.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const keyToUse = entryKeyInput.trim() || codeOrKey.trim();
      const res = await clientApi.studentJoinExam(exam.id, {
        entryKey: keyToUse,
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

      // Full navigation ensures StudentLayout sees the fresh join session cookies
      window.location.assign(`/student/exams/${exam.id}/take`);
    } catch (err: any) {
      setError(err.message || "Failed to enter examination. Check entry key.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            ExamCraft Assessment Portal
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enter your examination share link or access key provided by your teacher.
          </p>
        </div>

        {/* Step 1: Code / Key Input (if exam not loaded) */}
        {!exam && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-5">
            <form onSubmit={handleLookup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Examination Access Key or Share Link
                </label>
                <div className="relative">
                  <KeyRound className="h-5 w-5 absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. EXAM-8291 or paste share link"
                    value={codeOrKey}
                    onChange={(e) => setCodeOrKey(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loadingPreview || !codeOrKey.trim()}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 transition"
              >
                {loadingPreview ? (
                  <>
                    <RotateCw className="h-4 w-4 animate-spin" />
                    Finding Examination...
                  </>
                ) : (
                  <>
                    Find Examination
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Exam Preview & Student Info Form */}
        {exam && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-6">
            {/* Exam Summary Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-200/60 dark:border-emerald-800/40 space-y-3">
              <div className="flex items-start justify-between gap-3">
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
                <button
                  type="button"
                  onClick={() => setExam(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
                >
                  Change
                </button>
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

            {/* Student Info Entry Form */}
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
                    <span className="text-[10px] text-slate-400">Ask your teacher if not provided</span>
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      required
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
                    Start Examination
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Footer info */}
        <p className="text-center text-xs text-slate-400">
          ExamCraft Intelligent Examination Platform • Safe & Monitored
        </p>
      </div>
    </div>
  );
}
