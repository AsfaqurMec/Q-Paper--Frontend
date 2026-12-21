"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Building,
  CheckCircle2,
  Copy,
  GraduationCap,
  KeyRound,
  RotateCw,
  Save,
  Share2,
  ShieldCheck,
  Trophy,
  User
} from "lucide-react";
import { clientApi } from "@/lib/client-api";
import type { GuardianDigestData, StudentProfile } from "@/lib/api-types";

const AVAILABLE_SUBJECTS = [
  { id: "physics", label: "Physics" },
  { id: "math", label: "Mathematics" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "ict", label: "ICT" },
  { id: "english", label: "English" },
  { id: "bangla", label: "বাংলা" }
];

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [invitationCode, setInvitationCode] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [phone, setPhone] = useState("");
  const [studentRoll, setStudentRoll] = useState("");
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(false);
  const [enrolledSubjects, setEnrolledSubjects] = useState<string[]>([]);
  const [digest, setDigest] = useState<GuardianDigestData | null>(null);
  const [copiedLang, setCopiedLang] = useState<"en" | "bn" | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    Promise.all([
      clientApi.studentGetProfile(),
      clientApi.studentGuardianDigest().catch(() => null)
    ])
      .then(([data, digestData]) => {
        setProfile(data);
        setGuardianName(data.guardianName || "");
        setGuardianPhone(data.guardianPhone || "");
        setPhone(data.phone || "");
        setStudentRoll(data.studentRoll || "");
        setLeaderboardOptIn(Boolean(data.leaderboardOptIn));
        setEnrolledSubjects(data.enrolledSubjects || []);
        setDigest(digestData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitationCode.trim()) return;
    setEnrolling(true);
    setEnrollMsg(null);
    try {
      const res = await clientApi.studentEnroll(invitationCode);
      setEnrollMsg({ type: "success", text: res.message });
      setInvitationCode("");
      // Refresh profile
      const updated = await clientApi.studentGetProfile();
      setProfile(updated);
    } catch (err: any) {
      setEnrollMsg({ type: "error", text: err.message || "Failed to redeem invitation code." });
    } finally {
      setEnrolling(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await clientApi.studentUpdateProfile({
        guardianName,
        guardianPhone,
        phone,
        studentRoll: profile?.studentRoll ? undefined : studentRoll,
        leaderboardOptIn,
        enrolledSubjects
      });
      setProfile(updated);
      clientApi.studentGuardianDigest().then(setDigest).catch(() => {});
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err: any) {
      alert(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Student Academic Profile</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage your institution enrollment, academic roll, and personal details.
        </p>
      </div>

      {/* ─── 1. INSTITUTION INVITATION ENROLLMENT ─── */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Join School / Coaching Center
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter the enrollment invitation code provided by your teacher.
            </p>
          </div>
        </div>

        <form onSubmit={handleEnroll} className="flex flex-col sm:flex-row gap-3 pt-2">
          <input
            type="text"
            placeholder="e.g. SSC-A-7F9K2"
            value={invitationCode}
            onChange={(e) => setInvitationCode(e.target.value.toUpperCase())}
            className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold tracking-wider uppercase focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={enrolling || !invitationCode.trim()}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
          >
            {enrolling ? <RotateCw className="h-4 w-4 animate-spin" /> : <GraduationCap className="h-4 w-4" />}
            <span>Enroll in Class</span>
          </button>
        </form>

        {enrollMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
              enrollMsg.type === "success"
                ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
            }`}
          >
            {enrollMsg.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
            <span>{enrollMsg.text}</span>
          </div>
        )}
      </section>

      {/* ─── 2. ACADEMIC IDENTITY (INSTITUTION-CONTROLLED) ─── */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Building className="h-4 w-4 text-emerald-600" /> Current Academic Context
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40">
            <span className="text-[11px] text-slate-400 block font-medium">Institution</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
              {profile?.institutionName || "Not Enrolled"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40">
            <span className="text-[11px] text-slate-400 block font-medium">Class & Section</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
              {profile?.className || "Independent"} {profile?.section ? `• Sec ${profile.section}` : ""}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40">
            <span className="text-[11px] text-slate-400 block font-medium">Academic Roll</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 block font-mono">
              {profile?.studentRoll || "Not assigned"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40">
            <span className="text-[11px] text-slate-400 block font-medium">Academic Session</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 block font-mono">
              {profile?.academicSession || "2024-2025"}
            </span>
          </div>
        </div>

        {/* Enrollment History */}
        {profile?.enrollments && profile.enrollments.length > 0 && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400">Enrollment History:</h4>
            <div className="space-y-1.5">
              {profile.enrollments.map((enr) => (
                <div key={enr.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-xs flex justify-between">
                  <span>
                    {enr.institutionName} • {enr.className} ({enr.section})
                  </span>
                  <span className="font-mono text-slate-400">{new Date(enr.enrolledAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ─── 3. PERMITTED PERSONAL DETAILS ─── */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <User className="h-4 w-4 text-emerald-600" /> Personal & Guardian Information
        </h2>

        <form onSubmit={handleSaveProfile} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
              <input
                type="text"
                disabled
                value={profile?.name || ""}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs cursor-not-allowed opacity-75"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
              <input
                type="email"
                disabled
                value={profile?.email || ""}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs cursor-not-allowed opacity-75"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Student Phone</label>
              <input
                type="text"
                placeholder="+880 1700..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {!profile?.studentRoll && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Student Roll / ID</label>
                <input
                  type="text"
                  placeholder="e.g. 1024"
                  value={studentRoll}
                  onChange={(e) => setStudentRoll(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Guardian Name</label>
              <input
                type="text"
                placeholder="Parent or Guardian Name"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Guardian Phone</label>
              <input
                type="text"
                placeholder="+880 1..."
                value={guardianPhone}
                onChange={(e) => setGuardianPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
                <BookOpen className="h-3.5 w-3.5 text-emerald-600" /> Active Subjects (Scopes Readiness &amp; Simulator)
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SUBJECTS.map((sub) => {
                  const selected = enrolledSubjects.some((s) => s.toLowerCase() === sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setEnrolledSubjects((prev) =>
                          prev.some((s) => s.toLowerCase() === sub.id)
                            ? prev.filter((s) => s.toLowerCase() !== sub.id)
                            : [...prev, sub.id]
                        );
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        selected
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 cursor-pointer">
              <input
                type="checkbox"
                checked={leaderboardOptIn}
                onChange={(e) => setLeaderboardOptIn(e.target.checked)}
                className="mt-0.5 rounded border-indigo-400 text-indigo-600 focus:ring-indigo-500"
              />
              <div className="text-xs">
                <span className="font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-indigo-600" /> Opt in to Anonymized Batch Percentile
                </span>
                <span className="text-slate-600 dark:text-slate-400 block mt-0.5">
                  Compare your exam percentile against opted-in classmates without revealing your name or roll to peers.
                </span>
              </div>
            </label>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            {saveSuccess && (
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" /> Profile saved successfully
              </span>
            )}
            <div className="ml-auto">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
              >
                {saving ? <RotateCw className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* ─── 4. GUARDIAN WEEKLY PROGRESS DIGEST ─── */}
      {digest && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Guardian Weekly Progress Digest
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Shareable 7-day learning summary for {digest.guardianName} {digest.guardianPhone ? `(${digest.guardianPhone})` : ""}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
              <span className="text-[11px] text-slate-400 block">7-Day Solved</span>
              <span className="text-base font-black">{digest.weeklyQuestionsSolved} Qs</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
              <span className="text-[11px] text-slate-400 block">Accuracy</span>
              <span className="text-base font-black">{digest.weeklyAccuracyPercent}%</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
              <span className="text-[11px] text-slate-400 block">Board Projection</span>
              <span className="text-base font-black text-emerald-600">{digest.projectedBoardScore}% ({digest.projectedGrade})</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
              <span className="text-[11px] text-slate-400 block">FSRS Retention</span>
              <span className="text-base font-black">{digest.averageRetentionPercent}%</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-2">
            <p>{digest.shareableTextEn}</p>
            <p className="text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700 pt-2">
              {digest.shareableTextBn}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(digest.shareableTextEn);
                setCopiedLang("en");
                setTimeout(() => setCopiedLang(null), 2000);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copiedLang === "en" ? "Copied!" : "Copy English Summary"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(digest.shareableTextBn);
                setCopiedLang("bn");
                setTimeout(() => setCopiedLang(null), 2000);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copiedLang === "bn" ? "কপি হয়েছে!" : "Copy বাংলা Summary"}</span>
            </button>
            <a
              href={`https://wa.me/${(digest.guardianPhone || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(digest.shareableTextBn)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition ml-auto"
            >
              <Share2 className="h-3.5 w-3.5" /> Share via WhatsApp
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
