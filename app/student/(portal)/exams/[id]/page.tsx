"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  Play,
  RotateCw,
  ShieldAlert,
  Trophy
} from "lucide-react";
import { clientApi } from "@/lib/client-api";

export default function ExamDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const examId = params.id as string;

  const [exam, setExam] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    clientApi
      .studentExamDetails(examId)
      .then((data) => {
        setExam(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load examination details");
        setLoading(false);
      });
  }, [examId]);

  const handleStartExam = async () => {
    if (!acknowledged) return;
    setStarting(true);
    try {
      await clientApi.studentStartExam(examId);
      router.push(`/student/exams/${examId}/take`);
    } catch (err: any) {
      setError(err.message || "Could not launch examination.");
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <AlertTriangle className="h-10 w-10 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold">Unable to Start Examination</h2>
        <p className="text-xs text-slate-500 mt-1 mb-4">{error}</p>
        <Link
          href="/student/exams"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Examinations
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/student/exams"
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Examinations
      </Link>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
        {/* Title */}
        <div>
          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            {exam.subjectName}
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight mt-2">
            {exam.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {exam.className} {exam.section ? `• Section ${exam.section}` : ""}
          </p>
        </div>

        {/* Exam Metrics Card */}
        <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-center font-mono">
          <div>
            <span className="text-[11px] text-slate-400 block uppercase font-sans">Duration</span>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5 block flex items-center justify-center gap-1">
              <Clock className="h-3.5 w-3.5 text-emerald-600" /> {exam.durationMinutes}m
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 block uppercase font-sans">Total Marks</span>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5 block flex items-center justify-center gap-1">
              <Trophy className="h-3.5 w-3.5 text-amber-500" /> {exam.totalMarks}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 block uppercase font-sans">Pass Marks</span>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
              {exam.passMarks}
            </span>
          </div>
        </div>

        {/* Instructions */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-emerald-600" /> Examination Rules & Instructions
          </h3>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed list-disc list-inside">
            {exam.rules?.map((rule: string, i: number) => (
              <li key={i}>{rule}</li>
            ))}
          </ul>
        </div>

        {/* Integrity Confirmation Checkbox */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs text-slate-600 dark:text-slate-400 leading-snug">
              I understand that the examination timer will start immediately upon clicking &quot;Begin Examination&quot;.
              I agree to abide by academic integrity policies and maintain continuous internet connectivity.
            </span>
          </label>
        </div>

        {/* Start Button */}
        <div>
          <button
            onClick={handleStartExam}
            disabled={!acknowledged || starting || !exam.canStart}
            className={`w-full py-3 px-6 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-sm ${
              acknowledged && !starting && exam.canStart
                ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            }`}
          >
            {starting ? (
              <>
                <RotateCw className="h-4 w-4 animate-spin" /> Preparing Exam Room...
              </>
            ) : exam.attemptStatus === "in_progress" ? (
              <>
                <RotateCw className="h-4 w-4" /> Resume In-Progress Attempt
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" /> Begin Examination
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
