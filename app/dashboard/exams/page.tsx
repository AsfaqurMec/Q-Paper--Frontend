"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart2,
  BookOpen,
  Brain,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  FilePlus2,
  FileText,
  Filter,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Layers,
  Lightbulb,
  MessageSquare,
  Plus,
  RotateCw,
  Search,
  Send,
  Share2,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Trophy,
  User,
  Users,
  X
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
  Legend
} from "recharts";
import { clientApi } from "@/lib/client-api";
import { MathRenderer } from "@/components/math-renderer";
import type {
  ExamAnalyticsData,
  Paper,
  QuestionIssueReport,
  TeacherAssignmentItem
} from "@/lib/api-types";

export default function TeacherExamManagementPage() {
  const [tab, setTab] = useState<"assignments" | "invitations" | "issues">("assignments");
  const [assignments, setAssignments] = useState<TeacherAssignmentItem[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [issues, setIssues] = useState<QuestionIssueReport[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);

  // Copy Feedback state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // ─── EXAM CREATION STATE ───
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createMode, setCreateMode] = useState<"bank" | "manual" | "paper">("bank");
  const [examTitle, setExamTitle] = useState("");
  const [examClass, setExamClass] = useState("SSC (Class 9-10)");
  const [examSection, setExamSection] = useState("A");
  const [examSubject, setExamSubject] = useState("Physics");
  const [examDuration, setExamDuration] = useState(30);
  const [examPassMarks, setExamPassMarks] = useState(10);
  const [scheduledStart, setScheduledStart] = useState("");
  const [scheduledEnd, setScheduledEnd] = useState("");
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [entryKey, setEntryKey] = useState("");
  const [creatingAssignment, setCreatingAssignment] = useState(false);

  // Selected questions cart (for bank + manual creation)
  const [selectedQuestions, setSelectedQuestions] = useState<any[]>([]);
  const [selectedPaperId, setSelectedPaperId] = useState("");

  // Question Bank Browsing State
  const [bankQuestions, setBankQuestions] = useState<any[]>([]);
  const [loadingBank, setLoadingBank] = useState(false);
  const [bankSearch, setBankSearch] = useState("");
  const [bankTypeFilter, setBankTypeFilter] = useState<"all" | "mcq" | "cq">("all");

  // Manual Question Creator State
  const [manualTitle, setManualTitle] = useState("");
  const [manualType, setManualType] = useState<"mcq" | "cq">("mcq");
  const [manualMarks, setManualMarks] = useState(1);
  const [manualChapter, setManualChapter] = useState("");
  const [manualExplanation, setManualExplanation] = useState("");
  const [manualOptions, setManualOptions] = useState<string[]>([
    "Option A",
    "Option B",
    "Option C",
    "Option D"
  ]);
  const [manualCorrectIndex, setManualCorrectIndex] = useState(0);

  // ─── ANALYTICS & ML INSIGHTS STATE ───
  const [activeAnalyticsAssignment, setActiveAnalyticsAssignment] = useState<TeacherAssignmentItem | null>(null);
  const [analyticsData, setAnalyticsData] = useState<ExamAnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [selectedStudentForMl, setSelectedStudentForMl] = useState<string | null>(null);
  const [studentSearchFilter, setStudentSearchFilter] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  // ─── INVITATION CREATION STATE ───
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [instName, setInstName] = useState("Ideal School and College");
  const [invClass, setInvClass] = useState("SSC (Class 9-10)");
  const [invSection, setInvSection] = useState("A");
  const [invSession, setInvSession] = useState("2024-2025");
  const [creatingInvite, setCreatingInvite] = useState(false);

  // ─── SUBMISSIONS VIEW / GRADING STATE ───
  const [activeSubmissionsAssignment, setActiveSubmissionsAssignment] = useState<TeacherAssignmentItem | null>(null);
  const [submissionsList, setSubmissionsList] = useState<any[]>([]);
  const [submissionSearchFilter, setSubmissionSearchFilter] = useState("");
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [activeAttemptForGrading, setActiveAttemptForGrading] = useState<any | null>(null);
  const [gradingPayload, setGradingPayload] = useState<Record<string, { marks: number; feedback: string }>>({});
  const [savingGrade, setSavingGrade] = useState(false);

  // ─── ISSUE RESOLUTION STATE ───
  const [resolvingIssue, setResolvingIssue] = useState<QuestionIssueReport | null>(null);
  const [resolutionStatus, setResolutionStatus] = useState<"accepted" | "rejected" | "resolved">("resolved");
  const [resolutionNote, setResolutionNote] = useState("");
  const [savingResolution, setSavingResolution] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [assigns, invs, issueList, paperList] = await Promise.all([
        clientApi.teacherGetAssignments().catch(() => []),
        clientApi.teacherGetInvitations().catch(() => []),
        clientApi.teacherGetIssues().catch(() => []),
        clientApi.papers().catch(() => [])
      ]);
      setAssignments(assigns);
      setInvitations(invs);
      setIssues(issueList);
      setPapers(paperList);
      if (paperList.length > 0 && !selectedPaperId) {
        setSelectedPaperId(paperList[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Generate random entry key
  const generateNewKey = () => {
    const prefix = examSubject.slice(0, 3).toUpperCase() || "EXM";
    const num = Math.floor(1000 + Math.random() * 9000);
    setEntryKey(`${prefix}-${num}`);
  };

  // Open creation modal with initialized defaults
  const handleOpenCreateModal = () => {
    generateNewKey();
    if (!examTitle) {
      setExamTitle(`${examSubject} Model Assessment - ${examClass}`);
    }
    setShowCreateModal(true);
  };

  // Fetch question bank items when bank tab is chosen
  const loadQuestionBank = async () => {
    setLoadingBank(true);
    try {
      const qList = await clientApi.questionBank(`limit=40&subject=${encodeURIComponent(examSubject)}`).catch(() => []);
      setBankQuestions(qList);
    } finally {
      setLoadingBank(false);
    }
  };

  useEffect(() => {
    if (showCreateModal && createMode === "bank" && bankQuestions.length === 0) {
      loadQuestionBank();
    }
  }, [showCreateModal, createMode]);

  // Add question from bank to selected cart
  const handleToggleBankQuestion = (q: any) => {
    const exists = selectedQuestions.some((item) => item.id === q.id);
    if (exists) {
      setSelectedQuestions(selectedQuestions.filter((item) => item.id !== q.id));
    } else {
      setSelectedQuestions([
        ...selectedQuestions,
        {
          id: q.id,
          title: q.title,
          subtitle: q.subtitle,
          type: q.type || "mcq",
          marks: q.marks || 1,
          chapterName: q.chapter || examSubject,
          options: q.options || [],
          correctIndex: q.correctIndex ?? 0,
          explanation: q.explanation || ""
        }
      ]);
    }
  };

  // Add manually created question
  const handleAddManualQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim()) {
      alert("Please enter a question title.");
      return;
    }

    const newQ = {
      id: `manual_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: manualTitle.trim(),
      type: manualType,
      marks: Number(manualMarks) || 1,
      chapterName: manualChapter.trim() || examSubject,
      options: manualOptions.map((opt, idx) => ({
        id: `opt_${idx}`,
        label: String.fromCharCode(65 + idx),
        text: opt,
        isCorrect: idx === manualCorrectIndex
      })),
      correctIndex: manualCorrectIndex,
      explanation: manualExplanation.trim()
    };

    setSelectedQuestions([...selectedQuestions, newQ]);
    setManualTitle("");
    setManualExplanation("");
    setManualOptions(["Option A", "Option B", "Option C", "Option D"]);
    setManualCorrectIndex(0);
    alert("Question added to examination!");
  };

  // Remove question from selected cart
  const handleRemoveSelectedQuestion = (id: string) => {
    setSelectedQuestions(selectedQuestions.filter((q) => q.id !== id));
  };

  // Copy helper
  const handleCopy = (text: string, type: "key" | "link", id: string) => {
    navigator.clipboard.writeText(text);
    if (type === "key") {
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 2000);
    } else {
      setCopiedLink(id);
      setTimeout(() => setCopiedLink(null), 2000);
    }
  };

  // 1. Create Examination Assignment
  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim()) {
      alert("Please provide an examination title.");
      return;
    }

    if (createMode === "paper" && !selectedPaperId) {
      alert("Please select a paper from the list.");
      return;
    }

    if ((createMode === "bank" || createMode === "manual") && selectedQuestions.length === 0) {
      alert("Please add at least one question from the Question Bank or create a manual question.");
      return;
    }

    setCreatingAssignment(true);
    try {
      const startIso = scheduledStart ? new Date(scheduledStart).toISOString() : new Date().toISOString();
      const endIso = scheduledEnd
        ? new Date(scheduledEnd).toISOString()
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const totalCalculatedMarks =
        createMode === "paper"
          ? undefined
          : selectedQuestions.reduce((sum, q) => sum + (q.marks || 1), 0);

      await clientApi.teacherCreateAssignment({
        paperId: createMode === "paper" ? selectedPaperId : undefined,
        questions: createMode !== "paper" ? selectedQuestions : undefined,
        entryKey: entryKey.trim() || undefined,
        title: examTitle.trim(),
        className: examClass,
        classId: examClass.toLowerCase().replace(/[^a-z0-9]/g, "-"),
        section: examSection,
        subjectName: examSubject,
        subjectId: examSubject.toLowerCase().replace(/[^a-z0-9]/g, "-"),
        academicSession: "2024-2025",
        durationMinutes: examDuration,
        totalMarks: totalCalculatedMarks,
        passMarks: examPassMarks,
        scheduledStart: startIso,
        scheduledEnd: endIso,
        settings: {
          shuffleQuestions,
          shuffleOptions,
          showResultsImmediately: false,
          allowReview: true,
          maxAttempts: 1
        }
      });

      setShowCreateModal(false);
      setSelectedQuestions([]);
      fetchData();
      alert("Examination scheduled successfully! Share link and Entry Key are ready.");
    } catch (err: any) {
      alert(err.message || "Failed to schedule examination.");
    } finally {
      setCreatingAssignment(false);
    }
  };

  // 2. Open Analytics & ML Insights View
  const handleOpenAnalytics = async (asgn: TeacherAssignmentItem) => {
    setActiveAnalyticsAssignment(asgn);
    setLoadingAnalytics(true);
    setAnalyticsData(null);
    setSelectedStudentForMl(null);
    try {
      const data = await clientApi.teacherGetExamAnalytics(asgn.id);
      setAnalyticsData(data);
      if (data.studentMistakeAnalysis && data.studentMistakeAnalysis.length > 0) {
        setSelectedStudentForMl(data.studentMistakeAnalysis[0].studentId);
      }
    } catch (err: any) {
      alert(err.message || "Could not generate examination analytics.");
    } finally {
      setLoadingAnalytics(false);
    }
  };

  // 3. View Submissions
  const handleOpenSubmissions = async (assignment: TeacherAssignmentItem) => {
    setActiveSubmissionsAssignment(assignment);
    setLoadingSubmissions(true);
    try {
      const res = await clientApi.teacherGetSubmissions(assignment.id);
      setSubmissionsList(res.submissions || []);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  // 4. Open Grading Drawer
  const handleOpenGrading = async (attemptId: string) => {
    try {
      const res = await clientApi.teacherGetSubmissionForGrading(attemptId);
      setActiveAttemptForGrading(res.attempt);
      const initialGrades: Record<string, { marks: number; feedback: string }> = {};
      for (const resp of res.attempt.responses || []) {
        initialGrades[resp.questionId] = {
          marks: resp.marksAwarded ?? 0,
          feedback: resp.teacherFeedback || ""
        };
      }
      setGradingPayload(initialGrades);
    } catch (err: any) {
      alert(err.message || "Could not load submission detail.");
    }
  };

  // 5. Submit Grade
  const handleSaveGrades = async () => {
    if (!activeAttemptForGrading) return;
    setSavingGrade(true);
    try {
      const gradesArray = Object.entries(gradingPayload).map(([qId, g]) => ({
        questionId: qId,
        marksAwarded: g.marks,
        teacherFeedback: g.feedback
      }));
      await clientApi.teacherGradeSubmission(activeAttemptForGrading.id, {
        grades: gradesArray
      });
      alert("Marks and rubric feedback saved successfully!");
      setActiveAttemptForGrading(null);
      if (activeSubmissionsAssignment) {
        handleOpenSubmissions(activeSubmissionsAssignment);
      }
    } catch (err: any) {
      alert(err.message || "Failed to save grades.");
    } finally {
      setSavingGrade(false);
    }
  };

  // 6. Publish Results
  const handlePublishResults = async (assignmentId: string) => {
    if (!confirm("Are you sure you want to release examination results and answer keys to all students?")) return;
    try {
      await clientApi.teacherPublishResults(assignmentId);
      alert("Results have been published and are now visible on student portals!");
      fetchData();
      if (activeSubmissionsAssignment?.id === assignmentId) {
        setActiveSubmissionsAssignment(null);
      }
    } catch (err: any) {
      alert(err.message || "Failed to publish results.");
    }
  };

  // 7. Create Invitation Code
  const handleCreateInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingInvite(true);
    try {
      await clientApi.teacherCreateInvitation({
        institutionName: instName,
        className: invClass,
        classId: invClass.toLowerCase().replace(/[^a-z0-9]/g, "-"),
        section: invSection,
        academicSession: invSession,
        maxUses: 150,
        expiresInDays: 60
      });
      setShowInviteModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || "Failed to create invitation code.");
    } finally {
      setCreatingInvite(false);
    }
  };

  // 8. Resolve Issue
  const handleSaveIssueResolution = async () => {
    if (!resolvingIssue || !resolutionNote.trim()) return;
    setSavingResolution(true);
    try {
      await clientApi.teacherResolveIssue(resolvingIssue.id, {
        status: resolutionStatus,
        teacherResolutionNote: resolutionNote
      });
      setResolvingIssue(null);
      setResolutionNote("");
      fetchData();
    } catch (err: any) {
      alert(err.message || "Failed to resolve question issue.");
    } finally {
      setSavingResolution(false);
    }
  };

  // Copy student ML study plan
  const handleCopyStudentStudyPlan = (st: any) => {
    const text = `STUDENT ASSESSMENT & ML IMPROVEMENT PLAN
Student: ${st.studentName} (Roll: ${st.studentRoll})
Exam: ${analyticsData?.assignment.title}
Score: ${st.totalScore}/${st.maxPossibleScore} (${st.percentage}%) - ${st.bktMastery === "strong_evidence" ? "Mastery" : st.bktMastery === "developing" ? "Developing" : "Needs Revision"}

KEY CONCEPTS NEEDING IMPROVEMENT:
${st.mlRecommendations.map((r: any, idx: number) => `${idx + 1}. [${r.priority}] ${r.concept}: ${r.advice}`).join("\n")}

SPECIFIC MISTAKES IN EXAM:
${st.mistakes.map((m: any, idx: number) => `Q: ${m.questionTitle}\n- Student Answer: ${m.studentAnswer}\n- Correct Solution: ${m.correctAnswer}\n- Teacher Explanation: ${m.explanation}`).join("\n\n")}
`;
    navigator.clipboard.writeText(text);
    alert("Personalized improvement plan copied to clipboard!");
  };

  // Filtered students in analytics
  const filteredAnalyticsStudents = useMemo(() => {
    if (!analyticsData?.studentMistakeAnalysis) return [];
    if (!studentSearchFilter.trim()) return analyticsData.studentMistakeAnalysis;
    const q = studentSearchFilter.toLowerCase();
    return analyticsData.studentMistakeAnalysis.filter(
      (s) => s.studentName.toLowerCase().includes(q) || s.studentRoll.toLowerCase().includes(q)
    );
  }, [analyticsData, studentSearchFilter]);

  const activeStudentMl = useMemo(() => {
    if (!analyticsData?.studentMistakeAnalysis || !selectedStudentForMl) return null;
    return analyticsData.studentMistakeAnalysis.find((s) => s.studentId === selectedStudentForMl) || null;
  }, [analyticsData, selectedStudentForMl]);

  const filteredSubmissions = useMemo(() => {
    if (!submissionSearchFilter.trim()) return submissionsList;
    const q = submissionSearchFilter.toLowerCase();
    return submissionsList.filter(
      (s) =>
        s.studentName.toLowerCase().includes(q) ||
        (s.studentRoll && s.studentRoll.toLowerCase().includes(q))
    );
  }, [submissionsList, submissionSearchFilter]);

  return (
    <div className="space-y-6">
      {/* ─── TOP HEADER ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Examinations & Assessment Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create exams from Question Bank or manually, generate entry keys & share links, inspect student answers, and review ML mistake analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowInviteModal(true)}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
          >
            <KeyRound className="h-4 w-4 text-emerald-600" /> Create Class Invitation
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
          >
            <Plus className="h-4 w-4" /> Create New Examination
          </button>
        </div>
      </div>

      {/* ─── TABS ─── */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs font-semibold">
        <button
          onClick={() => setTab("assignments")}
          className={`px-3.5 py-1.5 rounded-lg transition ${
            tab === "assignments"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          Scheduled Examinations ({assignments.length})
        </button>
        <button
          onClick={() => setTab("invitations")}
          className={`px-3.5 py-1.5 rounded-lg transition ${
            tab === "invitations"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          Class Invitations ({invitations.length})
        </button>
        <button
          onClick={() => setTab("issues")}
          className={`px-3.5 py-1.5 rounded-lg transition ${
            tab === "issues"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          Question Challenges ({issues.length})
        </button>
      </div>

      {/* ─── TAB 1: SCHEDULED EXAMINATIONS ─── */}
      {tab === "assignments" && (
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
              <GraduationCap className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">No examinations created yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Create your first online examination with questions from the Question Bank, manual creation with solutions, or existing papers.
              </p>
              <button
                onClick={handleOpenCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                <Plus className="h-4 w-4" /> Create Examination
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {assignments.map((asgn) => {
                const origin = typeof window !== "undefined" ? window.location.origin : "";
                const shareLink = asgn.shareToken
                  ? `${origin}/student/exams/join/${asgn.shareToken}`
                  : `${origin}/student/exams/join/${asgn.id}`;

                return (
                  <div
                    key={asgn.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40">
                          {asgn.subjectName}
                        </span>
                        {asgn.resultsPublished ? (
                          <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Results Live
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-500">Unpublished</span>
                        )}
                      </div>

                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 line-clamp-1">
                        {asgn.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {asgn.className} {asgn.section ? `• Sec ${asgn.section}` : ""} • {asgn.durationMinutes} min
                      </p>

                      {/* Entry Key & Share Link Pills */}
                      <div className="mt-3.5 space-y-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs">
                        {/* Entry Key */}
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                            <KeyRound className="h-3.5 w-3.5 text-emerald-600" /> Entry Key:
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(asgn.entryKey || asgn.id, "key", asgn.id)}
                            className="font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-emerald-600 hover:border-emerald-500 flex items-center gap-1 transition"
                            title="Click to copy entry key"
                          >
                            <span>{asgn.entryKey || `KEY-${asgn.id.slice(-4)}`}</span>
                            {copiedKey === asgn.id ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3 text-slate-400" />
                            )}
                          </button>
                        </div>

                        {/* Share Link */}
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                            <Share2 className="h-3.5 w-3.5 text-blue-500" /> Share Link:
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(shareLink, "link", asgn.id)}
                            className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                          >
                            {copiedLink === asgn.id ? (
                              <span className="text-emerald-600 flex items-center gap-0.5 font-bold">
                                <Check className="h-3 w-3" /> Copied!
                              </span>
                            ) : (
                              <span className="flex items-center gap-0.5">
                                <Copy className="h-3 w-3" /> Copy Link
                              </span>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Stats Grid */}
                      <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 grid grid-cols-3 gap-2 text-center text-xs font-mono">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-sans">Attempts</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{asgn.totalAttempts}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-sans">Submitted</span>
                          <span className="font-bold text-emerald-600">{asgn.submittedCount}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-sans">Pending CQ</span>
                          <span className="font-bold text-amber-500">{asgn.pendingEvaluationCount}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      {/* Analytics & ML Insights Button */}
                      <button
                        onClick={() => handleOpenAnalytics(asgn)}
                        className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <BarChart2 className="h-3.5 w-3.5" />
                        <span>Analytics & ML Mistake Insights</span>
                      </button>

                      {/* Submissions & Answers */}
                      <button
                        onClick={() => handleOpenSubmissions(asgn)}
                        className="w-full py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                      >
                        <Eye className="h-3.5 w-3.5" /> View Submissions & Answers
                      </button>

                      {!asgn.resultsPublished && (
                        <button
                          onClick={() => handlePublishResults(asgn.id)}
                          className="w-full py-1.5 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border border-emerald-200 dark:border-emerald-800"
                        >
                          <Send className="h-3 w-3" /> Release / Publish Results
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 2: INVITATIONS ─── */}
      {tab === "invitations" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold">Class Enrollment Invitations</h2>
          <p className="text-xs text-slate-500">
            Share these unique invitation codes with students so they can enroll in their authorized class section.
          </p>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {invitations.map((inv) => (
              <div key={inv.id} className="py-3 flex items-center justify-between">
                <div>
                  <span className="text-sm font-mono font-bold text-emerald-600 tracking-wider">
                    {inv.code}
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {inv.institutionName} • {inv.className} ({inv.section}) • Session: {inv.academicSession}
                  </p>
                </div>
                <div className="text-xs font-mono text-slate-400">
                  {inv.usedCount}/{inv.maxUses} Used
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── TAB 3: QUESTION CHALLENGES ─── */}
      {tab === "issues" && (
        <div className="space-y-4">
          {issues.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-400">
              No student challenges submitted.
            </div>
          ) : (
            issues.map((iss) => (
              <div
                key={iss.id}
                className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold capitalize text-slate-900 dark:text-slate-100">
                      Reason: {iss.reason.replace(/_/g, " ")}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      Q: {iss.questionId}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">&quot;{iss.explanation}&quot;</p>
                  {iss.teacherResolutionNote && (
                    <p className="text-[11px] text-emerald-600">Decision: {iss.teacherResolutionNote}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setResolvingIssue(iss);
                      setResolutionNote(iss.teacherResolutionNote || "");
                    }}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold rounded-lg"
                  >
                    Resolve Challenge
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ─── MODAL 1: ANALYTICS & ML INSIGHTS ─── */}
      {activeAnalyticsAssignment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-slate-900 max-w-5xl w-full max-h-[92vh] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col space-y-5 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Brain className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-black text-lg text-slate-900 dark:text-white">
                      Exam Analytics & ML Mistake Diagnosis
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {activeAnalyticsAssignment.title} • {activeAnalyticsAssignment.subjectName} ({activeAnalyticsAssignment.className})
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveAnalyticsAssignment(null)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-1">
              {loadingAnalytics && (
                <div className="py-20 text-center space-y-3">
                  <RotateCw className="h-8 w-8 animate-spin text-emerald-600 mx-auto" />
                  <p className="text-xs font-semibold text-slate-500">
                    Computing Bayesian Knowledge Tracing & Question Error Analytics...
                  </p>
                </div>
              )}

              {!loadingAnalytics && analyticsData && (
                <>
                  {/* 1. Overview Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Participants</span>
                      <span className="text-xl font-black text-slate-900 dark:text-white mt-1 block">
                        {analyticsData.overview.submittedCount}
                        <span className="text-xs font-normal text-slate-400 ml-1">/ {analyticsData.overview.totalParticipants}</span>
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">Average Score</span>
                      <span className="text-xl font-black text-emerald-700 dark:text-emerald-300 mt-1 block">
                        {analyticsData.overview.avgScore}
                        <span className="text-xs font-normal text-slate-400 ml-1">/ {analyticsData.assignment.totalMarks}</span>
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-800/40">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">Pass Rate</span>
                      <span className="text-xl font-black text-blue-700 dark:text-blue-300 mt-1 block">
                        {analyticsData.overview.passRate}%
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200/60 dark:border-purple-800/40">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block">Highest Score</span>
                      <span className="text-xl font-black text-purple-700 dark:text-purple-300 mt-1 block">
                        {analyticsData.overview.highestScore}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-800/40">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block">Most Missed</span>
                      <span className="text-base font-black text-rose-700 dark:text-rose-300 mt-1 block truncate">
                        {analyticsData.mostMissedQuestions[0]
                          ? `Q${analyticsData.mostMissedQuestions[0].order} (${analyticsData.mostMissedQuestions[0].mistakePercentage}%)`
                          : "None"}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">Weakest Topic</span>
                      <span className="text-xs font-black text-amber-700 dark:text-amber-300 mt-1 block truncate" title={analyticsData.conceptWeaknesses[0]?.concept}>
                        {analyticsData.conceptWeaknesses[0]?.concept || "General"}
                      </span>
                    </div>
                  </div>

                  {/* 2. Graphical Details: Most Missed Questions Chart */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <TrendingDown className="h-4 w-4 text-rose-500" />
                          Questions Participants Made Mistakes on Most (ভুল হওয়া প্রশ্নসমূহের শতকরা হার)
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Ranked by error percentage across all student attempts. Hover to view mistake count and common wrong options chosen.
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">
                        {analyticsData.mostMissedQuestions.length} Questions
                      </span>
                    </div>

                    {isMounted && (
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={analyticsData.mostMissedQuestions.map((q) => ({
                              name: `Q${q.order}`,
                              fullTitle: q.title,
                              mistakePercentage: q.mistakePercentage,
                              correctPercentage: q.correctPercentage,
                              incorrectCount: q.incorrectCount,
                              answeredCount: q.answeredCount,
                              distractor: q.mostCommonDistractor
                            }))}
                            margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                            <YAxis unit="%" tick={{ fontSize: 11 }} domain={[0, 100]} />
                            <Tooltip
                              content={({ active, payload }: any) => {
                                if (active && payload && payload.length) {
                                  const data = payload[0].payload;
                                  return (
                                    <div className="bg-slate-900 text-white p-3 rounded-xl text-xs space-y-1 shadow-xl border border-slate-800 max-w-xs">
                                      <span className="font-bold text-emerald-400 block">{data.name}: {data.fullTitle}</span>
                                      <div className="text-[11px] text-slate-300">
                                        Mistake Rate: <strong className="text-rose-400">{data.mistakePercentage}%</strong> ({data.incorrectCount}/{data.answeredCount} students)
                                      </div>
                                      {data.distractor && (
                                        <div className="text-[10px] text-amber-300 pt-1 border-t border-slate-800">
                                          Common Error: {data.distractor}
                                        </div>
                                      )}
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Bar dataKey="mistakePercentage" name="Mistake Rate (%)" radius={[6, 6, 0, 0]}>
                              {analyticsData.mostMissedQuestions.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={
                                    entry.mistakePercentage >= 50
                                      ? "#ef4444"
                                      : entry.mistakePercentage >= 25
                                      ? "#f59e0b"
                                      : "#10b981"
                                  }
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  {/* 3. Graphical Details: Concept Weakness & Score Distribution (2 Columns) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Concept Weakness Chart */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Layers className="h-4 w-4 text-emerald-600" />
                        Curriculum Section & Concept Error Rate
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Error rates by curriculum section to prioritize classroom revision topics.
                      </p>

                      {isMounted && (
                        <div className="h-52 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={analyticsData.conceptWeaknesses.slice(0, 5)}
                              layout="vertical"
                              margin={{ top: 5, right: 15, left: 30, bottom: 5 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                              <XAxis type="number" unit="%" domain={[0, 100]} tick={{ fontSize: 10 }} />
                              <YAxis dataKey="concept" type="category" tick={{ fontSize: 10 }} width={80} />
                              <Tooltip
                                formatter={(val: any) => [`${val}% Error Rate`, "Curriculum Topic"]}
                              />
                              <Bar dataKey="errorRate" fill="#3b82f6" radius={[0, 6, 6, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    {/* Score Distribution Chart */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Trophy className="h-4 w-4 text-amber-500" />
                        Class Score Performance Distribution
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Student distribution across mastery bands based on total examination scores.
                      </p>

                      {isMounted && (
                        <div className="h-52 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={analyticsData.scoreDistribution}
                              margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                              <Tooltip />
                              <Bar dataKey="count" name="Students" radius={[6, 6, 0, 0]}>
                                {analyticsData.scoreDistribution.map((entry, index) => (
                                  <Cell key={`score-cell-${index}`} fill={entry.color} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 4. PER-STUDENT ML MISTAKE & PERSONALIZED IMPROVEMENT ENGINE */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-emerald-600" />
                          Individual Student Mistake & ML Improvement Recommendations
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Identifies which concepts each student struggled with and delivers targeted pedagogical actions.
                        </p>
                      </div>

                      {/* Search Student */}
                      <div className="relative w-full sm:w-56">
                        <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search student or roll..."
                          value={studentSearchFilter}
                          onChange={(e) => setStudentSearchFilter(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    {/* Student Selection Pills */}
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {filteredAnalyticsStudents.map((st) => (
                        <button
                          key={st.studentId}
                          onClick={() => setSelectedStudentForMl(st.studentId)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-2 border ${
                            selectedStudentForMl === st.studentId
                              ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm"
                              : "bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100"
                          }`}
                        >
                          <User className="h-3.5 w-3.5" />
                          <span>{st.studentName} (Roll: {st.studentRoll})</span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                              st.percentage >= 70 ? "text-emerald-500" : "text-rose-500"
                            }`}
                          >
                            {st.percentage}%
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Selected Student Drilldown Card */}
                    {activeStudentMl && (
                      <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50/20 dark:from-slate-950 dark:to-emerald-950/10 border border-slate-200 dark:border-slate-800 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/60 dark:border-slate-800">
                          <div>
                            <span className="text-xs font-black text-slate-900 dark:text-white">
                              {activeStudentMl.studentName} • Roll {activeStudentMl.studentRoll}
                            </span>
                            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                              <span>Total Score: <strong>{activeStudentMl.totalScore} / {activeStudentMl.maxPossibleScore}</strong> ({activeStudentMl.percentage}%)</span>
                              <span>•</span>
                              <span className="text-rose-600 dark:text-rose-400 font-semibold">
                                {activeStudentMl.mistakeCount} Mistake{activeStudentMl.mistakeCount !== 1 ? "s" : ""}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleCopyStudentStudyPlan(activeStudentMl)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm self-start sm:self-auto"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Copy Personalized Study Plan
                          </button>
                        </div>

                        {/* ML Concept Weakness Recommendations */}
                        <div className="space-y-2">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Lightbulb className="h-4 w-4 text-amber-500" />
                            Targeted Curriculum Sections Student Should Improve:
                          </h5>

                          {activeStudentMl.mlRecommendations.length === 0 ? (
                            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                              Great performance! Student answered all questions correctly with strong concept mastery.
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {activeStudentMl.mlRecommendations.map((rec, rIdx) => (
                                <div
                                  key={rIdx}
                                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-black text-slate-900 dark:text-white">
                                      {rec.concept}
                                    </span>
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                        rec.priority === "High Priority"
                                          ? "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300"
                                          : "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                                      }`}
                                    >
                                      {rec.priority} ({rec.mistakeCount} error{rec.mistakeCount > 1 ? "s" : ""})
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600 dark:text-slate-300">
                                    {rec.advice}
                                  </p>
                                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                                    Recommended Action: {rec.remediation}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Mistakes List */}
                        {activeStudentMl.mistakes.length > 0 && (
                          <div className="space-y-2 pt-2">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                              Questions Missed by {activeStudentMl.studentName}:
                            </h5>
                            <div className="space-y-2">
                              {activeStudentMl.mistakes.map((m, mIdx) => (
                                <div
                                  key={mIdx}
                                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                                >
                                  <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-start gap-2">
                                    <span className="text-rose-500 font-bold shrink-0">#{mIdx + 1}</span>
                                    <div className="flex-1">
                                      <MathRenderer text={m.questionTitle} />
                                    </div>
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                                      {m.chapterName}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                                    <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border border-rose-200/50">
                                      <strong>Student Answer:</strong> {m.studentAnswer}
                                    </div>
                                    <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200/50">
                                      <strong>Correct Solution:</strong> {m.correctAnswer}
                                    </div>
                                  </div>
                                  {m.explanation && (
                                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                                      <strong className="text-slate-800 dark:text-slate-200 block mb-0.5">Teacher Explanation / Solution:</strong>
                                      <MathRenderer text={m.explanation} />
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: SUBMISSIONS & ANSWERS VIEW ─── */}
      {activeSubmissionsAssignment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-slate-900 max-w-4xl w-full max-h-[88vh] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Student Answers: {activeSubmissionsAssignment.title}
                </h3>
                <span className="text-xs text-slate-500">
                  {activeSubmissionsAssignment.className} ({activeSubmissionsAssignment.section}) • Total Marks: {activeSubmissionsAssignment.totalMarks} • Pass: {activeSubmissionsAssignment.passMarks} • {submissionsList.length} Students
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative w-44 sm:w-56">
                  <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search roll or student..."
                    value={submissionSearchFilter}
                    onChange={(e) => setSubmissionSearchFilter(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <button
                  onClick={() => {
                    setActiveSubmissionsAssignment(null);
                    setSubmissionSearchFilter("");
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {loadingSubmissions ? (
                <div className="p-12 text-center text-xs text-slate-400">Loading student attempts...</div>
              ) : submissionsList.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-400">No attempts submitted yet for this examination.</div>
              ) : filteredSubmissions.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-400">No students matched &quot;{submissionSearchFilter}&quot;.</div>
              ) : (
                filteredSubmissions.map((sub) => (
                  <div key={sub.id} className="py-3.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{sub.studentName}</span>
                      <span className="ml-2 font-mono text-slate-400">Roll: {sub.studentRoll || "N/A"}</span>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Status: <strong className="capitalize">{sub.status}</strong> • Submitted: {sub.submittedAt ? new Date(sub.submittedAt).toLocaleTimeString() : "In progress"}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm">
                        {sub.totalScore}/{sub.maxPossibleScore} ({sub.percentage}%)
                      </span>
                      <button
                        onClick={() => handleOpenGrading(sub.id)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-sm"
                      >
                        <Eye className="h-3.5 w-3.5" /> Inspect Answers / Grade
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 3: STUDENT FULL ANSWER SHEET & GRADING ─── */}
      {activeAttemptForGrading && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-slate-900 max-w-3xl w-full max-h-[92vh] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Student Answer Sheet: {activeAttemptForGrading.studentName} (Roll: {activeAttemptForGrading.studentRoll || "N/A"})
                </h3>
                <span className="text-xs text-slate-500">
                  Total Score: {activeAttemptForGrading.totalScore}/{activeAttemptForGrading.maxPossibleScore} ({activeAttemptForGrading.percentage}%)
                </span>
              </div>
              <button onClick={() => setActiveAttemptForGrading(null)} className="p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {activeAttemptForGrading.questions?.map((q: any, idx: number) => {
                const resp = activeAttemptForGrading.responses?.find((r: any) => r.questionId === q.questionId);
                const isSubjective = q.type === "cq" || q.type === "both";
                const isCorrect = resp?.isCorrect === true || (resp?.marksAwarded !== undefined && resp.marksAwarded >= q.marks);

                return (
                  <div
                    key={q.questionId}
                    className={`p-4 rounded-2xl border space-y-2.5 text-xs ${
                      isSubjective
                        ? "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900"
                        : isCorrect
                        ? "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/20 dark:bg-emerald-950/10"
                        : "border-rose-200 dark:border-rose-800/60 bg-rose-50/20 dark:bg-rose-950/10"
                    }`}
                  >
                    <div className="flex justify-between font-bold">
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-slate-400">Q{idx + 1}.</span>
                        <div>
                          <MathRenderer text={q.title} />
                        </div>
                      </div>
                      <span className="font-mono text-slate-500 shrink-0 ml-2">
                        {resp?.marksAwarded ?? 0} / {q.marks} Marks
                      </span>
                    </div>

                    {/* MCQ Options with Student vs Correct Indicator */}
                    {q.type === "mcq" && q.options && (
                      <div className="space-y-1.5 pt-1">
                        {q.options.map((opt: any) => {
                          const isStudentSelected = resp?.selectedOptionId === opt.id;
                          const isCorrectOpt = q.correctOptionId === opt.id;

                          let bgClass = "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300";
                          if (isCorrectOpt) {
                            bgClass = "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold";
                          } else if (isStudentSelected && !isCorrectOpt) {
                            bgClass = "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200";
                          }

                          return (
                            <div key={opt.id} className={`p-2 rounded-xl border flex items-center justify-between text-xs ${bgClass}`}>
                              <div className="flex items-center gap-2">
                                <span className="font-bold font-mono">{opt.label || ""}.</span>
                                <MathRenderer text={opt.text} />
                              </div>
                              {isStudentSelected && (
                                <span className="text-[10px] font-bold uppercase text-rose-600 dark:text-rose-400">
                                  (Student Choice)
                                </span>
                              )}
                              {isCorrectOpt && (
                                <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                                  (Correct Answer)
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Subjective CQ Answers */}
                    {isSubjective && resp?.cqAnswers && (
                      <div className="space-y-2 pt-1">
                        {resp.cqAnswers.map((cq: any) => (
                          <div key={cq.partLabel} className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border text-xs">
                            <span className="font-bold block">Part ({cq.partLabel}) Student Answer:</span>
                            <p className="mt-1 text-slate-700 dark:text-slate-300">{cq.textAnswer || <em>No answer entered</em>}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Teacher Explanation & Solution */}
                    {q.explanation && (
                      <div className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400">
                        <strong className="text-slate-900 dark:text-slate-200 block mb-0.5">Solution & Explanation:</strong>
                        <MathRenderer text={q.explanation} />
                      </div>
                    )}

                    {/* Grading and Feedback Input */}
                    <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold">Award Marks:</label>
                        <input
                          type="number"
                          min={0}
                          max={q.marks}
                          value={gradingPayload[q.questionId]?.marks ?? 0}
                          onChange={(e) =>
                            setGradingPayload((prev) => ({
                              ...prev,
                              [q.questionId]: {
                                marks: Number(e.target.value),
                                feedback: prev[q.questionId]?.feedback || ""
                              }
                            }))
                          }
                          className="w-20 p-1.5 border rounded-lg text-xs font-mono font-bold"
                        />
                      </div>

                      <div className="flex-1 w-full">
                        <input
                          type="text"
                          placeholder="Teacher rubric remarks / feedback..."
                          value={gradingPayload[q.questionId]?.feedback || ""}
                          onChange={(e) =>
                            setGradingPayload((prev) => ({
                              ...prev,
                              [q.questionId]: {
                                marks: prev[q.questionId]?.marks ?? 0,
                                feedback: e.target.value
                              }
                            }))
                          }
                          className="w-full p-1.5 border rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setActiveAttemptForGrading(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold"
              >
                Close
              </button>
              <button
                onClick={handleSaveGrades}
                disabled={savingGrade}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                {savingGrade ? "Saving..." : "Save Evaluation Marks"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 4: FULL EXAM CREATOR (QUESTION BANK + MANUAL + PAPER) ─── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-slate-900 max-w-4xl w-full max-h-[92vh] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col space-y-4 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  Create & Schedule Examination
                </h3>
                <p className="text-xs text-slate-500">
                  Select questions from the Question Bank, add custom questions with solutions, or select an existing paper.
                </p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Creation Mode Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 text-xs font-bold shrink-0">
              <button
                type="button"
                onClick={() => setCreateMode("bank")}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  createMode === "bank"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Select from Question Bank</span>
              </button>

              <button
                type="button"
                onClick={() => setCreateMode("manual")}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  createMode === "manual"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Manual Create Question</span>
              </button>

              <button
                type="button"
                onClick={() => setCreateMode("paper")}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  createMode === "paper"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>From Existing Paper</span>
              </button>

              {createMode !== "paper" && (
                <span className="ml-auto text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                  {selectedQuestions.length} Questions Selected
                </span>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* Basic Details Section */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-3 text-xs">
                <div>
                  <label className="font-bold block mb-1">Examination Title <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    placeholder="e.g. Physics Chapter 3 Motion & Force Assessment"
                    className="w-full p-2.5 bg-white dark:bg-slate-950 border rounded-xl font-medium focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold block mb-1">Subject</label>
                    <input
                      type="text"
                      value={examSubject}
                      onChange={(e) => setExamSubject(e.target.value)}
                      className="w-full p-2 bg-white dark:bg-slate-950 border rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="font-bold block mb-1">Class</label>
                    <input
                      type="text"
                      value={examClass}
                      onChange={(e) => setExamClass(e.target.value)}
                      className="w-full p-2 bg-white dark:bg-slate-950 border rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="font-bold block mb-1">Section</label>
                    <input
                      type="text"
                      value={examSection}
                      onChange={(e) => setExamSection(e.target.value)}
                      className="w-full p-2 bg-white dark:bg-slate-950 border rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="font-bold block mb-1">Duration (Min)</label>
                    <input
                      type="number"
                      min={5}
                      max={240}
                      value={examDuration}
                      onChange={(e) => setExamDuration(Number(e.target.value))}
                      className="w-full p-2 bg-white dark:bg-slate-950 border rounded-xl font-mono"
                    />
                  </div>
                </div>

                {/* Entry Key Generation */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="font-bold block mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <KeyRound className="h-3.5 w-3.5 text-emerald-600" />
                        Entry Key / Passcode (শিক্ষার্থী প্রবেশের কোড)
                      </span>
                      <button
                        type="button"
                        onClick={generateNewKey}
                        className="text-[10px] text-emerald-600 hover:underline font-bold"
                      >
                        Auto Generate
                      </button>
                    </label>
                    <input
                      type="text"
                      value={entryKey}
                      onChange={(e) => setEntryKey(e.target.value.toUpperCase())}
                      placeholder="e.g. PHY-8291"
                      className="w-full p-2 bg-white dark:bg-slate-950 border rounded-xl font-mono font-bold uppercase tracking-wider text-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="font-bold block mb-1 flex items-center gap-1">
                      <Share2 className="h-3.5 w-3.5 text-blue-500" />
                      Direct Share Link Format
                    </label>
                    <div className="p-2 bg-white dark:bg-slate-950 border rounded-xl font-mono text-[11px] text-slate-500 truncate">
                      {typeof window !== "undefined" ? window.location.origin : ""}/student/exams/join/[Auto-Generated-Token]
                    </div>
                  </div>
                </div>
              </div>

              {/* MODE 1: QUESTION BANK SELECTOR */}
              {createMode === "bank" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="relative flex-1">
                      <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search questions by topic, formula, or text..."
                        value={bankSearch}
                        onChange={(e) => setBankSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={loadQuestionBank}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                    >
                      Refresh Bank
                    </button>
                  </div>

                  {loadingBank ? (
                    <div className="p-12 text-center text-xs text-slate-400">Loading Question Bank...</div>
                  ) : bankQuestions.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      No questions found for this subject. Try switching to Manual Create Question.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {bankQuestions
                        .filter((q) => !bankSearch.trim() || q.title?.toLowerCase().includes(bankSearch.toLowerCase()))
                        .map((q) => {
                          const isSelected = selectedQuestions.some((item) => item.id === q.id);
                          return (
                            <div
                              key={q.id}
                              onClick={() => handleToggleBankQuestion(q)}
                              className={`p-3 rounded-xl border text-xs cursor-pointer transition flex items-start gap-3 ${
                                isSelected
                                  ? "border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/20"
                                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                className="mt-1 rounded text-emerald-600 focus:ring-emerald-500"
                              />
                              <div className="flex-1 space-y-1">
                                <div className="font-semibold text-slate-900 dark:text-slate-100">
                                  <MathRenderer text={q.title} />
                                </div>
                                <div className="text-[10px] text-slate-500 flex items-center gap-2">
                                  <span>{q.type?.toUpperCase()}</span>
                                  <span>•</span>
                                  <span>{q.chapter || examSubject}</span>
                                  <span>•</span>
                                  <span>{q.marks || 1} Mark</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}

              {/* MODE 2: MANUAL QUESTION CREATOR */}
              {createMode === "manual" && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Plus className="h-4 w-4 text-emerald-600" />
                    Add Custom Question to Exam
                  </h4>

                  <div>
                    <label className="font-bold block mb-1">Question Title / Stem (প্রশ্ন) <span className="text-rose-500">*</span></label>
                    <textarea
                      rows={2}
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      placeholder="e.g. What is the acceleration of a 5kg mass experiencing 20N net force?"
                      className="w-full p-2.5 border rounded-xl bg-slate-50 dark:bg-slate-950"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold block mb-1">Question Type</label>
                      <select
                        value={manualType}
                        onChange={(e) => setManualType(e.target.value as any)}
                        className="w-full p-2 border rounded-xl bg-slate-50 dark:bg-slate-950"
                      >
                        <option value="mcq">Multiple Choice (MCQ)</option>
                        <option value="cq">Creative Question (CQ)</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold block mb-1">Marks</label>
                      <input
                        type="number"
                        min={1}
                        value={manualMarks}
                        onChange={(e) => setManualMarks(Number(e.target.value))}
                        className="w-full p-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono"
                      />
                    </div>

                    <div>
                      <label className="font-bold block mb-1">Section / Concept</label>
                      <input
                        type="text"
                        placeholder="e.g. Newton's 2nd Law"
                        value={manualChapter}
                        onChange={(e) => setManualChapter(e.target.value)}
                        className="w-full p-2 border rounded-xl bg-slate-50 dark:bg-slate-950"
                      />
                    </div>
                  </div>

                  {/* Options (if MCQ) */}
                  {manualType === "mcq" && (
                    <div className="space-y-2 pt-1">
                      <label className="font-bold block">
                        MCQ Options (Select the radio button for the correct solution):
                      </label>
                      {manualOptions.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="correctOption"
                            checked={manualCorrectIndex === idx}
                            onChange={() => setManualCorrectIndex(idx)}
                            className="text-emerald-600 focus:ring-emerald-500"
                            title="Mark as correct answer"
                          />
                          <span className="font-mono font-bold text-xs w-4">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const newOpts = [...manualOptions];
                              newOpts[idx] = e.target.value;
                              setManualOptions(newOpts);
                            }}
                            className="flex-1 p-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Solution and Explanation (Optional) */}
                  <div>
                    <label className="font-bold block mb-1 flex items-center justify-between">
                      <span>Solution and Explanation (Optional - শিক্ষক প্রদত্ত সমাধান ও ব্যাখ্যা)</span>
                      <span className="text-[10px] text-slate-400">Shown to students upon review</span>
                    </label>
                    <textarea
                      rows={2}
                      value={manualExplanation}
                      onChange={(e) => setManualExplanation(e.target.value)}
                      placeholder="e.g. Using F = ma, a = F / m = 20 / 5 = 4 m/s²."
                      className="w-full p-2.5 border rounded-xl bg-slate-50 dark:bg-slate-950"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddManualQuestion}
                    className="w-full py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" /> Add Question to Examination
                  </button>
                </div>
              )}

              {/* MODE 3: EXISTING PAPER */}
              {createMode === "paper" && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <label className="font-bold block mb-1">Select Previously Created Question Paper</label>
                  <select
                    value={selectedPaperId}
                    onChange={(e) => {
                      setSelectedPaperId(e.target.value);
                      const p = papers.find((item) => item.id === e.target.value);
                      if (p) {
                        setExamTitle(p.name);
                        setExamSubject(p.subject);
                        setExamClass(p.className);
                      }
                    }}
                    className="w-full p-2.5 border rounded-xl bg-slate-50 dark:bg-slate-950 text-xs"
                  >
                    {papers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.subject} • {p.className} • {p.totalMarks} Marks)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Selected Questions Cart Summary (if bank or manual) */}
              {createMode !== "paper" && selectedQuestions.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                    <span>Selected Questions for this Exam ({selectedQuestions.length})</span>
                    <span className="font-mono text-emerald-600">
                      Total Marks: {selectedQuestions.reduce((s, q) => s + (q.marks || 1), 0)}
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {selectedQuestions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="p-2 rounded-xl bg-white dark:bg-slate-900 border flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="font-mono font-bold text-slate-400">#{idx + 1}</span>
                          <span className="truncate">{q.title}</span>
                          <span className="text-[10px] text-slate-400">({q.marks} mark)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSelectedQuestion(q.id)}
                          className="p-1 text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5 shrink-0 text-xs">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateAssignment}
                disabled={creatingAssignment}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-md shadow-emerald-600/20"
              >
                {creatingAssignment ? "Scheduling Examination..." : "Schedule Examination Now"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 5: CREATE INVITATION CODE ─── */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b">
              <h3 className="font-bold text-base">Create Student Enrollment Code</h3>
              <button onClick={() => setShowInviteModal(false)} className="p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvitation} className="space-y-3">
              <div>
                <label className="font-bold block mb-1">Institution Name</label>
                <input
                  type="text"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  className="w-full p-2.5 border rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Class</label>
                  <input
                    type="text"
                    value={invClass}
                    onChange={(e) => setInvClass(e.target.value)}
                    className="w-full p-2.5 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Section</label>
                  <input
                    type="text"
                    value={invSection}
                    onChange={(e) => setInvSection(e.target.value)}
                    className="w-full p-2.5 border rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 bg-slate-100 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingInvite}
                  className="px-5 py-2 bg-emerald-600 text-white rounded-lg font-bold"
                >
                  {creatingInvite ? "Generating..." : "Generate Code"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 6: RESOLVE CHALLENGE MODAL ─── */}
      {resolvingIssue && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 border shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base">Resolve Question Challenge</h3>
            <div className="space-y-3">
              <div>
                <label className="font-bold block mb-1">Status</label>
                <select
                  value={resolutionStatus}
                  onChange={(e) => setResolutionStatus(e.target.value as any)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="resolved">Resolved</option>
                  <option value="accepted">Accepted (Valid Challenge)</option>
                  <option value="rejected">Rejected (Question Valid as Written)</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Teacher Review Note</label>
                <textarea
                  rows={3}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Explain resolution decision to the student..."
                  className="w-full p-2.5 border rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setResolvingIssue(null)}
                  className="px-4 py-2 bg-slate-100 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveIssueResolution}
                  disabled={savingResolution || !resolutionNote.trim()}
                  className="px-5 py-2 bg-emerald-600 text-white rounded-lg font-bold"
                >
                  {savingResolution ? "Saving..." : "Save Resolution"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
