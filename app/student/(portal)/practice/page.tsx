"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileQuestion,
  HelpCircle,
  Layers,
  Lightbulb,
  Play,
  RotateCw,
  Sparkles,
  Target,
  Zap
} from "lucide-react";
import { clientApi } from "@/lib/client-api";

export default function StudentPracticeHubPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [chapters, setChapters] = useState<any[]>([]);

  const initialSubject = searchParams.get("subjectId") || "general";
  const initialChapter = searchParams.get("chapterId") || "all";

  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject);
  const [selectedChapter, setSelectedChapter] = useState<string>(initialChapter);
  const [questionType, setQuestionType] = useState<string>("all");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [starting, setStarting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Fetch practice recommendations
    clientApi
      .studentPracticeRecommendations()
      .then((data) => setRecommendations(data))
      .catch((err) => console.warn(err));

    // 2. Fetch student's enrolled class + curriculum classes
    Promise.all([
      clientApi.curriculumClasses(),
      clientApi.studentGetProfile().catch(() => null)
    ])
      .then(([clsList, profile]) => {
        setClasses(clsList || []);
        const enrolledClassId = profile?.classId;
        const matchedClass = (clsList || []).find(
          (c: any) => c.id === enrolledClassId || (profile?.className && c.name === profile.className)
        );
        const resolvedClassId = matchedClass?.id || clsList?.[0]?.id || "";
        setSelectedClass(resolvedClassId);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Load subjects whenever selected class changes
  useEffect(() => {
    if (!selectedClass) return;
    clientApi
      .curriculumSubjects(`?classId=${selectedClass}`)
      .then((subList: any[]) => {
        setSubjects(subList || []);
      })
      .catch(() => setSubjects([]));
  }, [selectedClass]);

  // Dynamically load chapters whenever selected subject changes
  useEffect(() => {
    if (selectedSubject && selectedSubject !== "general") {
      clientApi
        .curriculumChapters(`?subjectId=${selectedSubject}`)
        .then((chapList: any[]) => {
          setChapters(chapList || []);
          const urlChapter = searchParams.get("chapterId");
          const matchesUrl = urlChapter && (chapList || []).some((c) => c.id === urlChapter);
          setSelectedChapter(matchesUrl ? urlChapter : "all");
        })
        .catch(() => {
          setChapters([]);
          setSelectedChapter("all");
        });
    } else {
      setChapters([]);
      setSelectedChapter("all");
    }
  }, [selectedSubject, searchParams]);

  const handleStartCustomPractice = async (type: string, subjId?: string, chapId?: string) => {
    setStarting(true);
    try {
      const effectiveSubjId = subjId || selectedSubject;
      const effectiveChapId = chapId || (selectedChapter !== "all" ? selectedChapter : undefined);

      const session = await clientApi.studentStartPractice({
        type: type || "chapter_revision",
        subjectId: effectiveSubjId,
        chapterId: effectiveChapId,
        questionCount,
        questionType
      });

      // Cache session in sessionStorage so it instantly reloads with dynamic questions
      if (typeof window !== "undefined") {
        sessionStorage.setItem(`practice_session_${session.id}`, JSON.stringify(session));
      }

      router.push(`/student/practice/session/${session.id}`);
    } catch (err: any) {
      alert(err.message || "Failed to start practice session.");
      setStarting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* ─── HEADER ─── */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 md:p-8 text-white shadow-lg">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold uppercase mb-3">
            <Zap className="h-3.5 w-3.5 text-amber-300" /> Formative Assessment Engine
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Personalized Practice Lab</h1>
          <p className="mt-2 text-emerald-100 text-xs md:text-sm leading-relaxed">
            Practice questions selected dynamically from our approved Question Bank. Choose your subject, chapter, question count, and type to start an adaptive exam drill.
          </p>
        </div>
      </div>

      {/* ─── ADAPTIVE RECOMMENDATIONS ─── */}
      {recommendations.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-600" /> High-Impact Recommended Drills
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalized for you based on recent mistakes and unassessed syllabus chapters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:border-emerald-500 transition flex flex-col justify-between"
              >
                <div>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {rec.subjectName}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-2">{rec.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {rec.objective}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => handleStartCustomPractice(rec.type, rec.subjectId, rec.chapterId)}
                    disabled={starting}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    {starting ? <RotateCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                    <span>Start Recommended Session</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── CUSTOM PRACTICE GENERATOR (SUBJECT, CHAPTER, AMOUNT, TYPE) ─── */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Layers className="h-5 w-5 text-emerald-600" /> Custom Practice Drill Generator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Filter by Class, Subject, Chapter, Question Amount, and Type to generate an adaptive exam drill.
            </p>
          </div>
          {classes.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Class:</span>
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedSubject("general");
                  setSelectedChapter("all");
                }}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold focus:ring-2 focus:ring-emerald-500"
              >
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.nameBn || cls.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Subject */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-emerald-600" /> Subject (বিষয়)
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
            >
              <option value="general">All Subjects (সব বিষয় - Mixed)</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.nameBn || sub.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Chapter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Target className="h-3.5 w-3.5 text-emerald-600" /> Chapter (অধ্যায়)
            </label>
            <select
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              disabled={selectedSubject === "general" || chapters.length === 0}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
            >
              <option value="all">
                {selectedSubject === "general"
                  ? "Select a subject first"
                  : chapters.length === 0
                  ? "All Chapters (সমগ্র অধ্যায়)"
                  : "All Chapters in Subject (সকল অধ্যায়)"}
              </option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.chapterNumber ? `অধ্যায় ${ch.chapterNumber}: ` : ""}
                  {ch.nameBn || ch.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Question Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <FileQuestion className="h-3.5 w-3.5 text-emerald-600" /> Type (প্রশ্নের ধরন)
            </label>
            <select
              value={questionType}
              onChange={(e) => setQuestionType(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Types (সব ধরনের প্রশ্ন)</option>
              <option value="mcq">MCQ Only (বহুনির্বাচনী প্রশ্ন)</option>
              <option value="cq">Creative / CQ (সৃজনশীল প্রশ্ন)</option>
            </select>
          </div>

          {/* 4. Question Amount */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-emerald-600" /> Amount (প্রশ্নের সংখ্যা)
            </label>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
            >
              <option value={5}>5 Questions (Express Quick Check)</option>
              <option value={10}>10 Questions (Standard Drill)</option>
              <option value={15}>15 Questions (Deep Revision)</option>
              <option value={20}>20 Questions (Complete Test)</option>
              <option value={25}>25 Questions (Comprehensive Mock)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={() => handleStartCustomPractice("chapter_revision")}
            disabled={starting}
            className="w-full sm:w-auto px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
          >
            {starting ? (
              <>
                <RotateCw className="h-4 w-4 animate-spin" /> Selecting Fresh Questions...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" /> Begin Practice Exam
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
