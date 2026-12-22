"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flag,
  HelpCircle,
  Loader2,
  RotateCw,
  Send,
  ShieldCheck,
  Sparkles,
  WifiOff
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import { MathRenderer } from "@/components/math-renderer";
import type { AttemptQuestion, ExamAttemptClient } from "@/lib/api-types";

export default function CBTExamRunnerPage() {
  const params = useParams();
  const router = useRouter();
  const examId = params.id as string;

  const [attempt, setAttempt] = useState<ExamAttemptClient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "offline_queued" | "error">("saved");
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Local state for answers mapping: questionId -> { selectedOptionId, textAnswer, cqAnswers: [], isFlagged }
  const [answers, setAnswers] = useState<
    Record<
      string,
      {
        selectedOptionId?: string;
        selectedOptionIndex?: number;
        confidence?: "very_confident" | "somewhat_confident" | "guessing";
        textAnswer?: string;
        cqAnswers?: Record<string, string>; // partLabel -> text
        isFlagged?: boolean;
      }
    >
  >({});

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const questionEnteredAtRef = useRef<number>(Date.now());

  const getQueueKey = (attId: string) => `examcraft_cbt_queue_${attId}`;

  const readOfflineQueue = (attId: string): Record<string, any> => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(getQueueKey(attId));
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const writeOfflineQueue = (attId: string, queue: Record<string, any>) => {
    if (typeof window === "undefined") return;
    try {
      const keys = Object.keys(queue);
      setPendingSyncCount(keys.length);
      if (keys.length === 0) {
        localStorage.removeItem(getQueueKey(attId));
      } else {
        localStorage.setItem(getQueueKey(attId), JSON.stringify(queue));
      }
    } catch {}
  };

  const flushOfflineQueue = async (attId: string): Promise<boolean> => {
    const queue = readOfflineQueue(attId);
    const entries = Object.entries(queue);
    if (entries.length === 0) return true;

    setSaveStatus("saving");
    const remaining: Record<string, any> = { ...queue };

    for (const [qId, payload] of entries) {
      try {
        const res = await clientApi.studentSaveAnswer(attId, payload);
        if (res.remainingSeconds !== undefined) {
          setRemainingSeconds(res.remainingSeconds);
        }
        delete remaining[qId];
      } catch {
        // Keep unsynced entries in queue
      }
    }

    writeOfflineQueue(attId, remaining);
    if (Object.keys(remaining).length === 0) {
      setSaveStatus("saved");
      return true;
    }
    setSaveStatus("offline_queued");
    return false;
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(navigator.onLine);
    const onOnline = () => {
      setIsOnline(true);
      if (attempt?.id) void flushOfflineQueue(attempt.id);
    };
    const onOffline = () => {
      setIsOnline(false);
      setSaveStatus("offline_queued");
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [attempt?.id]);

  const consumeElapsedSeconds = (): number => {
    const nowMs = Date.now();
    const delta = Math.max(0, Math.round((nowMs - questionEnteredAtRef.current) / 1000));
    questionEnteredAtRef.current = nowMs;
    return Math.min(delta, 600);
  };

  useEffect(() => {
    questionEnteredAtRef.current = Date.now();
  }, [currentIndex]);

  // 1. Initial Load of Attempt + Merge Locally Buffered Unsynced Answers
  useEffect(() => {
    clientApi
      .studentStartExam(examId)
      .then((data) => {
        setAttempt(data);
        setRemainingSeconds(data.remainingSeconds);

        // Prepopulate answers from existing attempt responses
        const initialAnswers: Record<string, any> = {};
        for (const resp of data.responses) {
          const cqMap: Record<string, string> = {};
          if (resp.cqAnswers) {
            for (const cq of resp.cqAnswers) {
              cqMap[cq.partLabel] = cq.textAnswer || "";
            }
          }
          initialAnswers[resp.questionId] = {
            selectedOptionId: resp.selectedOptionId,
            selectedOptionIndex: resp.selectedOptionIndex,
            confidence: resp.confidence,
            textAnswer: resp.textAnswer || "",
            cqAnswers: cqMap,
            isFlagged: resp.isFlagged || false
          };
        }

        // Merge any offline-buffered responses not yet synced to server
        const buffered = readOfflineQueue(data.id);
        const bufferedCount = Object.keys(buffered).length;
        if (bufferedCount > 0) {
          setPendingSyncCount(bufferedCount);
          for (const [qId, payload] of Object.entries(buffered)) {
            const cqMap: Record<string, string> = { ...(initialAnswers[qId]?.cqAnswers || {}) };
            if (Array.isArray(payload.cqAnswers)) {
              for (const cq of payload.cqAnswers) {
                cqMap[cq.partLabel] = cq.textAnswer || "";
              }
            }
            initialAnswers[qId] = {
              ...initialAnswers[qId],
              selectedOptionId: payload.selectedOptionId ?? initialAnswers[qId]?.selectedOptionId,
              selectedOptionIndex: payload.selectedOptionIndex ?? initialAnswers[qId]?.selectedOptionIndex,
              confidence: payload.confidence ?? initialAnswers[qId]?.confidence,
              textAnswer: payload.textAnswer ?? initialAnswers[qId]?.textAnswer,
              cqAnswers: cqMap,
              isFlagged: payload.isFlagged ?? initialAnswers[qId]?.isFlagged
            };
          }
          if (navigator.onLine) {
            void flushOfflineQueue(data.id);
          }
        }

        setAnswers(initialAnswers);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load examination attempt.");
        setLoading(false);
      });
  }, [examId]);

  // 2. Server-Synced Countdown Timer
  useEffect(() => {
    if (loading || remainingSeconds <= 0) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [loading, remainingSeconds]);

  // 3. Auto-Submit on Timer Expiry
  const handleAutoSubmit = async () => {
    if (!attempt || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await clientApi.studentSubmitExam(attempt.id);
      router.push(`/student/exams/${examId}/result`);
    } catch {
      router.push("/student/exams");
    }
  };

  // 4. Debounced Answer Persistence with Offline Local Queue Fallback
  const triggerAutoSave = (questionId: string, updatedPayload: any) => {
    if (!attempt) return;
    setSaveStatus("saving");

    const buildPayload = (elapsedDelta: number) => {
      const payload: any = {
        questionId,
        selectedOptionId: updatedPayload.selectedOptionId,
        selectedOptionIndex: updatedPayload.selectedOptionIndex,
        confidence: updatedPayload.confidence,
        textAnswer: updatedPayload.textAnswer,
        isFlagged: updatedPayload.isFlagged,
        ...(elapsedDelta > 0 ? { timeSpentSeconds: elapsedDelta } : {})
      };

      if (updatedPayload.cqAnswers) {
        payload.cqAnswers = Object.entries(updatedPayload.cqAnswers).map(([partLabel, textAnswer]) => ({
          partLabel,
          textAnswer,
          maxMarks: 1
        }));
      }
      return payload;
    };

    // Always mirror latest state locally first so zero progress is ever lost
    const immediateQueue = readOfflineQueue(attempt.id);
    immediateQueue[questionId] = buildPayload(0);
    writeOfflineQueue(attempt.id, immediateQueue);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(async () => {
      const elapsedDelta = consumeElapsedSeconds();
      const payload = buildPayload(elapsedDelta);
      const qBefore = readOfflineQueue(attempt.id);
      qBefore[questionId] = payload;
      writeOfflineQueue(attempt.id, qBefore);

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setSaveStatus("offline_queued");
        return;
      }

      try {
        const res = await clientApi.studentSaveAnswer(attempt.id, payload);
        if (res.remainingSeconds !== undefined) {
          setRemainingSeconds(res.remainingSeconds);
        }
        const qAfter = readOfflineQueue(attempt.id);
        delete qAfter[questionId];
        writeOfflineQueue(attempt.id, qAfter);
        setSaveStatus(Object.keys(qAfter).length > 0 ? "offline_queued" : "saved");
      } catch (err) {
        console.warn("[AutoSave] Buffered offline for retry:", err);
        setSaveStatus("offline_queued");
      }
    }, 400);
  };

  // 5. Select Option (MCQ)
  const handleSelectOption = (optionId: string, optionIndex: number) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const current = answers[qId] || {};
    const updated = {
      ...current,
      selectedOptionId: optionId,
      selectedOptionIndex: optionIndex
    };

    setAnswers((prev) => ({ ...prev, [qId]: updated }));
    triggerAutoSave(qId, updated);
  };

  // 5b. Select Confidence Level
  const handleSelectConfidence = (confidence: "very_confident" | "somewhat_confident" | "guessing") => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const current = answers[qId] || {};
    const updated = {
      ...current,
      confidence
    };

    setAnswers((prev) => ({ ...prev, [qId]: updated }));
    triggerAutoSave(qId, updated);
  };

  // 6. Toggle Bookmark / Flag for Review
  const handleToggleFlag = () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const current = answers[qId] || {};
    const updated = {
      ...current,
      isFlagged: !current.isFlagged
    };

    setAnswers((prev) => ({ ...prev, [qId]: updated }));
    triggerAutoSave(qId, updated);
  };

  // 7. Update CQ Written Part
  const handleCQPartChange = (partLabel: string, text: string) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const current = answers[qId] || {};
    const updatedCQ = { ...(current.cqAnswers || {}), [partLabel]: text };
    const updated = { ...current, cqAnswers: updatedCQ };

    setAnswers((prev) => ({ ...prev, [qId]: updated }));
    triggerAutoSave(qId, updated);
  };

  // 8. Explicit Final Submission (flushes offline queue first)
  const handleFinalSubmit = async () => {
    if (!attempt || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await flushOfflineQueue(attempt.id);
      const currentQ = attempt.questions[currentIndex];
      const remainingDelta = consumeElapsedSeconds();
      if (currentQ && remainingDelta > 0) {
        const currentAns = answers[currentQ.questionId] || {};
        await clientApi.studentSaveAnswer(attempt.id, {
          questionId: currentQ.questionId,
          selectedOptionId: currentAns.selectedOptionId,
          selectedOptionIndex: currentAns.selectedOptionIndex,
          confidence: currentAns.confidence,
          textAnswer: currentAns.textAnswer,
          isFlagged: currentAns.isFlagged,
          timeSpentSeconds: remainingDelta
        }).catch(() => {});
      }
      await clientApi.studentSubmitExam(attempt.id);
      writeOfflineQueue(attempt.id, {});
      router.push(`/student/exams/${examId}/result`);
    } catch (err: any) {
      alert(err.message || "Submission failed. Your answers remain safely buffered offline — please reconnect and retry.");
      setIsSubmitting(false);
      setShowSubmitModal(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-3">
        <Loader2 className="h-10 w-10 text-emerald-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Launching secure examination environment...</p>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <AlertCircle className="h-12 w-12 text-rose-500 mb-3" />
        <h2 className="text-lg font-bold">Unable to Load Examination</h2>
        <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">{error}</p>
        <button
          onClick={() => router.push("/student/exams")}
          className="px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold"
        >
          Return to Examinations
        </button>
      </div>
    );
  }

  const questions = attempt.questions || [];
  const currentQuestion: AttemptQuestion | undefined = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.questionId] : undefined;

  const isCurrentMCQ = currentQuestion?.type === "mcq";
  const hasSelectedOption = Boolean(currentAnswer?.selectedOptionId);
  const hasSelectedConfidence = Boolean(currentAnswer?.confidence);
  const canProceed = !isCurrentMCQ || (hasSelectedOption && hasSelectedConfidence);

  // Format time
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Stats for palette
  const answeredCount = Object.values(answers).filter(
    (a) => a.selectedOptionId || (a.cqAnswers && Object.values(a.cqAnswers).some((txt) => txt.trim().length > 0))
  ).length;

  const isTimeCritical = remainingSeconds < 300; // Under 5 minutes

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 select-none">
      {/* ─── EXAM TOP BAR ─── */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 sticky top-0 z-30 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
            CBT
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight line-clamp-1">{attempt.studentName}</h1>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span>
                Q {currentIndex + 1} of {questions.length}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-mono">
                {saveStatus === "saving" && <span className="text-amber-500 flex items-center gap-1"><Loader2 className="h-2.5 w-2.5 animate-spin" /> Saving</span>}
                {saveStatus === "saved" && <span className="text-emerald-600 flex items-center gap-1"><CheckCircle2 className="h-2.5 w-2.5" /> Auto-saved</span>}
                {(saveStatus === "offline_queued" || !isOnline) && (
                  <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1 font-semibold">
                    <WifiOff className="h-2.5 w-2.5" /> Saved Offline ({pendingSyncCount} pending sync)
                  </span>
                )}
                {saveStatus === "error" && <span className="text-rose-500">Connection Interrupted (Retrying)</span>}
              </span>
            </div>
          </div>
        </div>

        {/* Timer & Submit */}
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-sm font-bold border transition ${
              isTimeCritical
                ? "bg-rose-50 dark:bg-rose-950/60 text-rose-600 border-rose-300 dark:border-rose-800 animate-pulse"
                : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700"
            }`}
          >
            <Clock className={`h-4 w-4 ${isTimeCritical ? "text-rose-600" : "text-emerald-600"}`} />
            <span>{formatTime(remainingSeconds)}</span>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-1.5"
          >
            <Send className="h-3.5 w-3.5" /> Finish Exam
          </button>
        </div>
      </header>

      {/* ─── MAIN CONTENT: QUESTION & PALETTE ─── */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Active Question Workspace */}
        <div className="lg:col-span-3 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm min-h-[500px]">
          {currentQuestion ? (
            <div className="space-y-6">
              {/* Question Header & Bookmark Toggle */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs font-mono">
                    Question {currentIndex + 1}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">[{currentQuestion.marks} Mark{currentQuestion.marks > 1 ? "s" : ""}]</span>
                </div>

                <button
                  onClick={handleToggleFlag}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    currentAnswer?.isFlagged
                      ? "bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800"
                      : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Flag className={`h-3.5 w-3.5 ${currentAnswer?.isFlagged ? "fill-purple-600 text-purple-600" : ""}`} />
                  <span>{currentAnswer?.isFlagged ? "Marked for Review" : "Mark for Review"}</span>
                </button>
              </div>

              {/* Question Stem / Title with KaTeX */}
              <div className="text-base md:text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed font-sans">
                <MathRenderer text={currentQuestion.title} />
              </div>

              {/* Optional Subtitle or Stimulus */}
              {currentQuestion.subtitle && (
                <div className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                  <MathRenderer text={currentQuestion.subtitle} />
                </div>
              )}

              {/* Optional Diagram Image */}
              {currentQuestion.imageUrl && (
                <div className="my-3">
                  <img
                    src={currentQuestion.imageUrl}
                    alt="Question Diagram"
                    className="max-h-60 rounded-lg border border-slate-200 dark:border-slate-800 object-contain mx-auto"
                  />
                </div>
              )}

              {/* ─── MCQ OPTIONS RENDERER ─── */}
              {currentQuestion.type === "mcq" && currentQuestion.options && (
                <div className="space-y-3 pt-2">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const isSelected = currentAnswer?.selectedOptionId === opt.id;
                    const banglaLabels = ["ক", "খ", "গ", "ঘ", "ঙ"];
                    const labelDisplay = banglaLabels[optIdx] || opt.label || String.fromCharCode(65 + optIdx);

                    return (
                      <div
                        key={opt.id}
                        onClick={() => handleSelectOption(opt.id, optIdx)}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 transition cursor-pointer select-none ${
                          isSelected
                            ? "border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40 ring-1 ring-emerald-500/20"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
                        }`}
                      >
                        <div
                          className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition ${
                            isSelected
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700"
                          }`}
                        >
                          {labelDisplay}
                        </div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 flex-1">
                          <MathRenderer text={opt.text} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ─── CONFIDENCE SECTION (OPENS IMMEDIATELY ONCE AN OPTION IS SELECTED) ─── */}
              {isCurrentMCQ && hasSelectedOption && (
                <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-amber-500" /> How confident are you in this answer? (আপনার আত্মবিশ্বাস স্তর নির্বাচন করুন)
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
                    ].map((c) => {
                      const isSelectedConf = currentAnswer?.confidence === c.key;
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => handleSelectConfidence(c.key as any)}
                          className={`p-2.5 rounded-xl text-xs font-medium transition flex items-center justify-center gap-1.5 border text-center ${
                            isSelectedConf
                              ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold border-slate-900 dark:border-white shadow-sm ring-2 ring-emerald-500/30"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400"
                          }`}
                        >
                          <span>{c.icon}</span>
                          <span>{c.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ─── CREATIVE QUESTION (CQ) PARTS RENDERER ─── */}
              {(currentQuestion.type === "cq" || currentQuestion.type === "both") && (
                <div className="space-y-4 pt-2">
                  {currentQuestion.subQuestions?.map((sq) => {
                    const textValue = currentAnswer?.cqAnswers?.[sq.label] || "";
                    return (
                      <div key={sq.id || sq.label} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          <span>
                            ({sq.label}) <MathRenderer text={sq.text} />
                          </span>
                          <span className="font-mono text-slate-400">[{sq.marks} Mark{sq.marks > 1 ? "s" : ""}]</span>
                        </div>
                        <textarea
                          rows={3}
                          value={textValue}
                          onChange={(e) => handleCQPartChange(sq.label, e.target.value)}
                          placeholder={`Write answer for part (${sq.label})...`}
                          className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div>No question available</div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                currentIndex > 0
                  ? "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                  : "opacity-40 cursor-not-allowed text-slate-400"
              }`}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>

            {currentIndex < questions.length - 1 ? (
              <div className="flex items-center gap-2">
                {!canProceed && isCurrentMCQ && (
                  <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium hidden sm:inline">
                    {!hasSelectedOption ? "Select an option first" : "Select confidence level"}
                  </span>
                )}
                <button
                  onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                  disabled={!canProceed}
                  className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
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
                {!canProceed && isCurrentMCQ && (
                  <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium hidden sm:inline">
                    {!hasSelectedOption ? "Select an option first" : "Select confidence level"}
                  </span>
                )}
                <button
                  onClick={() => setShowSubmitModal(true)}
                  disabled={!canProceed}
                  className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm ${
                    canProceed
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60"
                  }`}
                >
                  Review & Submit <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Question Palette */}
        <aside className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5 h-fit">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Question Palette</h3>
            <span className="text-xs font-mono text-slate-500">
              {answeredCount}/{questions.length} Solved
            </span>
          </div>

          {/* Palette Legend */}
          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Answered
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-200 dark:bg-slate-700" /> Unanswered
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-600" /> Review Flagged
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full ring-2 ring-emerald-500" /> Current
            </div>
          </div>

          {/* Number Grid */}
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const ans = answers[q.questionId];
              const isAnswered =
                ans?.selectedOptionId ||
                (ans?.cqAnswers && Object.values(ans.cqAnswers).some((txt) => txt.trim().length > 0));
              const isFlagged = ans?.isFlagged;
              const isCurrent = idx === currentIndex;

              let btnStyle = "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400";
              if (isFlagged) {
                btnStyle = "bg-purple-600 text-white";
              } else if (isAnswered) {
                btnStyle = "bg-emerald-600 text-white font-bold";
              }

              return (
                <button
                  key={q.questionId}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-9 rounded-lg font-mono text-xs transition flex items-center justify-center relative ${btnStyle} ${
                    isCurrent ? "ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-slate-900" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* End Exam Button in Palette */}
          <button
            onClick={() => setShowSubmitModal(true)}
            className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
          >
            <Send className="h-3.5 w-3.5" /> Submit Examination
          </button>
        </aside>
      </div>

      {/* ─── SUBMISSION CONFIRMATION MODAL ─── */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">Confirm Examination Submission</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Are you sure you want to finalize your examination? Once submitted, you cannot change your answers.
            </p>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 grid grid-cols-2 gap-3 text-center font-mono">
              <div>
                <span className="text-[11px] text-slate-400 block font-sans">Answered</span>
                <span className="text-lg font-bold text-emerald-600">{answeredCount}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block font-sans">Unanswered</span>
                <span className="text-lg font-bold text-rose-500">{questions.length - answeredCount}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                disabled={isSubmitting}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200"
              >
                Back to Test
              </button>
              <button
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold text-xs text-white transition flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Yes, Finalize
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
