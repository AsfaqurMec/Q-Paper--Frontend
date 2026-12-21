"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileQuestion,
  HelpCircle,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
  Trophy,
  X,
  XCircle
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import { MathRenderer } from "@/components/math-renderer";
import type { QuestionDetailAndSimilarData } from "@/lib/api-types";

interface QuestionDetailsModalProps {
  questionId: string | null;
  onClose: () => void;
  studentAnswer?: {
    selectedOptionIndex?: number;
    selectedOptionId?: string;
    isCorrect?: boolean;
    confidence?: "very_confident" | "somewhat_confident" | "guessing";
  };
}

export function QuestionDetailsModal({
  questionId,
  onClose,
  studentAnswer
}: QuestionDetailsModalProps) {
  const [data, setData] = useState<QuestionDetailAndSimilarData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State for interactive practice on similar questions:
  // similarQId -> { selectedOptIndex: number, checked: boolean }
  const [similarPractice, setSimilarPractice] = useState<
    Record<string, { selectedOptIndex?: number; checked?: boolean }>
  >({});

  useEffect(() => {
    if (!questionId) {
      setData(null);
      setSimilarPractice({});
      return;
    }

    setLoading(true);
    setError(null);
    clientApi
      .studentGetQuestionDetailsAndSimilar(questionId)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load question remediation details.");
        setLoading(false);
      });
  }, [questionId]);

  if (!questionId) return null;

  const banglaLetters = ["ক", "খ", "গ", "ঘ", "ঙ"];

  const handleSelectSimilarOpt = (similarId: string, optIdx: number) => {
    setSimilarPractice((prev) => ({
      ...prev,
      [similarId]: {
        selectedOptIndex: optIdx,
        checked: false
      }
    }));
  };

  const handleCheckSimilarAnswer = (similarId: string) => {
    setSimilarPractice((prev) => ({
      ...prev,
      [similarId]: {
        ...prev[similarId],
        checked: true
      }
    }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Question Details & Deep Remediation
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Detailed step-by-step model solution, misconception analysis, and practice drills.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {loading && (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="h-8 w-8 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-500">Retrieving question details & matching similar practice items...</p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!loading && data && (
            <>
              {/* Question Context & Badges */}
              <div className="flex flex-wrap items-center gap-2">
                {data.question.chapter && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {data.question.chapter}
                  </span>
                )}
                {data.question.subject && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {data.question.subject}
                  </span>
                )}
                {studentAnswer && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                      studentAnswer.isCorrect
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                    }`}
                  >
                    {studentAnswer.isCorrect ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                    {studentAnswer.isCorrect ? "Correctly Answered" : "Mistake Identified (ভুল উত্তর)"}
                  </span>
                )}
                {studentAnswer && !studentAnswer.isCorrect && studentAnswer.confidence === "very_confident" && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Blind Spot Misconception
                  </span>
                )}
              </div>

              {/* 1. Question Title / Stem */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Question Stem</h3>
                <div className="text-sm md:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <MathRenderer text={data.question.title} />
                </div>
              </div>

              {/* Diagram if available */}
              {data.question.imageUrl && (
                <div className="text-center">
                  <img
                    src={data.question.imageUrl}
                    alt="Diagram"
                    className="max-h-48 rounded-xl border border-slate-200 dark:border-slate-800 mx-auto object-contain"
                  />
                </div>
              )}

              {/* 2. Options Breakdown */}
              {data.question.options && data.question.options.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Options & Analysis</h3>
                  <div className="space-y-2">
                    {data.question.options.map((optText, idx) => {
                      const isCorrect = idx === data.question.correctIndex;
                      const isStudent = studentAnswer?.selectedOptionIndex === idx;

                      let borderClass = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900";
                      if (isCorrect) {
                        borderClass = "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500/20";
                      } else if (isStudent && !isCorrect) {
                        borderClass = "border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200";
                      }

                      return (
                        <div key={idx} className={`p-3 rounded-xl border-2 flex items-center gap-3 text-xs md:text-sm ${borderClass}`}>
                          <span className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 font-bold font-mono text-xs flex items-center justify-center shrink-0">
                            {banglaLetters[idx] || String.fromCharCode(65 + idx)}
                          </span>
                          <div className="flex-1">
                            <MathRenderer text={optText} />
                          </div>
                          {isCorrect && (
                            <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Correct Answer (সঠিক উত্তর)
                            </span>
                          )}
                          {isStudent && !isCorrect && (
                            <span className="text-[11px] font-bold text-rose-500 flex items-center gap-1">
                              <XCircle className="h-3.5 w-3.5" /> Your Choice (আপনার উত্তর)
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Detailed Model Solution & Explanation */}
              <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-amber-500" /> Step-by-Step Model Solution & Pedagogical Explanation
                </h4>
                <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                  <MathRenderer text={data.question.explanation || "No explanation provided for this question."} />
                </div>
              </div>

              {/* 4. Interactive Similar Questions for Immediate Practice */}
              {data.similarQuestions && data.similarQuestions.length > 0 && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-emerald-600" /> Practice Similar Questions (অনুরূপ প্রশ্ন অনুশীলন)
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Reinforce your understanding right now by practicing similar questions from the same chapter.
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-lg">
                      {data.similarQuestions.length} Similar Questions
                    </span>
                  </div>

                  <div className="space-y-4">
                    {data.similarQuestions.map((sim, sIdx) => {
                      const simState = similarPractice[sim.id] || {};
                      const hasChosen = simState.selectedOptIndex !== undefined;
                      const isChecked = simState.checked ?? false;
                      const isSimCorrect = isChecked && simState.selectedOptIndex === sim.correctIndex;

                      return (
                        <div
                          key={sim.id}
                          className="bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                              Practice #{sIdx + 1}
                            </span>
                            {isChecked && (
                              <span
                                className={`text-[11px] font-bold flex items-center gap-1 px-2 py-0.5 rounded ${
                                  isSimCorrect
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                                }`}
                              >
                                {isSimCorrect ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Concept Mastered! (সঠিক)
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="h-3.5 w-3.5" /> Keep Trying! (ভুল উত্তর)
                                  </>
                                )}
                              </span>
                            )}
                          </div>

                          <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                            <MathRenderer text={sim.title} />
                          </div>

                          {/* Options */}
                          <div className="space-y-1.5">
                            {sim.options.map((optText, oIdx) => {
                              const isSimOptSelected = simState.selectedOptIndex === oIdx;
                              const isSimCorrectOpt = oIdx === sim.correctIndex;

                              let simStyle =
                                "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-slate-300";
                              if (isChecked) {
                                if (isSimCorrectOpt) {
                                  simStyle = "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 font-semibold text-emerald-900 dark:text-emerald-200";
                                } else if (isSimOptSelected && !isSimCorrectOpt) {
                                  simStyle = "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200";
                                }
                              } else if (isSimOptSelected) {
                                simStyle = "border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/30";
                              }

                              return (
                                <div
                                  key={oIdx}
                                  onClick={() => !isChecked && handleSelectSimilarOpt(sim.id, oIdx)}
                                  className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 cursor-pointer transition ${simStyle}`}
                                >
                                  <span className="h-5 w-5 rounded-full bg-slate-100 dark:bg-slate-800 font-bold font-mono text-[10px] flex items-center justify-center shrink-0">
                                    {banglaLetters[oIdx] || String.fromCharCode(65 + oIdx)}
                                  </span>
                                  <div className="flex-1">
                                    <MathRenderer text={optText} />
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Check Button & Explanation */}
                          <div className="pt-1 flex items-center justify-between">
                            {!isChecked ? (
                              <button
                                onClick={() => handleCheckSimilarAnswer(sim.id)}
                                disabled={!hasChosen}
                                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 transition flex items-center gap-1.5"
                              >
                                Check Answer (উত্তর যাচাই করুন)
                              </button>
                            ) : (
                              <div className="text-xs text-slate-600 dark:text-slate-300 w-full pt-1 space-y-1">
                                <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" /> Explanation:
                                </div>
                                <div className="text-[11px] leading-relaxed bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                                  <MathRenderer text={sim.explanation || "No explanation recorded for this question."} />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition"
          >
            Close (সম্পন্ন)
          </button>
        </div>
      </div>
    </div>
  );
}
