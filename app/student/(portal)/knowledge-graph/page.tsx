"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  GitFork,
  HelpCircle,
  Info,
  Layers,
  Lightbulb,
  RotateCw,
  ShieldAlert,
  Sparkles,
  Target
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { KnowledgeGraphData, KnowledgeGraphNode } from "@/lib/api-types";

const SUBJECTS = [
  { id: "physics", label: "Physics" },
  { id: "math", label: "Mathematics" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "ict", label: "ICT" },
  { id: "english", label: "English" },
  { id: "bangla", label: "বাংলা" },
  { id: "all", label: "All Subjects" }
];

export default function StudentKnowledgeGraphPage() {
  const [selectedSubject, setSelectedSubject] = useState("physics");
  const [graphData, setGraphData] = useState<KnowledgeGraphData | null>(null);
  const [selectedNode, setSelectedNode] = useState<KnowledgeGraphNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGraph = (subjectId: string) => {
    setLoading(true);
    setError(null);
    clientApi
      .studentKnowledgeGraph(subjectId)
      .then((data) => {
        setGraphData(data);
        if (data.nodes.length > 0) {
          // Select first bottleneck if exists, else first node
          const firstBottleneck = data.nodes.find((n) => n.isBottleneck);
          setSelectedNode(firstBottleneck || data.nodes[0]);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load Knowledge Graph");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchGraph(selectedSubject);
  }, [selectedSubject]);

  return (
    <div className="space-y-6">
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 text-xs font-semibold mb-2">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" /> Graph-Based Knowledge Tracing (GBKT)
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Prerequisite Knowledge Radar
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Unlike simple scorecards, this Directed Acyclic Graph (DAG) traces why you are lagging. If a foundational prerequisite concept is unmastered, downstream advanced topics will fail.
          </p>
        </div>

        {/* Subject Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {SUBJECTS.map((sub) => (
            <button
              key={sub.id}
              onClick={() => setSelectedSubject(sub.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedSubject === sub.id
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="h-9 w-9 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error || !graphData ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-2" />
          <p className="text-sm font-semibold">{error || "No graph data available"}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* ─── BOTTLENECK ALERT BANNER (IF ANY) ─── */}
          {graphData.criticalBottlenecks.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-200">
                  {graphData.criticalBottlenecks.length} Prerequisite Bottleneck(s) Detected
                </h4>
                <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                  The AI engine traced your recent errors. You are struggling in advanced questions because a foundational prerequisite is weak. Fixing the root prerequisite unlocks multiple topics.
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  {graphData.criticalBottlenecks.map((b, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-100"
                    >
                      {b.topicName} ➔ Lagging in: <strong className="underline">{b.failingPrerequisiteName}</strong> ({b.prerequisiteMastery}%)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── MAIN TWO-COLUMN WORKSPACE: GRAPH & INSPECTOR ─── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Visual Node Grid & Prerequisite Trees */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <GitFork className="h-4 w-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {graphData.subjectName} Knowledge Graph
                  </h3>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Mastered (≥80%)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Developing
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Critical Gap
                  </span>
                </div>
              </div>

              {/* Node Cards & Hierarchy */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {graphData.nodes.map((node) => {
                  const masteryPercent = Math.round(node.bktProbability * 100);
                  const isSelected = selectedNode?.id === node.id;
                  const isMastered = masteryPercent >= 80;
                  const isNeedsPractice = masteryPercent < 50;

                  return (
                    <div
                      key={node.id}
                      onClick={() => setSelectedNode(node)}
                      className={`p-4 rounded-xl border text-left cursor-pointer transition relative ${
                        isSelected
                          ? "ring-2 ring-indigo-500 border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
                      } ${node.isBottleneck ? "border-rose-300 dark:border-rose-900/60" : ""}`}
                    >
                      {/* Bottleneck Badge */}
                      {node.isBottleneck && (
                        <div className="absolute top-2 right-2">
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 animate-pulse">
                            Bottleneck
                          </span>
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${
                              isMastered
                                ? "bg-emerald-500"
                                : isNeedsPractice
                                ? "bg-rose-500"
                                : "bg-amber-500"
                            }`}
                          />
                          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                            {node.name}
                          </h4>
                        </div>

                        {/* Mastery Bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                            <span>Mastery (BKT)</span>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {masteryPercent}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isMastered
                                  ? "bg-emerald-500"
                                  : isNeedsPractice
                                  ? "bg-rose-500"
                                  : "bg-amber-500"
                              }`}
                              style={{ width: `${Math.max(8, masteryPercent)}%` }}
                            />
                          </div>
                        </div>

                        {/* Meta tags */}
                        <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                          <span>Board Weight: {node.boardWeightage}/10</span>
                          <span>Prereqs: {node.prerequisites.length}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ─── CONCEPT INSPECTOR & ROOT-CAUSE RADAR (RIGHT COLUMN) ─── */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              {selectedNode ? (
                <>
                  <div className="space-y-1 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        {selectedNode.bloomLevel.toUpperCase()}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        Board Yield: {selectedNode.boardWeightage}/10
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 pt-1">
                      {selectedNode.name}
                    </h3>
                  </div>

                  {/* Bottleneck Explanation If Applicable */}
                  {selectedNode.isBottleneck && selectedNode.bottleneckReason && (
                    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-200">
                        <AlertTriangle className="h-4 w-4" /> Root-Cause Bottleneck
                      </div>
                      <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
                        {selectedNode.bottleneckReason}
                      </p>
                    </div>
                  )}

                  {/* Core Governing Principle / Rule */}
                  {selectedNode.coreRuleSummary && (
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                        Core Governing Rule
                      </h4>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300 leading-relaxed">
                        {selectedNode.coreRuleSummary}
                      </div>
                    </div>
                  )}

                  {/* Socratic Hint */}
                  {selectedNode.tier1Hint && (
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Lightbulb className="h-3.5 w-3.5" /> Conceptual Socratic Clue
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {selectedNode.tier1Hint}
                      </p>
                    </div>
                  )}

                  {/* Prerequisite Chain */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      Prerequisite Chain ({selectedNode.prerequisites.length})
                    </h4>
                    {selectedNode.prerequisites.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">
                        Foundational root concept (no prior topics required).
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {selectedNode.prerequisites.map((pId) => {
                          const parentNode = graphData.nodes.find((n) => n.id === pId);
                          const pMastery = parentNode ? Math.round(parentNode.bktProbability * 100) : 30;
                          return (
                            <div
                              key={pId}
                              className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between text-xs"
                            >
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {parentNode ? parentNode.name : pId}
                              </span>
                              <span
                                className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded ${
                                  pMastery >= 80
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                                }`}
                              >
                                {pMastery}%
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <div className="pt-2">
                    <Link
                      href={`/student/practice?subject=${selectedSubject}&topic=${encodeURIComponent(
                        selectedNode.name
                      )}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                    >
                      <Target className="h-4 w-4" /> Start Targeted Drill <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Click any node in the graph to inspect prerequisites.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
