"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCw,
  Sliders,
  Sparkles,
  Target,
  TrendingUp,
  Zap
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { ExamReadinessData } from "@/lib/api-types";

const SUBJECT_SCOPES = [
  { id: "all", label: "All Enrolled" },
  { id: "physics", label: "Physics" },
  { id: "math", label: "Math" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "ict", label: "ICT" },
  { id: "english", label: "English" },
  { id: "bangla", label: "বাংলা" }
];

export default function StudentScoreSimulatorPage() {
  const [data, setData] = useState<ExamReadinessData | null>(null);
  const [subjectScope, setSubjectScope] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Slider adjustments map: topicId -> simulatedMastery (0.0 to 1.0)
  const [simulations, setSimulations] = useState<Record<string, number>>({});
  const [simulating, setSimulating] = useState(false);

  const fetchReadiness = (scope = subjectScope) => {
    setLoading(true);
    setError(null);
    clientApi
      .studentReadiness(scope)
      .then((res) => {
        setData(res);
        // Pre-fill sliders with current topic mastery
        const initialSim: Record<string, number> = {};
        for (const t of res.criticalLaggingTopics) {
          initialSim[t.topicId] = t.currentMastery / 100;
        }
        setSimulations(initialSim);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load readiness index");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchReadiness(subjectScope);
  }, [subjectScope]);

  const handleSliderChange = (topicId: string, val: number) => {
    const updated = { ...simulations, [topicId]: val };
    setSimulations(updated);

    // Run simulation
    const simPayload = Object.entries(updated).map(([tId, mastery]) => ({
      topicId: tId,
      simulatedMastery: mastery
    }));

    setSimulating(true);
    clientApi
      .studentSimulateReadiness(simPayload, subjectScope)
      .then((simResult) => {
        setData(simResult);
        setSimulating(false);
      })
      .catch(() => setSimulating(false));
  };

  const handleResetSliders = () => {
    if (!data) return;
    const initialSim: Record<string, number> = {};
    for (const t of data.criticalLaggingTopics) {
      initialSim[t.topicId] = t.currentMastery / 100;
    }
    setSimulations(initialSim);
    fetchReadiness(subjectScope);
  };

  return (
    <div className="space-y-6">
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300 text-xs font-semibold mb-2">
            <Sparkles className="h-3.5 w-3.5 text-violet-600" /> Psychometric Projection Engine
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Predictive Score &amp; &quot;What-If&quot; Simulator
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Move the topic sliders below to simulate what happens to your final Board Exam score and GPA if you fix your weakest topics. See the exact Return on Investment (ROI) of your study hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <select
            value={subjectScope}
            onChange={(e) => setSubjectScope(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-violet-500"
          >
            {SUBJECT_SCOPES.map((s) => (
              <option key={s.id} value={s.id}>
                Scope: {s.label}
              </option>
            ))}
          </select>
          <button
            onClick={handleResetSliders}
            className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition"
          >
            <RotateCw className="h-3.5 w-3.5" /> Reset Simulation
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="h-9 w-9 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error || !data ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-2" />
          <p className="text-sm font-semibold">{error || "Failed to load score simulation"}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* ─── SIMULATION HERO BANNER & SCORE COMPARISON ─── */}
          <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {/* Current Projected Score */}
              <div className="space-y-1 text-center md:text-left">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-violet-200">
                  Current Readiness Baseline
                </span>
                <div className="flex items-baseline gap-2 justify-center md:justify-start">
                  <span className="text-4xl md:text-5xl font-black">{data.projectedExamScore}%</span>
                  <span className="text-lg font-bold text-violet-200 font-mono">
                    Grade {data.projectedGrade}
                  </span>
                </div>
                <p className="text-xs text-violet-200">GPA: {data.gradePoint.toFixed(2)} / 5.00</p>
              </div>

              {/* Simulated Shift (The Magic Result) */}
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center justify-center gap-1">
                  <Zap className="h-3.5 w-3.5" /> Simulated Target Score
                </span>
                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-4xl md:text-5xl font-black text-amber-300">
                    {data.simulation?.simulatedScore ?? data.projectedExamScore}%
                  </span>
                  <span className="text-base font-bold text-white font-mono">
                    Grade {data.simulation?.simulatedGrade ?? data.projectedGrade}
                  </span>
                </div>
                {data.simulation && data.simulation.scoreBoost > 0 ? (
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 text-xs font-bold">
                    <TrendingUp className="h-3.5 w-3.5" /> +{data.simulation.scoreBoost} Marks Potential Boost!
                  </div>
                ) : (
                  <p className="text-[11px] text-violet-200">Drag sliders below to simulate</p>
                )}
              </div>

              {/* Coverage & Readiness Index */}
              <div className="space-y-3 text-xs text-violet-100">
                <div className="flex justify-between font-mono">
                  <span>Exam Readiness Index:</span>
                  <strong className="text-white">{data.overallReadinessIndex}%</strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Syllabus Coverage:</span>
                  <strong className="text-white">{data.syllabusCoveragePercent}%</strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Evaluated Topics:</span>
                  <strong className="text-white">{data.totalTopicsEvaluated} Chapters</strong>
                </div>
              </div>
            </div>
          </div>

          {/* ─── INTERACTIVE TOPIC IMPROVEMENT SLIDERS ─── */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-violet-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Targeted Topic Gain Controls
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                Adjust sliders to model improvement in specific weak topics
              </span>
            </div>

            <div className="space-y-6">
              {data.criticalLaggingTopics.map((topic) => {
                const currentSim = Math.round((simulations[topic.topicId] ?? (topic.currentMastery / 100)) * 100);
                const hasBoosted = currentSim > topic.currentMastery;

                return (
                  <div
                    key={topic.topicId}
                    className="p-5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50 space-y-4 hover:border-slate-200 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {topic.topicName}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
                            {topic.subjectName}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Board Weight: {topic.boardWeightage}/10
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400">Baseline: {topic.currentMastery}%</span>
                        <span className="text-xs font-mono font-bold text-violet-600 dark:text-violet-400">
                          ➔ Target: {currentSim}%
                        </span>
                        {hasBoosted && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            +{Math.round((currentSim - topic.currentMastery) * (topic.boardWeightage / 10) * 0.4)} pts
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Interactive Range Slider */}
                    <div className="space-y-1">
                      <input
                        type="range"
                        min={topic.currentMastery}
                        max={95}
                        step={5}
                        value={currentSim}
                        onChange={(e) => handleSliderChange(topic.topicId, Number(e.target.value) / 100)}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-violet-600"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                        <span>Current ({topic.currentMastery}%)</span>
                        <span>Proficient (80%)</span>
                        <span>Board Mastery (95%)</span>
                      </div>
                    </div>

                    {/* Action link */}
                    <div className="flex items-center justify-between pt-1">
                      <p className="text-[11px] text-slate-500">
                        Raising this topic to 90% yields approximately <strong>+{topic.projectedGainIfMastered} marks</strong> on the final exam.
                      </p>
                      <Link
                        href={`/student/practice?topic=${encodeURIComponent(topic.topicName)}`}
                        className="text-xs font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400 inline-flex items-center gap-1"
                      >
                        Practice Topic <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
