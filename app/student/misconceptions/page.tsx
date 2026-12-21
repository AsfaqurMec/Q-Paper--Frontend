"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCw,
  ShieldAlert,
  Sparkles,
  Target
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { StudentMisconceptionItem } from "@/lib/api-types";

export default function StudentMisconceptionsPage() {
  const [misconceptions, setMisconceptions] = useState<StudentMisconceptionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientApi
      .studentMisconceptions()
      .then((data) => {
        setMisconceptions(data);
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

  return (
    <div className="space-y-6">
      {/* ─── HEADER ─── */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 text-xs font-semibold mb-2">
          <Sparkles className="h-3.5 w-3.5 text-purple-600" /> Misconception Analysis Engine
        </div>
        <h1 className="text-2xl font-black tracking-tight">Conceptual Hurdles & Traps</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
          Instead of just marking answers wrong, Q-Paper identifies why you made a recurring mistake and guides you toward conceptual clarity.
        </p>
      </div>

      {misconceptions.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
          <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">No recurring misconceptions detected</h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Great job! You haven&apos;t fallen into common distractor traps repeatedly. Keep practicing to maintain conceptual accuracy.
          </p>
          <div className="pt-2">
            <Link
              href="/student/practice"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-sm"
            >
              <Target className="h-4 w-4" /> Go to Practice Lab
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {misconceptions.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900/50 rounded-2xl p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    {item.code}
                  </span>
                  <span className="text-xs font-bold text-slate-500 capitalize">
                    {item.subjectId}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-400">
                    Observed in {item.occurrenceCount} distinct questions
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    {item.status === "confirmed_by_teacher" ? "Verified by Teacher" : "Possible Conceptual Difficulty"}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{item.name}</h3>
                {item.teacherNotes && (
                  <div className="mt-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-900 dark:text-amber-200">
                    <strong>Teacher note:</strong> {item.teacherNotes}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <span className="font-bold text-slate-900 dark:text-slate-100 block">Constructive Learning Guidance:</span>
                  <p>
                    Review this concept in your textbook and solve targeted questions to avoid this distractor trap in upcoming board examinations.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Link
                  href={`/student/practice?type=misconception_focused&subjectId=${item.subjectId}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  <Target className="h-3.5 w-3.5" /> Practice Remediation Drill
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
