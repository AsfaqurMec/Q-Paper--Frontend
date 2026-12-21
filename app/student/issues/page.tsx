"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  HelpCircle,
  MessageSquare,
  ShieldCheck,
  XCircle
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { QuestionIssueReport } from "@/lib/api-types";

export default function StudentIssuesPage() {
  const [issues, setIssues] = useState<QuestionIssueReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientApi
      .studentGetIssues()
      .then((data) => {
        setIssues(data);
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
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Question Challenge Tracking</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review status and teacher resolution for examination questions you challenged.
        </p>
      </div>

      {issues.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
          <HelpCircle className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto" />
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">No question issues submitted</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You can challenge any question on your completed examination result screen if you suspect an ambiguous option or incorrect answer key.
          </p>
          <div className="pt-2">
            <Link
              href="/student/exams"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
            >
              View Completed Examinations
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {issues.map((iss) => {
            let statusBadge = (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
                <Clock className="h-3 w-3" /> Under Review
              </span>
            );

            if (iss.status === "accepted" || iss.status === "resolved") {
              statusBadge = (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> Resolved / Accepted
                </span>
              );
            } else if (iss.status === "rejected") {
              statusBadge = (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 flex items-center gap-1">
                  <XCircle className="h-3 w-3" /> Review Concluded
                </span>
              );
            }

            return (
              <div
                key={iss.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400">
                    Question Ref: {iss.questionId}
                  </span>
                  {statusBadge}
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold capitalize text-slate-900 dark:text-slate-100">
                    Reason: {iss.reason.replace(/_/g, " ")}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                    &quot;{iss.explanation}&quot;
                  </p>
                </div>

                {iss.teacherResolutionNote && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 space-y-1">
                    <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <MessageSquare className="h-3.5 w-3.5" /> Teacher Review Decision:
                    </span>
                    <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                      {iss.teacherResolutionNote}
                    </p>
                  </div>
                )}

                <div className="text-[10px] text-slate-400 font-mono pt-1">
                  Submitted: {new Date(iss.createdAt).toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
