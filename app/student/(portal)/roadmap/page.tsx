"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  HelpCircle,
  Layers,
  Lightbulb,
  Milestone,
  RotateCw,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
  Zap
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { RevisionRoadmapData } from "@/lib/api-types";

export default function StudentRevisionRoadmapPage() {
  const [roadmap, setRoadmap] = useState<RevisionRoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(1);

  const fetchRoadmap = () => {
    setLoading(true);
    setError(null);
    clientApi
      .studentRoadmap()
      .then((data) => {
        setRoadmap(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load revision roadmap");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  return (
    <div className="space-y-6">
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-semibold mb-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" /> Automated Revision Engineering
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Targeted Revision Roadmap
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Stop guessing where to study. This engine plots topics by <strong>Board Exam Weightage vs Current Mastery</strong> to isolate critical vulnerabilities and builds a day-by-day 15-minute recovery sprint.
          </p>
        </div>

        <button
          onClick={fetchRoadmap}
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition self-start md:self-auto"
        >
          <RotateCw className="h-3.5 w-3.5" /> Re-calibrate Roadmap
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="h-9 w-9 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error || !roadmap ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-2" />
          <p className="text-sm font-semibold">{error || "Failed to load roadmap"}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* ─── PRIORITY-TO-EFFORT 2X2 MATRIX ─── */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Layers className="h-4 w-4 text-amber-500" /> Priority-to-Effort Matrix
              </h2>
              <span className="text-xs text-slate-400">Board Exam Yield vs Student Mastery</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Quadrant 1: Critical Vulnerabilities */}
              <div className="p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider text-rose-700 dark:text-rose-300">
                    Quadrant 1 • Critical Leaks
                  </span>
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                </div>
                <h3 className="text-sm font-extrabold text-rose-950 dark:text-rose-100">
                  High Yield + Low Mastery
                </h3>
                <p className="text-xs text-rose-800/80 dark:text-rose-300/80 leading-relaxed">
                  High occurrence in board exams. Deficits here cause immediate grade drops.
                </p>
                <div className="space-y-1.5 pt-1">
                  {roadmap.priorityMatrix.criticalVulnerabilities.slice(0, 3).map((t, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-rose-100 dark:border-rose-900/40 flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-2">
                        {t.topicName}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-rose-600 dark:text-rose-400">
                        {t.masteryPercent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quadrant 2: High-Yield Quick Wins */}
              <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Quadrant 2 • Quick Wins
                  </span>
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                </div>
                <h3 className="text-sm font-extrabold text-amber-950 dark:text-amber-100">
                  High Yield + Moderate Mastery
                </h3>
                <p className="text-xs text-amber-800/80 dark:text-amber-300/80 leading-relaxed">
                  Near the threshold. A quick 15-minute drill easily pushes these into A+ territory.
                </p>
                <div className="space-y-1.5 pt-1">
                  {roadmap.priorityMatrix.quickWins.slice(0, 3).map((t, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-amber-100 dark:border-amber-900/40 flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-2">
                        {t.topicName}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                        {t.masteryPercent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quadrant 3: Prerequisite Bottlenecks */}
              <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    Quadrant 3 • Root Bottlenecks
                  </span>
                  <Milestone className="h-3.5 w-3.5 text-indigo-500" />
                </div>
                <h3 className="text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
                  Prerequisite Blockers
                </h3>
                <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80 leading-relaxed">
                  Unmastered foundational skills preventing downstream chapter mastery.
                </p>
                <div className="space-y-1.5 pt-1">
                  {roadmap.priorityMatrix.criticalVulnerabilities.slice(3, 6).map((t, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-2">
                        {t.topicName}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                        {t.boardWeightage}/10 W
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quadrant 4: Exam-Ready Strengths */}
              <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Quadrant 4 • Exam Ready
                  </span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                </div>
                <h3 className="text-sm font-extrabold text-emerald-950 dark:text-emerald-100">
                  Mastered (≥80%)
                </h3>
                <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 leading-relaxed">
                  Consistently strong performance. Maintain with periodic spaced retention drills.
                </p>
                <div className="space-y-1.5 pt-1">
                  {roadmap.priorityMatrix.examReadyStrengths.length > 0 ? (
                    roadmap.priorityMatrix.examReadyStrengths.slice(0, 3).map((t, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-2">
                          {t.topicName}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          {t.masteryPercent}%
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">No mastered topics recorded yet.</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ─── 7-DAY ACTIONABLE REVISION SPRINT ─── */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-amber-500" /> 7-Day Personalized Recovery Sprint
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  15 minutes a day allocated strictly to your highest-leverage gap areas.
                </p>
              </div>
            </div>

            {/* Day Selector Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {roadmap.sevenDayPlan.map((p) => {
                const isSelected = selectedDay === p.dayNumber;
                return (
                  <button
                    key={p.dayNumber}
                    onClick={() => setSelectedDay(p.dayNumber)}
                    className={`p-3 rounded-xl border text-left transition ${
                      isSelected
                        ? "border-amber-500 bg-amber-50/60 dark:bg-amber-950/30 ring-2 ring-amber-500"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-[10px] font-mono text-slate-400 font-bold uppercase">
                      Day {p.dayNumber}
                    </div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1 mt-0.5">
                      {p.title.replace(/^Plug Critical Leak:\s*/, "")}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 mt-2 font-mono">
                      <Clock className="h-3 w-3" /> {p.estimatedMinutes}m
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Day Plan Card */}
            {(() => {
              const currentDayPlan =
                roadmap.sevenDayPlan.find((p) => p.dayNumber === selectedDay) ||
                roadmap.sevenDayPlan[0];
              if (!currentDayPlan) return null;

              return (
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {currentDayPlan.dayLabel}
                      </span>
                      <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mt-0.5">
                        {currentDayPlan.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono font-semibold">
                        <Clock className="h-3.5 w-3.5 text-slate-500" /> {currentDayPlan.estimatedMinutes} minutes
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentDayPlan.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="text-xs text-slate-500">
                      Curated questions: <strong>{currentDayPlan.recommendedQuestionIds.length} MCQs</strong> prepared from question bank.
                    </div>

                    <Link
                      href={
                        currentDayPlan.focusType === "mistake_vault"
                          ? "/student/mistake-vault"
                          : `/student/practice?subject=${currentDayPlan.subjectId}&topic=${encodeURIComponent(
                              currentDayPlan.targetTopicName || ""
                            )}`
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                    >
                      <Target className="h-4 w-4" /> Start Today&apos;s Sprint <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })()}
          </section>
        </div>
      )}
    </div>
  );
}
