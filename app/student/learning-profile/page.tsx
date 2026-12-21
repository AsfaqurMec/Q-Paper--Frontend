"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  HelpCircle,
  Info,
  ShieldAlert,
  Sparkles,
  Target
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { StudentLearningProfileData } from "@/lib/api-types";

export default function StudentLearningProfilePage() {
  const [data, setData] = useState<StudentLearningProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<string>("all");

  useEffect(() => {
    clientApi
      .studentLearningProfile()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const subjects = data?.subjects || [];
  const hasData = data?.hasSufficientData && subjects.length > 0;

  return (
    <div className="space-y-6">
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-2">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" /> Bayesian Knowledge Tracing (BKT)
          </div>
          <h1 className="text-2xl font-black tracking-tight">Personal Learning Intelligence</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Q-Paper models your conceptual knowledge using empirical assessment evidence. Status is only awarded when sufficient distinct observations exist.
          </p>
        </div>

        <Link
          href="/student/practice"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm self-start md:self-auto"
        >
          <Target className="h-4 w-4" /> Practice Weak Skills
        </Link>
      </div>

      {!hasData ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <Compass className="h-12 w-12 text-emerald-600 mx-auto" />
          <h2 className="text-lg font-bold">Not enough assessment data yet</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            As you take examinations and complete diagnostic practice sessions, our intelligence engine calculates your skill readiness with statistical confidence.
          </p>
          <Link
            href="/student/practice"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
          >
            Start First Diagnostic Test <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {data?.empiricalMetrics && data.empiricalMetrics.sampleSize > 0 && (
            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <span className="font-bold text-indigo-900 dark:text-indigo-200 block">
                  Live Empirical EDM / IRT Calibration
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Evaluated across {data.empiricalMetrics.sampleSize} logged student responses &amp; {data.empiricalMetrics.calibratedQuestionsCount} IRT-calibrated items.
                </span>
              </div>
              {data.empiricalMetrics.accuracy !== null && (
                <div className="flex items-center gap-4 font-mono text-[11px]">
                  <span>Prediction Acc: <strong>{Math.round(data.empiricalMetrics.accuracy * 100)}%</strong></span>
                  <span>Brier Score: <strong>{data.empiricalMetrics.brierScore}</strong></span>
                  <span>Log-Loss: <strong>{data.empiricalMetrics.logLoss}</strong></span>
                </div>
              )}
            </div>
          )}

          {/* ─── SUBJECT CARDS & SKILL DETAILS ─── */}
          {subjects.map((sub) => (
            <div
              key={sub.subjectId}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-mono">
                    Subject Intelligence
                  </span>
                  <h2 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight capitalize">
                    {sub.subjectId.replace(/-/g, " ")}
                  </h2>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-lg">
                    {sub.masteredCount} Mastered
                  </span>
                  <span className="px-2.5 py-1 bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 rounded-lg">
                    {sub.developingCount} Developing
                  </span>
                  <span className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 rounded-lg">
                    {sub.needsPracticeCount} Needs Practice
                  </span>
                </div>
              </div>

              {/* Skills Table / List */}
              <div className="space-y-3">
                {sub.skills.map((skill) => {
                  let badge = (
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
                      Not enough assessment data yet
                    </span>
                  );

                  if (skill.status === "strong_evidence") {
                    badge = (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Strong Evidence
                      </span>
                    );
                  } else if (skill.status === "developing") {
                    badge = (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                        Developing
                      </span>
                    );
                  } else if (skill.status === "needs_practice") {
                    badge = (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300">
                        Needs Further Practice
                      </span>
                    );
                  }

                  return (
                    <div
                      key={skill.id}
                      className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/20 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          {skill.skillOrTopic}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-mono">
                          <span>Evidence: {skill.totalAttempts} Distinct Responses</span>
                          <span>•</span>
                          <span>Confidence: {Math.round(skill.confidence * 100)}%</span>
                          <span>•</span>
                          <span>Last Evaluated: {new Date(skill.lastAssessedAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {badge}
                        <Link
                          href={`/student/practice?type=weak_topic&subjectId=${sub.subjectId}&chapterId=${skill.chapterId}`}
                          className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-emerald-500 hover:text-emerald-600 transition"
                        >
                          Practice
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
