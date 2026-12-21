"use client";

import React, { useState } from "react";
import { Bot, Loader2, Send, Sparkles, User } from "lucide-react";
import { clientApi } from "@/lib/client-api";
import { MathRenderer } from "@/components/math-renderer";

type ChatMessage = {
  role: "student" | "tutor";
  text: string;
  guidingQuestion?: string;
  poweredBy?: string;
};

interface SocraticTutorPanelProps {
  questionId: string;
  studentAnswerIndex?: number;
  confidence?: "very_confident" | "somewhat_confident" | "guessing";
  timeSpentSeconds?: number;
  defaultOpen?: boolean;
}

export function SocraticTutorPanel({
  questionId,
  studentAnswerIndex,
  confidence,
  timeSpentSeconds,
  defaultOpen = false
}: SocraticTutorPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string, revealLevel: "socratic" | "step_by_step" = "socratic") => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextHistory: ChatMessage[] = [...messages, { role: "student", text: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await clientApi.studentSocraticTutor({
        questionId,
        studentMessage: trimmed,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
        studentAnswerIndex,
        confidence,
        timeSpentSeconds,
        revealLevel
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "tutor",
          text: res.reply,
          guidingQuestion: res.guidingQuestion,
          poweredBy: res.poweredBy
        }
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "tutor",
          text: err?.message || "Could not reach Socratic Tutor right now. Check the concept explanation above."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <div className="pt-2">
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            if (messages.length === 0) {
              void sendMessage("Why is my answer right or wrong? Guide me step-by-step without spoiling it first.");
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/70 text-xs font-bold transition"
        >
          <Bot className="h-3.5 w-3.5" />
          <span>Ask Socratic AI Tutor</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3 p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/60 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-200">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          <span>Interactive Socratic Tutor</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => sendMessage("Show me the full step-by-step derivation now.", "step_by_step")}
            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/50 transition"
          >
            Full Derivation
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-[11px] text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
          >
            Hide
          </button>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {[
          "Where did my reasoning break?",
          "Which formula applies here?",
          "আমার ভুলটা কোথায় হয়েছে?"
        ].map((qPrompt) => (
          <button
            key={qPrompt}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(qPrompt)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 transition"
          >
            {qPrompt}
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2 text-xs ${msg.role === "student" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "tutor" && (
              <span className="h-6 w-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="h-3.5 w-3.5" />
              </span>
            )}
            <div
              className={`max-w-[85%] p-3 rounded-xl space-y-1.5 ${
                msg.role === "student"
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium"
                  : "bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/50 text-slate-700 dark:text-slate-200"
              }`}
            >
              <MathRenderer text={msg.text} />
              {msg.guidingQuestion && (
                <div className="pt-1.5 border-t border-indigo-100 dark:border-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-semibold">
                  <MathRenderer text={msg.guidingQuestion} />
                </div>
              )}
            </div>
            {msg.role === "student" && (
              <span className="h-6 w-6 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                <User className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 pl-8">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Thinking through your step...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a follow-up or share your step (English or বাংলা)..."
          className="flex-1 px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1 transition"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
