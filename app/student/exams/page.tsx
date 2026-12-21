"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Play,
  RotateCw,
  Search,
  Sparkles,
  Trophy
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { StudentExamCard } from "@/lib/api-types";

export default function StudentExamsPage() {
  const [exams, setExams] = useState<StudentExamCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "available" | "in_progress" | "submitted" | "results_ready">("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    clientApi
      .studentExams()
      .then((data) => {
        setExams(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredExams = exams.filter((ex) => {
    if (filter === "available" && ex.state !== "available") return false;
    if (filter === "in_progress" && ex.state !== "in_progress") return false;
    if (filter === "submitted" && ex.state !== "submitted") return false;
    if (filter === "results_ready" && ex.state !== "results_ready") return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        ex.title.toLowerCase().includes(q) ||
        ex.subjectName.toLowerCase().includes(q) ||
        ex.className.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Examinations</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Teacher-assigned examinations and assessments for your enrolled classes.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search exam or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { key: "all", label: "All Examinations" },
          { key: "available", label: "Available Now" },
          { key: "in_progress", label: "In Progress" },
          { key: "submitted", label: "Submitted" },
          { key: "results_ready", label: "Results Ready" }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === tab.key
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Exam Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <div className="h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredExams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredExams.map((exam) => (
            <div
              key={exam.id}
              className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border flex flex-col justify-between transition shadow-sm ${
                exam.state === "available"
                  ? "border-emerald-500/80 ring-1 ring-emerald-500/20"
                  : exam.state === "in_progress"
                  ? "border-amber-500/80 ring-1 ring-amber-500/20"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {exam.subjectName}
                  </span>

                  {/* Status Badge */}
                  {exam.state === "available" && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Live Now
                    </span>
                  )}
                  {exam.state === "in_progress" && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-amber-500">
                      <RotateCw className="h-3 w-3 animate-spin" /> In Progress
                    </span>
                  )}
                  {exam.state === "submitted" && (
                    <span className="text-[11px] font-medium text-slate-500">Submitted</span>
                  )}
                  {exam.state === "results_ready" && (
                    <span className="text-[11px] font-bold text-teal-600 flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Results Out
                    </span>
                  )}
                  {exam.state === "upcoming" && (
                    <span className="text-[11px] font-medium text-slate-400">Upcoming</span>
                  )}
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 line-clamp-2 mt-1">
                  {exam.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {exam.className} {exam.section ? `• Sec ${exam.section}` : ""}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{exam.durationMinutes} Minutes</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Trophy className="h-3.5 w-3.5 text-slate-400" />
                    <span>{exam.totalMarks} Marks</span>
                  </div>
                </div>

                <div className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">
                  Window: {new Date(exam.scheduledStart).toLocaleDateString()} - {new Date(exam.scheduledEnd).toLocaleDateString()}
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                {exam.state === "in_progress" ? (
                  <Link
                    href={`/student/exams/${exam.id}/take`}
                    className="w-full text-center py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition flex items-center justify-center gap-2"
                  >
                    <RotateCw className="h-3.5 w-3.5 animate-spin" /> Resume Test
                  </Link>
                ) : exam.state === "available" ? (
                  <Link
                    href={`/student/exams/${exam.id}`}
                    className="w-full text-center py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" /> Start Examination
                  </Link>
                ) : exam.state === "results_ready" ? (
                  <Link
                    href={`/student/exams/${exam.id}/result`}
                    className="w-full text-center py-2 px-4 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 hover:bg-teal-100 border border-teal-200 dark:border-teal-800 font-bold text-xs transition flex items-center justify-center gap-2"
                  >
                    <Trophy className="h-3.5 w-3.5" /> View Results & Solutions
                  </Link>
                ) : exam.state === "submitted" ? (
                  <div className="text-center py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium text-xs">
                    Submitted • Awaiting Teacher Evaluation
                  </div>
                ) : (
                  <div className="text-center py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 font-medium text-xs">
                    Starts {new Date(exam.scheduledStart).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Calendar className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="font-bold text-base text-slate-700 dark:text-slate-300">No examinations found</h3>
          <p className="text-xs text-slate-400 mt-1">There are no examinations matching your current filter.</p>
        </div>
      )}
    </div>
  );
}
