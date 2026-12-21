"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  HelpCircle,
  Lightbulb,
  Loader2,
  RotateCw,
  Send,
  Sparkles,
  Trophy,
  XCircle
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import { MathRenderer } from "@/components/math-renderer";
import { QuestionDetailsModal } from "@/components/question-details-modal";
import { SocraticTutorPanel } from "@/components/student/socratic-tutor-panel";
import type { CQEvaluateResponse, PracticeQuestionItem, PracticeSessionData } from "@/lib/api-types";

export default function PracticeSessionRunnerPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<PracticeSessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<
    Record<
      string,
      {
        answerIndex?: number;
        confidence?: "very_confident" | "somewhat_confident" | "guessing";
        cqSelfNotes?: string;
        cqSelfScore?: number;
        cqMaxMarks?: number;
      }
    >
  >({});
  const [revealedExplanations, setRevealedExplanations] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedSession, setCompletedSession] = useState<PracticeSessionData | null>(null);

  // Per-question real elapsed time tracking
  const timeSpentMapRef = useRef<Record<string, number>>({});
  const questionStartRef = useRef<number>(Date.now());

  // Filter tabs on completion: "all" | "mistakes" | "correct"
  const [completionFilterTab, setCompletionFilterTab] = useState<"all" | "mistakes" | "correct">("all");

  // Question details remediation modal
  const [remediationQId, setRemediationQId] = useState<string | null>(null);
  const [remediationStudentAnswer, setRemediationStudentAnswer] = useState<any>(null);

  // AI CQ draft pre-evaluation
  const [cqEvaluatingId, setCqEvaluatingId] = useState<string | null>(null);
  const [cqEvaluations, setCqEvaluations] = useState<Record<string, CQEvaluateResponse>>({});

  useEffect(() => {
    // 1. Try reading from sessionStorage
    const raw = typeof window !== "undefined" ? sessionStorage.getItem(`practice_session_${sessionId}`) : null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.id === sessionId || !sessionId) && parsed.questions?.length > 0) {
          setSession(parsed);
          setLoading(false);
          return;
        }
      } catch {}
    }

    // 2. Fetch directly from server endpoint
    clientApi
      .studentGetPracticeSession(sessionId)
      .then((s) => {
        setSession(s);
        setLoading(false);
      })
      .catch(() => {
        // Fallback: start a practice session if not cached
        clientApi
          .studentStartPractice({ type: "chapter_revision", subjectId: "general", questionCount: 10 })
          .then((s) => {
            setSession(s);
            setLoading(false);
          })
          .catch((err) => {
            setError(err.message || "Failed to load practice questions.");
            setLoading(false);
          });
      });
  }, [sessionId]);

  const questions: PracticeQuestionItem[] = session?.questions || [];
  const currentQuestion: PracticeQuestionItem | undefined = questions[currentIndex];
  const currentAnswer = currentQuestion ? userAnswers[currentQuestion.questionId] : undefined;
  const isExplanationRevealed = currentQuestion ? revealedExplanations[currentQuestion.questionId] : false;

  const isCurrentCQ = Boolean(
    currentQuestion &&
      (currentQuestion.type === "cq" ||
        currentQuestion.type === "both" ||
        (currentQuestion.options.length === 0 && (currentQuestion.subQuestions?.length ?? 0) > 0))
  );

  const hasSelectedOption = isCurrentCQ
    ? currentAnswer?.cqSelfScore !== undefined
    : currentAnswer?.answerIndex !== undefined;
  const hasSelectedConfidence = isCurrentCQ ? true : Boolean(currentAnswer?.confidence);
  const canProceed = hasSelectedOption && hasSelectedConfidence;

  const flushCurrentQuestionTime = () => {
    if (!currentQuestion) return;
    const nowMs = Date.now();
    const delta = Math.max(1, Math.round((nowMs - questionStartRef.current) / 1000));
    questionStartRef.current = nowMs;
    const qId = currentQuestion.questionId;
    timeSpentMapRef.current[qId] = (timeSpentMapRef.current[qId] || 0) + Math.min(delta, 900);
  };

  useEffect(() => {
    questionStartRef.current = Date.now();
  }, [currentIndex]);

  const handleSelectOption = (optIdx: number) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const updated = {
      ...userAnswers[qId],
      answerIndex: optIdx
    };
    setUserAnswers((prev) => ({ ...prev, [qId]: updated }));
  };

  const handleSelectConfidence = (conf: "very_confident" | "somewhat_confident" | "guessing") => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const updated = {
      ...userAnswers[qId],
      confidence: conf
    };
    setUserAnswers((prev) => ({ ...prev, [qId]: updated }));
    // In formative practice, auto-reveal explanation after confidence is selected
    setRevealedExplanations((prev) => ({ ...prev, [qId]: true }));
  };

  const handleCQSelfAssess = (ratio: number, confidence: "very_confident" | "somewhat_confident" | "guessing") => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const totalMax = (currentQuestion.subQuestions || []).reduce((sum: number, sq: any) => sum + (sq.marks || 1), 0) || 10;
    const score = Math.round(totalMax * ratio * 10) / 10;
    setUserAnswers((prev) => ({
      ...prev,
      [qId]: {
        ...prev[qId],
        cqSelfScore: score,
        cqMaxMarks: totalMax,
        confidence
      }
    }));
    setRevealedExplanations((prev) => ({ ...prev, [qId]: true }));
  };

  const handleEvaluateCQDraft = async () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const draft = userAnswers[qId]?.cqSelfNotes?.trim() || "";
    if (draft.length < 3) {
      alert("Write a short draft outline or key points first so the AI rubric checker can evaluate it.");
      return;
    }
    setCqEvaluatingId(qId);
    try {
      const res = await clientApi.studentEvaluateCQDraft({
        questionId: qId,
        draftAnswer: draft
      });
      setCqEvaluations((prev) => ({ ...prev, [qId]: res }));
      setRevealedExplanations((prev) => ({ ...prev, [qId]: true }));
      const conf =
        res.suggestedRatio >= 0.8
          ? "very_confident"
          : res.suggestedRatio >= 0.5
          ? "somewhat_confident"
          : "guessing";
      setUserAnswers((prev) => ({
        ...prev,
        [qId]: {
          ...prev[qId],
          cqSelfScore: res.estimatedScore,
          cqMaxMarks: res.maxMarks,
          confidence: conf
        }
      }));
    } catch (err: any) {
      alert(err?.message || "Could not evaluate draft right now.");
    } finally {
      setCqEvaluatingId(null);
    }
  };

  const handleNavigateQuestion = (nextIdx: number) => {
    flushCurrentQuestionTime();
    setCurrentIndex(nextIdx);
  };

  const handleFinishPractice = async () => {
    if (!session || isSubmitting) return;
    flushCurrentQuestionTime();
    setIsSubmitting(true);
    try {
      const payloadResponses = Object.entries(userAnswers).map(([qId, ans]) => ({
        questionId: qId,
        userAnswerIndex: ans.answerIndex ?? -1,
        confidence: ans.confidence,
        timeSpentSeconds: timeSpentMapRef.current[qId] || 30,
        ...(ans.cqMaxMarks !== undefined
          ? {
              cqSelfScore: ans.cqSelfScore,
              cqMaxMarks: ans.cqMaxMarks,
              cqSelfNotes: ans.cqSelfNotes
            }
          : {})
      }));

      const finished = await clientApi.studentSubmitPractice(session.id, payloadResponses);
      setCompletedSession(finished);
      setIsSubmitting(false);
    } catch (err: any) {
      alert(err.message || "Failed to record practice session.");
      setIsSubmitting(false);
    }
  };

  const handleOpenRemediation = (q: PracticeQuestionItem) => {
    const ans = userAnswers[q.questionId];
    setRemediationQId(q.questionId);
    setRemediationStudentAnswer({
      selectedOptionIndex: ans?.answerIndex,
      isCorrect: ans?.answerIndex === q.correctIndex,
      confidence: ans?.confidence
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Preparing practice environment...</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="max-w-md mx-auto p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Unable to Start Session</h2>
        <p className="text-xs text-slate-500">{error || "No practice questions found."}</p>
        <Link
          href="/student/practice"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
        >
          Return to Practice Lab
        </Link>
      </div>
    );
  }

  const banglaLetters = ["ক", "খ", "গ", "ঘ", "ঙ"];

  // ─── COMPLETION SCREEN WITH MISTAKES BREAKDOWN & SIMILAR PRACTICE ───
  if (completedSession) {
    const total = completedSession.totalQuestions;
    const correct = completedSession.correctCount;
    const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;

    const completedQuestions = completedSession.questions || [];
    const mistakesCount = completedQuestions.filter((q) => q.isCorrect === false).length;

    const filteredCompletionQuestions = completedQuestions.filter((q) => {
      if (completionFilterTab === "mistakes") return q.isCorrect === false;
      if (completionFilterTab === "correct") return q.isCorrect === true;
      return true;
    });

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Score Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-6 text-center">
          <div className="h-16 w-16 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <Trophy className="h-8 w-8" />
          </div>

          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
              Practice Session Completed!
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Your responses have updated your topic mastery state and misconception analytics.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 font-mono text-center">
            <div>
              <span className="text-[11px] text-slate-400 block font-sans">Accuracy</span>
              <span className="text-2xl font-black text-emerald-600">{scorePct}%</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block font-sans">Correct Answers</span>
              <span className="text-2xl font-black text-slate-800 dark:text-slate-200">
                {correct} / {total}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block font-sans">Mistakes Identified</span>
              <span className="text-2xl font-black text-rose-600">
                {mistakesCount}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/student/practice"
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
            >
              Practice Another Topic
            </Link>
            <Link
              href="/student/learning-profile"
              className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs transition"
            >
              View Updated Learning Profile
            </Link>
          </div>
        </div>

        {/* Question Solutions & Mistakes Remediation */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" /> Session Question Review & Explanations
            </h2>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
              <button
                onClick={() => setCompletionFilterTab("all")}
                className={`px-3 py-1.5 rounded-lg transition ${
                  completionFilterTab === "all"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                All ({completedQuestions.length})
              </button>
              <button
                onClick={() => setCompletionFilterTab("mistakes")}
                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                  completionFilterTab === "mistakes"
                    ? "bg-rose-600 text-white shadow-sm"
                    : "text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                }`}
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Mistakes Only (ভুলসমূহ) ({mistakesCount})</span>
              </button>
              <button
                onClick={() => setCompletionFilterTab("correct")}
                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                  completionFilterTab === "correct"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Correct ({correct})</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredCompletionQuestions.map((q, idx) => {
              const isCorrect = q.isCorrect;
              return (
                <div
                  key={q.questionId}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm space-y-3 ${
                    isCorrect
                      ? "border-emerald-300 dark:border-emerald-900/60"
                      : "border-rose-300 dark:border-rose-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-slate-500">Question #{idx + 1}</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-[11px] flex items-center gap-1 ${
                        isCorrect
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                      }`}
                    >
                      {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {isCorrect ? "Correct" : "Mistake (ভুল উত্তর)"}
                    </span>
                  </div>

                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    <MathRenderer text={q.title} />
                  </div>

                  {/* Options Highlight */}
                  <div className="space-y-1.5">
                    {q.options.map((optText, oIdx) => {
                      const isStudent = q.userAnswerIndex === oIdx;
                      const isCorrectChoice = q.correctIndex === oIdx;

                      let optBg =
                        "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300";
                      if (isCorrectChoice) {
                        optBg =
                          "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold";
                      } else if (isStudent && !isCorrect) {
                        optBg =
                          "bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200";
                      }

                      return (
                        <div key={oIdx} className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs ${optBg}`}>
                          <span className="font-bold font-mono">{banglaLetters[oIdx]}.</span>
                          <div className="flex-1">
                            <MathRenderer text={optText} />
                          </div>
                          {isStudent && (
                            <span className="text-[10px] font-bold uppercase text-rose-600 dark:text-rose-400">
                              (Your Choice)
                            </span>
                          )}
                          {isCorrectChoice && (
                            <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                              (Correct)
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {q.explanation && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
                      <strong className="text-slate-900 dark:text-slate-100 block mb-1">Model Solution:</strong>
                      <MathRenderer text={q.explanation} />
                    </div>
                  )}

                  {/* Remediation Action: Practice Similar Questions */}
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => handleOpenRemediation(q)}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition shadow-sm"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>View Details & Practice Similar (অনুরূপ প্রশ্ন অনুশীলন)</span>
                    </button>
                  </div>

                  <SocraticTutorPanel
                    questionId={q.questionId}
                    studentAnswerIndex={q.userAnswerIndex}
                    confidence={q.confidence}
                    timeSpentSeconds={q.timeSpentSeconds}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Question Details Modal with Similar Practice */}
        <QuestionDetailsModal
          questionId={remediationQId}
          onClose={() => setRemediationQId(null)}
          studentAnswer={remediationStudentAnswer}
        />
      </div>
    );
  }

  // ─── ACTIVE PRACTICE SESSION RUNNER ───
  return (
    <div className="max-w-3xl mx-auto space-y-6 select-none">
      {/* ─── PRACTICE BAR ─── */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 font-mono">
            {session.title || "Diagnostic Practice"}
          </span>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Question {currentIndex + 1} of {questions.length}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleFinishPractice}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition shadow-sm"
          >
            Finish Practice
          </button>
        </div>
      </div>

      {/* ─── QUESTION CARD ─── */}
      {currentQuestion ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          {/* Question Text */}
          <div className="text-base md:text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed font-sans">
            <MathRenderer text={currentQuestion.title} />
          </div>

          {/* Diagram if available */}
          {currentQuestion.imageUrl && (
            <div className="text-center my-2">
              <img
                src={currentQuestion.imageUrl}
                alt="Diagram"
                className="max-h-48 rounded-xl border border-slate-200 dark:border-slate-800 mx-auto object-contain"
              />
            </div>
          )}

          {/* ─── CQ SELF-PRACTICE MODE OR MCQ OPTIONS ─── */}
          {isCurrentCQ ? (
            <div className="space-y-4">
              {currentQuestion.subtitle && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                  <MathRenderer text={currentQuestion.subtitle} />
                </div>
              )}

              {(currentQuestion.subQuestions || []).map((sq: any, sqIdx: number) => (
                <div
                  key={sq.id || sqIdx}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span>
                      ({sq.label || banglaLetters[sqIdx] || String.fromCharCode(97 + sqIdx)}) <MathRenderer text={sq.text} />
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 font-mono text-[10px]">
                      {sq.marks || 1} Marks
                    </span>
                  </div>
                  {isExplanationRevealed && (sq.answer || sq.explanation) && (
                    <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-xs text-emerald-900 dark:text-emerald-200">
                      <strong className="block mb-0.5">Model Rubric / Answer:</strong>
                      <MathRenderer text={sq.answer || sq.explanation} />
                    </div>
                  )}
                </div>
              ))}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Your Draft Working / Key Points (Optional before checking rubric)
                </label>
                <textarea
                  rows={3}
                  value={currentAnswer?.cqSelfNotes || ""}
                  onChange={(e) => {
                    const qId = currentQuestion.questionId;
                    setUserAnswers((prev) => ({
                      ...prev,
                      [qId]: { ...prev[qId], cqSelfNotes: e.target.value }
                    }));
                  }}
                  placeholder="Outline your key equations, definitions, or steps..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleEvaluateCQDraft}
                  disabled={cqEvaluatingId === currentQuestion.questionId}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-sm flex items-center justify-center gap-1.5"
                >
                  {cqEvaluatingId === currentQuestion.questionId ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Evaluating Against Rubric...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> AI Rubric Pre-Check
                    </>
                  )}
                </button>
                {!isExplanationRevealed && (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedExplanations((prev) => ({ ...prev, [currentQuestion.questionId]: true }))
                    }
                    className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-sm"
                  >
                    Reveal Model Rubric & Self-Assess
                  </button>
                )}
              </div>

              {cqEvaluations[currentQuestion.questionId] && (
                <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-indigo-950 dark:text-indigo-200">
                    <span>AI Rubric Pre-Evaluation</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white font-mono">
                      {cqEvaluations[currentQuestion.questionId].estimatedScore} / {cqEvaluations[currentQuestion.questionId].maxMarks} Marks
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {cqEvaluations[currentQuestion.questionId].feedback}
                  </p>
                  {cqEvaluations[currentQuestion.questionId].matchedPoints.length > 0 && (
                    <div className="text-emerald-700 dark:text-emerald-300">
                      <strong>Covered:</strong> {cqEvaluations[currentQuestion.questionId].matchedPoints.join(" • ")}
                    </div>
                  )}
                  {cqEvaluations[currentQuestion.questionId].missingPoints.length > 0 && (
                    <div className="text-amber-700 dark:text-amber-300">
                      <strong>Missing / Improve:</strong> {cqEvaluations[currentQuestion.questionId].missingPoints.join(" • ")}
                    </div>
                  )}
                </div>
              )}

              {isExplanationRevealed && (
                <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2.5">
                  <span className="text-xs font-bold text-emerald-950 dark:text-emerald-200 block">
                    How well did your solution match the model rubric? (Updates BKT & Mistake Vault)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { ratio: 1.0, conf: "very_confident" as const, label: "Full Mastery (100%)" },
                      { ratio: 0.65, conf: "somewhat_confident" as const, label: "Partial Credit (65%)" },
                      { ratio: 0.25, conf: "guessing" as const, label: "Missed / Review (25%)" }
                    ].map((opt) => {
                      const active =
                        currentAnswer?.cqSelfScore !== undefined &&
                        currentAnswer?.cqMaxMarks !== undefined &&
                        Math.abs(currentAnswer.cqSelfScore / currentAnswer.cqMaxMarks - opt.ratio) < 0.05;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleCQSelfAssess(opt.ratio, opt.conf)}
                          className={`p-2.5 rounded-xl text-xs font-bold border transition ${
                            active
                              ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
          <div className="space-y-3">
            {currentQuestion.options.map((optText, optIdx) => {
              const isSelected = currentAnswer?.answerIndex === optIdx;
              const isCorrectOpt = optIdx === currentQuestion.correctIndex;
              const isRevealed = isExplanationRevealed;

              let style = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300";
              if (isRevealed) {
                if (isCorrectOpt) {
                  style = "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold";
                } else if (isSelected && !isCorrectOpt) {
                  style = "border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200";
                }
              } else if (isSelected) {
                style = "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 ring-1 ring-emerald-500/20";
              }

              return (
                <div
                  key={optIdx}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`p-3.5 rounded-xl border-2 transition cursor-pointer flex items-center gap-3 text-xs md:text-sm ${style}`}
                >
                  <span className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold font-mono text-xs shrink-0">
                    {banglaLetters[optIdx] || String.fromCharCode(65 + optIdx)}
                  </span>
                  <div className="flex-1 font-medium">
                    <MathRenderer text={optText} />
                  </div>
                  {isRevealed && isCorrectOpt && (
                    <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4" /> Correct Answer
                    </span>
                  )}
                  {isRevealed && isSelected && !isCorrectOpt && (
                    <span className="text-[11px] font-bold text-rose-500 flex items-center gap-1">
                      <XCircle className="h-4 w-4" /> Incorrect
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          )}

          {/* ─── CONFIDENCE SECTION (FOR MCQ ONCE AN OPTION IS SELECTED) ─── */}
          {!isCurrentCQ && hasSelectedOption && (
            <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-500" /> How confident are you in this answer? (আপনার আত্মবিশ্বাস স্তর)
                </span>
                {!hasSelectedConfidence && (
                  <span className="text-[10px] font-semibold text-rose-500 animate-pulse bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900">
                    Next unlocks upon selection
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { key: "very_confident", label: "Very Confident (সম্পূর্ণ নিশ্চিত)", icon: "🎯" },
                  { key: "somewhat_confident", label: "Somewhat Confident (মোটামুটি নিশ্চিত)", icon: "⚖️" },
                  { key: "guessing", label: "Educated Guess (অনুমান ভিত্তিক)", icon: "💡" }
                ].map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => handleSelectConfidence(c.key as any)}
                    className={`p-2.5 rounded-xl text-xs font-medium transition flex items-center justify-center gap-1.5 border text-center ${
                      currentAnswer?.confidence === c.key
                        ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold border-slate-900 dark:border-white shadow-sm ring-2 ring-emerald-500/30"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400"
                    }`}
                  >
                    <span>{c.icon}</span>
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ─── EXPLANATION ACCORDION (REVEALED AFTER CHOOSING OPTION & CONFIDENCE) ─── */}
          {isExplanationRevealed && currentQuestion.explanation && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Lightbulb className="h-4 w-4 text-amber-500" /> Pedagogical Explanation & Formula
              </h4>
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <MathRenderer text={currentQuestion.explanation} />
              </div>
              <SocraticTutorPanel
                questionId={currentQuestion.questionId}
                studentAnswerIndex={currentAnswer?.answerIndex}
                confidence={currentAnswer?.confidence}
              />
            </div>
          )}

          {/* Bottom Nav */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => handleNavigateQuestion(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 ${
                currentIndex > 0
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                  : "opacity-30 cursor-not-allowed"
              }`}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>

            {currentIndex < questions.length - 1 ? (
              <div className="flex items-center gap-2">
                {!canProceed && (
                  <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium hidden sm:inline">
                    {!hasSelectedOption ? "Select an option first" : "Select confidence level"}
                  </span>
                )}
                <button
                  onClick={() => handleNavigateQuestion(currentIndex + 1)}
                  disabled={!canProceed}
                  className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                    canProceed
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 shadow-sm cursor-pointer"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60"
                  }`}
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {!canProceed && (
                  <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium hidden sm:inline">
                    {!hasSelectedOption ? "Select an option first" : "Select confidence level"}
                  </span>
                )}
                <button
                  onClick={handleFinishPractice}
                  disabled={!canProceed || isSubmitting}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                    canProceed
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60"
                  }`}
                >
                  {isSubmitting ? "Submitting..." : "Complete Session"}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
