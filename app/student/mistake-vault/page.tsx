"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  History,
  Layers,
  Lightbulb,
  Play,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Sparkles,
  Target,
  XCircle
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import { MathRenderer } from "@/components/math-renderer";
import type { MistakeVaultData, MistakeVaultItem } from "@/lib/api-types";

export default function StudentMistakeVaultPage() {
  const [data, setData] = useState<MistakeVaultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "due" | "unresolved" | "mastered">("all");

  // Review Modal State
  const [activeReviewItem, setActiveReviewItem] = useState<MistakeVaultItem | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [reviewConfidence, setReviewConfidence] = useState<"very_confident" | "somewhat_confident" | "guessing">("somewhat_confident");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewResult, setReviewResult] = useState<{
    isCorrect: boolean;
    nextIntervalDays: number;
    nextReviewDate: string;
    isMastered: boolean;
  } | null>(null);

  const fetchVault = () => {
    setLoading(true);
    setError(null);
    clientApi
      .studentMistakeVault()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load Mistake Vault");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchVault();
  }, []);

  const handleOpenReview = (item: MistakeVaultItem) => {
    setActiveReviewItem(item);
    setSelectedOption(null);
    setReviewConfidence("somewhat_confident");
    setReviewResult(null);
  };

  const handleSubmitReview = async () => {
    if (!activeReviewItem || selectedOption === null) return;
    setSubmittingReview(true);
    try {
      const res = await clientApi.studentReviewMistake(activeReviewItem.id, selectedOption, reviewConfidence);
      setReviewResult({
        isCorrect: res.isCorrect,
        nextIntervalDays: res.nextIntervalDays,
        nextReviewDate: res.nextReviewDate,
        isMastered: res.isMastered
      });
      setSubmittingReview(false);
      fetchVault(); // Refresh vault stats
    } catch (err: any) {
      alert(err.message || "Failed to submit review");
      setSubmittingReview(false);
    }
  };

  const filteredItems = (data?.items || []).filter((item) => {
    if (filter === "due") return item.isDue;
    if (filter === "unresolved") return item.status === "unresolved";
    if (filter === "mastered") return item.status === "mastered";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-2">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" /> FSRS Power-Law Spaced Repetition
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Smart Mistake Vault
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Every failed question is automatically captured here. Review them at adaptive FSRS memory-stability intervals targeting 90% recall before retention decays below threshold.
          </p>
        </div>

        {data && data.dueTodayCount > 0 && (
          <button
            onClick={() => {
              const firstDue = data.items.find((i) => i.isDue);
              if (firstDue) handleOpenReview(firstDue);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm self-start md:self-auto"
          >
            <RotateCcw className="h-4 w-4" /> Clear Due Cards ({data.dueTodayCount})
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="h-9 w-9 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error || !data ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-2" />
          <p className="text-sm font-semibold">{error || "Failed to load vault"}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* ─── SUMMARY STATS ─── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Total In Vault</span>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100">{data.totalCount}</div>
              <p className="text-[11px] text-slate-500">Captured questions</p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400">Due Today</span>
              <div className="text-2xl font-black text-amber-600 dark:text-amber-400">{data.dueTodayCount}</div>
              <p className="text-[11px] text-slate-500">Scheduled for spaced recall</p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Mastered</span>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{data.masteredCount}</div>
              <p className="text-[11px] text-slate-500">Consecutive spaced passes</p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Avg Retention</span>
              <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{data.averageRetention}%</div>
              <p className="text-[11px] text-slate-500">Ebbinghaus memory curve</p>
            </div>
          </div>

          {/* ─── FILTER TABS ─── */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                filter === "all"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              All ({data.totalCount})
            </button>
            <button
              onClick={() => setFilter("due")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                filter === "due"
                  ? "bg-white dark:bg-slate-900 text-amber-600 shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Due for Review ({data.dueTodayCount})
            </button>
            <button
              onClick={() => setFilter("unresolved")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                filter === "unresolved"
                  ? "bg-white dark:bg-slate-900 text-rose-600 shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Unresolved ({data.unresolvedCount})
            </button>
            <button
              onClick={() => setFilter("mastered")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                filter === "mastered"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Mastered ({data.masteredCount})
            </button>
          </div>

          {/* ─── CARDS LIST ─── */}
          {filteredItems.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">No items in this filter</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Keep taking exams and practice drills. Any questions you struggle on will automatically sync here for spaced repetition.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => {
                const categoryBadgeColors = {
                  conceptual_void: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
                  misconception_trap: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
                  calculation_slip: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
                  pacing_rush: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                };

                const categoryLabels = {
                  conceptual_void: "Conceptual Void",
                  misconception_trap: "Distractor Trap",
                  calculation_slip: "Calculation Slip",
                  pacing_rush: "Pacing Rush"
                };

                return (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 capitalize">
                          {item.subjectId} • {item.chapterName}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                            categoryBadgeColors[item.errorCategory] || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {categoryLabels[item.errorCategory] || item.errorCategory}
                        </span>
                        {item.isDue && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-amber-500 text-white animate-pulse">
                            Review Due
                          </span>
                        )}
                        {item.status === "mastered" && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            ✓ Mastered
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                        <span>Interval: {item.intervalDays}d</span>
                        <span>•</span>
                        <span>Next: {item.nextReviewDate}</span>
                      </div>
                    </div>

                    {/* Question Title */}
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        <MathRenderer text={item.questionTitle} />
                      </h3>
                      {item.questionSubtitle && (
                        <p className="text-xs text-slate-500">
                          <MathRenderer text={item.questionSubtitle} />
                        </p>
                      )}
                    </div>

                    {/* Cognitive Reason */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong>Diagnostic Root Cause:</strong> {item.cognitiveReason}
                      </div>
                    </div>

                    {/* Retention Decay Bar & Action */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                      <div className="space-y-1 sm:w-64">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-slate-400">Memory Retrievability:</span>
                          <span
                            className={`font-bold ${
                              item.isDecayWarning
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            {item.retentionPercent}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              item.isDecayWarning ? "bg-rose-500" : "bg-emerald-500"
                            }`}
                            style={{ width: `${item.retentionPercent}%` }}
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => handleOpenReview(item)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Practice Retrieval
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── INTERACTIVE RETRIEVAL MODAL ─── */}
      {activeReviewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Spaced Retrieval Practice
                </h3>
              </div>
              <button
                onClick={() => setActiveReviewItem(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            {/* Question Stem */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                {activeReviewItem.subjectName} • {activeReviewItem.chapterName}
              </span>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                <MathRenderer text={activeReviewItem.questionTitle} />
              </h2>
            </div>

            {/* Options */}
            <div className="space-y-2">
              {activeReviewItem.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectOption = idx === activeReviewItem.correctIndex;

                let optionClass =
                  "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900";
                if (isSelected) {
                  optionClass = "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20";
                }
                if (reviewResult) {
                  if (isCorrectOption) {
                    optionClass = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200";
                  } else if (isSelected && !reviewResult.isCorrect) {
                    optionClass = "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200";
                  }
                }

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      if (!reviewResult) setSelectedOption(idx);
                    }}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition flex items-center gap-3 ${optionClass}`}
                  >
                    <span className="h-6 w-6 rounded-full border border-current flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1 font-medium">
                      <MathRenderer text={opt} />
                    </span>
                  </div>
                );
              })}
            </div>

            {/* FSRS Confidence Calibration */}
            {!reviewResult && selectedOption !== null && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">
                  Recall Confidence (Tunes your next FSRS interval)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: "guessing", label: "Hard / Guess" },
                    { key: "somewhat_confident", label: "Good" },
                    { key: "very_confident", label: "Easy / Sure" }
                  ].map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => setReviewConfidence(c.key as any)}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition ${
                        reviewConfidence === c.key
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Result Feedback Banner */}
            {reviewResult && (
              <div
                className={`p-4 rounded-xl text-xs space-y-2 border ${
                  reviewResult.isCorrect
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200"
                    : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  {reviewResult.isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Retrieval Confirmed!
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-600" /> Still Needs Practice
                    </>
                  )}
                </div>
                <p>
                  {reviewResult.isCorrect
                    ? `Great job! Your memory interval expanded to ${reviewResult.nextIntervalDays} days. Next review scheduled for ${reviewResult.nextReviewDate}.`
                    : "Lapse recorded. Interval has reset to 1 day so you can practice this again tomorrow."}
                </p>
                {activeReviewItem.explanation && (
                  <div className="pt-2 text-xs border-t border-current/20">
                    <strong>Explanation:</strong> <MathRenderer text={activeReviewItem.explanation} />
                  </div>
                )}
              </div>
            )}

            {/* Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              {!reviewResult ? (
                <button
                  disabled={selectedOption === null || submittingReview}
                  onClick={handleSubmitReview}
                  className="px-5 py-2.5 bg-indigo-600 disabled:opacity-50 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  {submittingReview ? "Evaluating..." : "Confirm Answer"}
                </button>
              ) : (
                <button
                  onClick={() => setActiveReviewItem(null)}
                  className="px-5 py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl text-xs font-bold transition shadow-sm"
                >
                  Close & Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
