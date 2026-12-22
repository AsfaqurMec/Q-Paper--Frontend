"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Filter,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Trophy,
  XCircle
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import { MathRenderer } from "@/components/math-renderer";
import { QuestionDetailsModal } from "@/components/question-details-modal";
import { SocraticTutorPanel } from "@/components/student/socratic-tutor-panel";
import type { ExamResultData, ExamAutopsyData } from "@/lib/api-types";

export default function ExamResultPage() {
  const params = useParams();
  const examId = params.id as string;

  const [result, setResult] = useState<ExamResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter tabs: "all" | "mistakes" | "correct" | "autopsy"
  const [filterTab, setFilterTab] = useState<"all" | "mistakes" | "correct" | "autopsy">("all");
  const [autopsyData, setAutopsyData] = useState<ExamAutopsyData | null>(null);
  const [loadingAutopsy, setLoadingAutopsy] = useState(false);
  const [revealedTier, setRevealedTier] = useState<Record<string, number>>({});

  // Question details and similar practice modal
  const [selectedDetailQId, setSelectedDetailQId] = useState<string | null>(null);
  const [selectedDetailStudentAnswer, setSelectedDetailStudentAnswer] = useState<any>(null);

  // Issue reporting modal
  const [reportQuestionId, setReportQuestionId] = useState<string | null>(null);
  const [issueReason, setIssueReason] = useState<string>("incorrect_answer_key");
  const [issueExplanation, setIssueExplanation] = useState<string>("");
  const [reporting, setReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  useEffect(() => {
    clientApi
      .studentExamResult(examId)
      .then((data) => {
        setResult(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load examination results.");
        setLoading(false);
      });
  }, [examId]);

  const loadAutopsy = () => {
    setLoadingAutopsy(true);
    clientApi
      .studentExamAutopsy(examId)
      .then((data) => {
        setAutopsyData(data);
        setLoadingAutopsy(false);
      })
      .catch((err) => {
        console.error("Autopsy load error:", err);
        setLoadingAutopsy(false);
      });
  };

  const handleReportIssue = async () => {
    if (!reportQuestionId || !issueExplanation.trim()) return;
    setReporting(true);
    try {
      await clientApi.studentReportIssue({
        questionId: reportQuestionId,
        assignmentId: examId,
        reason: issueReason,
        explanation: issueExplanation
      });
      setReporting(false);
      setReportSuccess(true);
      setTimeout(() => {
        setReportSuccess(false);
        setReportQuestionId(null);
        setIssueExplanation("");
      }, 2000);
    } catch (err: any) {
      alert(err.message || "Failed to submit challenge.");
      setReporting(false);
    }
  };

  const handleOpenRemediation = (q: any) => {
    setSelectedDetailQId(q.questionId);
    setSelectedDetailStudentAnswer({
      selectedOptionIndex: q.selectedOptionIndex,
      selectedOptionId: q.selectedOptionId,
      isCorrect: q.isCorrect,
      confidence: q.confidence
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold">Unable to View Results</h2>
        <p className="text-xs text-slate-500 mt-1 mb-4">{error}</p>
        <Link
          href="/student/exams"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-semibold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Examinations
        </Link>
      </div>
    );
  }

  if (!result.published) {
    return (
      <div className="max-w-md mx-auto p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
        <Clock className="h-12 w-12 text-amber-500 mx-auto animate-pulse" />
        <h2 className="text-lg font-black tracking-tight">Results Pending Release</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {result.message || "Your examination has been recorded and submitted. Results and answer keys will be released by your teacher after grading."}
        </p>
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-sm"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const isPassed = result.isPassed ?? false;
  const banglaLetters = ["ক", "খ", "গ", "ঘ", "ঙ"];

  const questionsList = result.questions || [];
  const mcqQuestions = questionsList.filter((q) => q.type === "mcq");
  const mistakesList = mcqQuestions.filter((q) => q.isCorrect === false);
  const correctList = mcqQuestions.filter((q) => q.isCorrect === true);
  const blindSpotList = mistakesList.filter((q) => q.confidence === "very_confident");

  const filteredQuestions = questionsList.filter((q) => {
    if (filterTab === "mistakes") return q.type === "mcq" && q.isCorrect === false;
    if (filterTab === "correct") return q.type === "mcq" && q.isCorrect === true;
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/student/exams"
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Examinations
      </Link>

      {/* ─── RESULT SCORECARD ─── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              {result.subjectName}
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight mt-1">
              {result.assignmentTitle}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Completed on {result.submittedAt ? new Date(result.submittedAt).toLocaleDateString() : "Recent"}
            </p>
          </div>

          <div
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider self-start md:self-auto flex items-center gap-1.5 ${
              isPassed
                ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-600 border border-emerald-200 dark:border-emerald-800"
                : "bg-rose-50 dark:bg-rose-950 text-rose-600 border border-rose-200 dark:border-rose-800"
            }`}
          >
            {isPassed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            <span>{isPassed ? "Passed" : "Needs Improvement"}</span>
          </div>
        </div>

        {/* Score & Analytics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-center font-mono">
          <div>
            <span className="text-[11px] text-slate-400 uppercase font-sans">Marks Obtained</span>
            <span className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 block">
              {result.totalScore} / {result.maxPossibleScore}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 uppercase font-sans">Percentage</span>
            <span className="text-xl font-black text-emerald-600 mt-1 block">{result.percentage}%</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 uppercase font-sans">Mistakes Identified</span>
            <span className="text-xl font-black text-rose-600 mt-1 block">
              {mistakesList.length} <span className="text-xs font-normal text-slate-400">wrong</span>
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 uppercase font-sans">Correct Answers</span>
            <span className="text-xl font-black text-emerald-600 mt-1 block">
              {correctList.length} <span className="text-xs font-normal text-slate-400">correct</span>
            </span>
          </div>
        </div>

        {/* Blind Spot Alert */}
        {blindSpotList.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                {blindSpotList.length} Blind Spot Misconception{blindSpotList.length > 1 ? "s" : ""} Detected!
              </h4>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5 leading-relaxed">
                You marked high confidence on questions you answered incorrectly. Click &quot;Mistakes Only&quot; below to review the model solution and practice similar questions.
              </p>
            </div>
          </div>
        )}

        {/* Teacher Notes */}
        {result.teacherNotes && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
              <MessageSquare className="h-3.5 w-3.5 text-emerald-600" /> Teacher Remarks
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{result.teacherNotes}</p>
          </div>
        )}
      </div>

      {/* ─── QUESTION BREAKDOWN WITH MISTAKES FILTER ─── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" /> Question Breakdown & Model Solutions
          </h2>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
            <button
              onClick={() => setFilterTab("all")}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterTab === "all"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              All ({questionsList.length})
            </button>
            <button
              onClick={() => setFilterTab("mistakes")}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                filterTab === "mistakes"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              }`}
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Mistakes Only (ভুলসমূহ) ({mistakesList.length})</span>
            </button>
            <button
              onClick={() => setFilterTab("correct")}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                filterTab === "correct"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Correct ({correctList.length})</span>
            </button>
            <button
              onClick={() => {
                setFilterTab("autopsy");
                if (!autopsyData) loadAutopsy();
              }}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                filterTab === "autopsy"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/40"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Cognitive Autopsy & Hints</span>
            </button>
          </div>
        </div>

        {filterTab === "autopsy" ? (
          loadingAutopsy ? (
            <div className="flex justify-center items-center py-12">
              <div className="h-8 w-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : !autopsyData ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <p className="text-xs text-slate-500">Failed to load autopsy data.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Autopsy Metric Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/50">
                <div className="text-center space-y-0.5">
                  <span className="text-[10px] font-mono text-purple-700 dark:text-purple-300 font-bold uppercase">
                    Conceptual Voids
                  </span>
                  <div className="text-xl font-black text-rose-600">
                    {autopsyData.errorDistribution.conceptualVoid}
                  </div>
                </div>
                <div className="text-center space-y-0.5">
                  <span className="text-[10px] font-mono text-purple-700 dark:text-purple-300 font-bold uppercase">
                    Distractor Traps
                  </span>
                  <div className="text-xl font-black text-purple-600">
                    {autopsyData.errorDistribution.misconceptionTrap}
                  </div>
                </div>
                <div className="text-center space-y-0.5">
                  <span className="text-[10px] font-mono text-purple-700 dark:text-purple-300 font-bold uppercase">
                    Calculation Slips
                  </span>
                  <div className="text-xl font-black text-blue-600">
                    {autopsyData.errorDistribution.calculationSlip}
                  </div>
                </div>
                <div className="text-center space-y-0.5">
                  <span className="text-[10px] font-mono text-purple-700 dark:text-purple-300 font-bold uppercase">
                    Pacing Panics
                  </span>
                  <div className="text-xl font-black text-amber-600">
                    {autopsyData.errorDistribution.pacingRush}
                  </div>
                </div>
              </div>

              {/* Exam Stamina & Fatigue Analytics */}
              {autopsyData.staminaAnalysis && (
                <div
                  className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    autopsyData.staminaAnalysis.fatigueDetected
                      ? "bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200"
                      : "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <Clock className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block">Exam Stamina & Pacing Profile</strong>
                      <span>{autopsyData.staminaAnalysis.summary}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px] shrink-0">
                    <span>1st Half: {autopsyData.staminaAnalysis.firstHalfAccuracy}% ({autopsyData.staminaAnalysis.firstHalfAvgSeconds}s/Q)</span>
                    <span>•</span>
                    <span>2nd Half: {autopsyData.staminaAnalysis.secondHalfAccuracy}% ({autopsyData.staminaAnalysis.secondHalfAvgSeconds}s/Q)</span>
                  </div>
                </div>
              )}

              {/* Autopsy Questions List */}
              <div className="space-y-4">
                {autopsyData.questions.map((aq) => {
                  const currentTier = revealedTier[aq.questionId] ?? 0;

                  return (
                    <div
                      key={aq.questionId}
                      className={`p-6 rounded-2xl border bg-white dark:bg-slate-900 space-y-4 shadow-sm ${
                        aq.isCorrect
                          ? "border-emerald-200 dark:border-emerald-900/50"
                          : "border-purple-200 dark:border-purple-900/50"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="h-6 w-6 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold flex items-center justify-center">
                            #{aq.questionNumber}
                          </span>
                          {aq.cognitiveError ? (
                            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                              {aq.cognitiveError.categoryLabel}
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              ✓ Correct Answer
                            </span>
                          )}
                          {aq.isHighConfidenceError && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" /> Illusion of Competence
                            </span>
                          )}
                        </div>

                        <div className="text-xs font-mono text-slate-400">
                          Time Spent: {aq.timeSpentSeconds}s {aq.timeSpentSeconds < 12 && "(Rushed)"}
                        </div>
                      </div>

                      {/* Question Stem */}
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        <MathRenderer text={aq.title} />
                      </div>

                      {/* Cognitive Diagnosis Card (if mistake) */}
                      {aq.cognitiveError && (
                        <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/60 text-xs text-purple-900 dark:text-purple-200 space-y-1">
                          <div className="font-bold flex items-center gap-1.5">
                            <Lightbulb className="h-4 w-4 text-purple-600" /> Diagnostic Autopsy:
                          </div>
                          <p>{aq.cognitiveError.reason}</p>
                          <p className="text-[11px] text-purple-700 dark:text-purple-300 italic pt-1">
                            Advice: {aq.cognitiveError.pedagogicalAdvice}
                          </p>
                        </div>
                      )}

                      {/* Distractor Trap (if any) */}
                      {aq.distractorAnalysis && (
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                          <strong>Why You Chose &ldquo;{aq.distractorAnalysis.chosenOptionText}&rdquo;:</strong> {aq.distractorAnalysis.trapExplanation}
                        </div>
                      )}

                      {/* 3-Tier Socratic Hint Drawer */}
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                          <span className="flex items-center gap-1.5">
                            <HelpCircle className="h-4 w-4 text-indigo-500" /> Socratic Guided Hints
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            Tier {currentTier} / 3 revealed
                          </span>
                        </div>

                        {/* Hint Tier Buttons */}
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              setRevealedTier((prev) => ({
                                ...prev,
                                [aq.questionId]: Math.max(1, prev[aq.questionId] ?? 0)
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              currentTier >= 1
                                ? "bg-indigo-600 text-white"
                                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
                            }`}
                          >
                            Tier 1: Core Concept
                          </button>
                          <button
                            onClick={() =>
                              setRevealedTier((prev) => ({
                                ...prev,
                                [aq.questionId]: Math.max(2, prev[aq.questionId] ?? 0)
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              currentTier >= 2
                                ? "bg-indigo-600 text-white"
                                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
                            }`}
                          >
                            Tier 2: Formula Clue
                          </button>
                          <button
                            onClick={() =>
                              setRevealedTier((prev) => ({
                                ...prev,
                                [aq.questionId]: 3
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              currentTier >= 3
                                ? "bg-indigo-600 text-white"
                                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
                            }`}
                          >
                            Tier 3: Step-by-Step Resolution
                          </button>
                        </div>

                        {/* Revealed Content */}
                        {currentTier >= 1 && (
                          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                            <strong className="text-indigo-600 dark:text-indigo-400">Tier 1 Concept:</strong>
                            <p className="text-slate-700 dark:text-slate-300">{aq.socraticHints.tier1Concept}</p>
                          </div>
                        )}

                        {currentTier >= 2 && (
                          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                            <strong className="text-indigo-600 dark:text-indigo-400">Tier 2 Method / Formula:</strong>
                            <p className="text-slate-700 dark:text-slate-300">{aq.socraticHints.tier2Method}</p>
                          </div>
                        )}

                        {currentTier >= 3 && (
                          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                            <strong className="text-indigo-600 dark:text-indigo-400">Tier 3 Full Resolution:</strong>
                            <div className="text-slate-700 dark:text-slate-300">
                              <MathRenderer text={aq.socraticHints.tier3Resolution} />
                            </div>
                          </div>
                        )}

                        <SocraticTutorPanel
                          questionId={aq.questionId}
                          studentAnswerIndex={aq.studentAnswerIndex}
                          confidence={aq.confidence}
                          timeSpentSeconds={aq.timeSpentSeconds}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : filteredQuestions.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <p className="text-xs text-slate-500">No questions match the selected filter.</p>
          </div>
        ) : (
          filteredQuestions.map((q, idx) => {
            const isCorrect = q.isCorrect;
            const isBlindSpot = q.type === "mcq" && !isCorrect && q.confidence === "very_confident";

            return (
              <div
                key={q.questionId}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-sm space-y-4 transition ${
                  q.type === "mcq"
                    ? isCorrect
                      ? "border-emerald-300 dark:border-emerald-900/80 hover:border-emerald-500"
                      : "border-rose-300 dark:border-rose-900/80 hover:border-rose-500"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="h-6 w-6 rounded-md bg-slate-100 dark:bg-slate-800 font-bold text-xs flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        q.type === "mcq"
                          ? isCorrect
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                          : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {q.marksAwarded} / {q.marks} Marks
                    </span>

                    {isBlindSpot && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> Blind Spot Misconception
                      </span>
                    )}

                    {q.confidence && (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                        Confidence:{" "}
                        {q.confidence === "very_confident"
                          ? "Very Confident"
                          : q.confidence === "somewhat_confident"
                          ? "Somewhat Confident"
                          : "Guessing"}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => setReportQuestionId(q.questionId)}
                    className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 flex items-center gap-1 shrink-0"
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> Challenge / Report
                  </button>
                </div>

                {/* Title / Stem */}
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  <MathRenderer text={q.title} />
                </div>

                {/* Diagram */}
                {q.imageUrl && (
                  <img
                    src={q.imageUrl}
                    alt="Diagram"
                    className="max-h-48 rounded-lg border border-slate-200 dark:border-slate-800 mx-auto"
                  />
                )}

                {/* MCQ Options with Highlights */}
                {q.type === "mcq" && q.options && (
                  <div className="space-y-2 pt-2">
                    {q.options.map((opt, optIdx) => {
                      const isStudentChoice = q.selectedOptionId === opt.id;
                      const isCorrectChoice = q.correctOptionId === opt.id;
                      const label = banglaLetters[optIdx] || opt.label;

                      let optBg =
                        "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300";
                      if (isCorrectChoice) {
                        optBg =
                          "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold";
                      } else if (isStudentChoice && !isCorrect) {
                        optBg =
                          "bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200";
                      }

                      return (
                        <div key={opt.id} className={`flex items-center gap-3 p-3 rounded-xl border text-xs ${optBg}`}>
                          <span className="font-bold font-mono">{label}.</span>
                          <div className="flex-1">
                            <MathRenderer text={opt.text} />
                          </div>
                          {isStudentChoice && (
                            <span className="text-[10px] font-bold uppercase text-rose-600 dark:text-rose-400">
                              (Your Answer - আপনার উত্তর)
                            </span>
                          )}
                          {isCorrectChoice && (
                            <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                              (Correct - সঠিক উত্তর)
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* CQ Subquestion Answers & Rubrics */}
                {(q.type === "cq" || q.type === "both") && q.cqAnswers && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold text-slate-500">Your Written Answers & Teacher Rubric Evaluation:</h4>
                    {q.cqAnswers.map((cq) => (
                      <div
                        key={cq.partLabel}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>Part ({cq.partLabel})</span>
                          <span className="text-emerald-600">{cq.marksAwarded ?? 0} Marks Awarded</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                          {cq.textAnswer || <em className="text-slate-400">No response entered</em>}
                        </p>
                        {cq.teacherComments && (
                          <p className="text-amber-700 dark:text-amber-300 text-[11px] italic">
                            Teacher feedback: {cq.teacherComments}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Explanation / Solution Note */}
                {q.explanation && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
                    <strong className="text-slate-900 dark:text-slate-100 block mb-1">Concept Solution & Explanation:</strong>
                    <MathRenderer text={q.explanation} />
                  </div>
                )}

                {/* Prominent Action Button: View Detailed Solution & Practice Similar Questions */}
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleOpenRemediation(q)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition shadow-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>View Detailed Solution & Practice Similar Questions (অনুরূপ প্রশ্ন অনুশীলন)</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ─── QUESTION DETAILS & SIMILAR PRACTICE REMEDIATION MODAL ─── */}
      <QuestionDetailsModal
        questionId={selectedDetailQId}
        onClose={() => setSelectedDetailQId(null)}
        studentAnswer={selectedDetailStudentAnswer}
      />

      {/* ─── QUESTION CHALLENGE MODAL ─── */}
      {reportQuestionId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Report Question Issue
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Found a mistake or ambiguous wording? Submit an issue to your teacher for review.
            </p>

            {reportSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold text-center">
                Challenge submitted successfully! Your teacher will review it.
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Reason</label>
                  <select
                    value={issueReason}
                    onChange={(e) => setIssueReason(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="incorrect_answer_key">Incorrect Answer Key</option>
                    <option value="ambiguous_wording">Ambiguous Question Wording</option>
                    <option value="multiple_correct">More Than One Correct Option</option>
                    <option value="missing_info">Missing Diagram or Information</option>
                    <option value="factual_error">Mathematical or Factual Error</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Explanation</label>
                  <textarea
                    rows={3}
                    value={issueExplanation}
                    onChange={(e) => setIssueExplanation(e.target.value)}
                    placeholder="Describe why you believe there is an error in this question..."
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setReportQuestionId(null)}
                    disabled={reporting}
                    className="flex-1 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReportIssue}
                    disabled={reporting || !issueExplanation.trim()}
                    className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {reporting ? "Submitting..." : "Submit Report"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
