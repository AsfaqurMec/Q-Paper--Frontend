"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import {
  Archive,
  BarChart3,
  Bell,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  CreditCard,
  FilePlus2,
  GitFork,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutDashboard,
  LifeBuoy,
  Link2,
  ListChecks,
  Menu,
  MessageSquareText,
  Moon,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Target,
  User,
  Users,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";
import { cn } from "@/lib/utils";
import type { UserSession } from "@/lib/api-types";
import { useEffect, useState } from "react";
import Image from "next/image";
import logo from "../public/logo.png";
import logosmall from "../public/logo-small.png";

type NavItem = { href: Route; label: string; icon: any; badge?: string };

// 1. TEACHER NAVIGATION (Default for teachers and standard educators)
const teacherNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/papers/new", label: "Create Paper", icon: FilePlus2 },
  { href: "/dashboard/exams" as Route, label: "Student Exams & Grading", icon: GraduationCap, badge: "Live" },
  { href: "/dashboard/my-questions", label: "My Questions", icon: ListChecks },
  { href: "/dashboard/question-bank", label: "Question Bank", icon: BookOpenCheck },
  { href: "/dashboard/share", label: "Share Links", icon: Link2 },
  { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/support", label: "Support Desk", icon: MessageSquareText }
];

// 2. ADMIN NAVIGATION (Platform & Institution Control)
const adminNav: NavItem[] = [
  { href: "/admin", label: "Admin Overview", icon: ShieldCheck },
  { href: "/admin/users", label: "User & Role Management", icon: Users },
  { href: "/admin/curriculum", label: "Curriculum Taxonomy", icon: BookOpenCheck },
  { href: "/dashboard/exams" as Route, label: "Exam Operations", icon: GraduationCap, badge: "Admin" },
  { href: "/dashboard/question-bank", label: "Question Bank Studio", icon: ListChecks },
  { href: "/dashboard/papers/new", label: "Create Question Paper", icon: FilePlus2 },
  { href: "/dashboard/support", label: "Support Tickets", icon: MessageSquareText },
  { href: "/dashboard/profile", label: "Admin Profile", icon: User }
];

// 3. STUDENT NAVIGATION (Dedicated Learner Studio)
const studentNav: NavItem[] = [
  { href: "/student/dashboard" as Route, label: "Learner Dashboard", icon: Home },
  { href: "/student/exams" as Route, label: "My Examinations", icon: ClipboardList, badge: "CBT" },
  { href: "/student/practice" as Route, label: "Practice Lab", icon: Target },
  { href: "/student/knowledge-graph" as Route, label: "Knowledge Graph (DAG)", icon: GitFork, badge: "AI" },
  { href: "/student/mistake-vault" as Route, label: "Smart Mistake Vault", icon: Archive, badge: "Spaced" },
  { href: "/student/roadmap" as Route, label: "7-Day Revision Roadmap", icon: Compass, badge: "Sprint" },
  { href: "/student/simulator" as Route, label: "Score Simulator", icon: Sliders, badge: "What-If" },
  { href: "/student/learning-profile" as Route, label: "Learning DNA (BKT)", icon: BookOpenCheck },
  { href: "/student/misconceptions" as Route, label: "Concept Traps", icon: Sparkles },
  { href: "/student/issues" as Route, label: "Question Challenges", icon: HelpCircle },
  { href: "/student/profile" as Route, label: "Student Profile", icon: User },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/support", label: "Support Desk", icon: MessageSquareText }
];

export function AppShell({ children, user }: { children: React.ReactNode; user: UserSession }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Sync dark theme on mount
  useEffect(() => {
    const isDarkMode =
      document.documentElement.classList.contains("dark") ||
      localStorage.getItem("theme") === "dark" ||
      (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    }
  }, []);

  function toggleDarkMode() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }

  // Close drawer on path change
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Handle ESC key for drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Lock body scroll when drawer is open on mobile
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const visibleNav = user.role === "admin"
    ? adminNav
    : user.role === "student"
      ? studentNav
      : teacherNav;

  const homeHref = (user.role === "student"
    ? "/student/dashboard"
    : user.role === "admin"
      ? "/admin"
      : "/dashboard") as Route;

  const profileHref = (user.role === "student" ? "/student/profile" : "/dashboard/profile") as Route;

  // Distraction-free exam room: hide sidebars and header during live testing
  if (pathname.includes("/take")) {
    return (
      <main id="app-main-content" className="h-[100dvh] w-full overflow-y-auto bg-background">
        {children}
      </main>
    );
  }

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background">
      {/* ======================================================== */}
      {/* MOBILE DRAWER BACKDROP & DRAWER ASIDE                     */}
      {/* ======================================================== */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="mobile-navigation-drawer"
        aria-label="Mobile Navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col h-full max-h-[100dvh] w-72 sm:w-80 max-w-[85vw] border-r border-border bg-card shadow-2xl overflow-hidden transition-transform duration-300 ease-in-out lg:hidden",
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Drawer Header: Fixed at top */}
        <div className="flex h-14 sm:h-16 shrink-0 items-center justify-between border-b border-border px-4 bg-card">
          <Link href={homeHref} onClick={() => setDrawerOpen(false)} className="flex items-center gap-2">
            <Image src={logo} alt="Q-Paper logo" className="h-7 w-auto object-contain" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close drawer"
            onClick={() => setDrawerOpen(false)}
            className="h-8 w-8 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Drawer Navigation Links: ONLY this section is scrollable */}
        <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar px-3 py-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                item.href !== "/admin" &&
                item.href !== "/student/dashboard" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.badge && (
                  <span className={cn(
                    "ml-auto shrink-0 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider shadow-2xs",
                    active && "ring-1 ring-white/50"
                  )}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Drawer Footer / User Information & Support: Fixed at bottom */}
        <div className="shrink-0 border-t border-border p-3 space-y-2.5 bg-card">
          <Link
            href={profileHref}
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 p-2 text-xs transition hover:border-primary/50"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs ring-1 ring-primary/20">
              {(user.name || user.email || "U").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-foreground leading-tight">{user.name ?? user.email}</p>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground capitalize mt-0.5">
                <span>{user.role}</span>
                <span>·</span>
                <span className="font-semibold text-primary">{user.plan.toUpperCase()}</span>
              </div>
            </div>
          </Link>

          <div className="flex items-center justify-between gap-2 pt-1">
            <Link
              href="/dashboard/support"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition"
            >
              <LifeBuoy className="h-3.5 w-3.5 text-primary" />
              <span>সহায়তা ডেস্ক</span>
            </Link>
            <LogoutButton showTextOnMobile />
          </div>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* DESKTOP SIDEBAR (lg:flex)                                 */}
      {/* ======================================================== */}
      <aside
        className={cn(
          "hidden border-r border-border bg-card px-3 py-4 lg:flex lg:flex-col h-full shrink-0 overflow-hidden transition-all duration-300 z-30",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="w-full flex justify-end shrink-0">
          <Button
            variant="ghost"
            size="icon"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((value) => !value)}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2 mt-1 shrink-0">
          <Link href={homeHref} className={cn("flex items-center gap-3 px-2", collapsed && "justify-center w-full")}>
            {collapsed ? (
              <Image src={logosmall} alt="Q-Paper logo" className="h-8 w-8 object-contain" />
            ) : (
              <Image src={logo} alt="Q-Paper logo" className="h-8 w-auto object-contain" priority />
            )}
          </Link>
        </div>

        <nav className="mt-4 flex-1 min-h-0 space-y-1 overflow-y-auto overscroll-contain custom-scrollbar pr-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                item.href !== "/admin" &&
                item.href !== "/student/dashboard" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground",
                  collapsed && "justify-center px-0",
                  active && "bg-accent text-accent-foreground font-semibold"
                )}
                title={collapsed ? (item.badge ? `${item.label} (${item.badge})` : item.label) : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className={cn(collapsed && "hidden", "truncate")}>{item.label}</span>
                {item.badge && !collapsed && (
                  <span className="ml-auto shrink-0 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider shadow-2xs">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className={cn("mt-auto pt-3 shrink-0", collapsed && "hidden")}>
          <div className="rounded-lg border border-border bg-background p-3.5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {user.role === "student" ? (
                <>
                  <Sparkles className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Learner Studio</span>
                </>
              ) : user.role === "admin" ? (
                <>
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                  <span>Platform Control</span>
                </>
              ) : (
                <>
                  <LifeBuoy className="h-4 w-4 text-primary shrink-0" />
                  <span>Priority Support</span>
                </>
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground leading-normal">
              {user.role === "student"
                ? "BKT নলেজ ট্র্যাকিং ও কনসেপ্ট ট্র্যাপ অ্যানালিটিক্স সক্রিয়।"
                : user.role === "admin"
                  ? "সিস্টেম রোল, কারিকুলাম ও প্রশ্ন ব্যাংক নিয়ন্ত্রিত।"
                  : "৩,৫০০+ প্রশ্ন ব্যাংক ও ওএমআর ৪-সেট প্রশ্ন সহায়তা প্রস্তুত।"}
            </p>
          </div>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* MAIN WRAPPER & RESPONSIVE HEADER                          */}
      {/* ======================================================== */}
      <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
        <header className="shrink-0 relative z-10 flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-3 border-b border-border bg-background px-2.5 sm:px-4 md:px-6">
          {/* Left section: Hamburger Button + Mobile Brand */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open menu drawer"
              onClick={() => setDrawerOpen(true)}
              className="h-8 w-8 sm:h-9 sm:w-9 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Link href={homeHref} className="flex items-center gap-1.5 lg:hidden" title="Q-Paper Studio">
              <Image src={logosmall} alt="Logo" className="h-7 w-7 object-contain" />
            </Link>
          </div>

          {/* Center section: Search Bar */}
          <div className="relative flex flex-1 max-w-xs sm:max-w-md items-center min-w-0">
            <Search className="absolute left-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              placeholder="Search papers, questions..."
              aria-label="Search"
              className="h-8 sm:h-9 w-full rounded-md border border-input bg-card/80 pl-8 pr-2.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-card transition"
            />
          </div>

          {/* Right section: Theme, Plan, Profile, Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleDarkMode}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="h-8 w-8 sm:h-9 sm:w-9 text-muted-foreground hover:text-foreground"
              title={isDark ? "Light mode" : "Dark mode"}
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4" />}
            </Button>

            {user.role === "student" ? (
              <span className="hidden xs:inline-flex items-center gap-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-semibold">
                <GraduationCap className="h-3 w-3 hidden sm:inline" />
                <span>STUDENT</span>
              </span>
            ) : user.role === "admin" ? (
              <span className="hidden xs:inline-flex items-center gap-1 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-semibold">
                <ShieldCheck className="h-3 w-3 hidden sm:inline" />
                <span>ADMIN</span>
              </span>
            ) : (
              <Link
                href="/dashboard/subscription"
                className="hidden xs:inline-flex items-center gap-1 rounded-md bg-secondary px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-secondary-foreground hover:bg-secondary/80 transition"
                title="Current Package"
              >
                <BarChart3 className="h-3 w-3 hidden sm:inline" />
                <span>{user.plan.toUpperCase()}</span>
              </Link>
            )}

            <Link
              href={profileHref}
              className="flex items-center gap-1.5 rounded-lg border border-transparent p-0.5 sm:px-2 sm:py-1 text-xs transition-colors hover:border-border hover:bg-muted/50"
              title="View & Edit Profile"
            >
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs ring-1 ring-primary/20 shrink-0">
                {(user.name || user.email || "U").charAt(0).toUpperCase()}
              </div>
              <div className="hidden text-left md:block min-w-0">
                <p className="font-semibold text-foreground leading-tight truncate max-w-[110px]">
                  {user.name ?? user.email}
                </p>
                <p className="text-[10px] text-muted-foreground capitalize leading-tight">{user.role}</p>
              </div>
            </Link>

            <LogoutButton />
          </div>
        </header>

        {/* Main Content: ONLY this container scrolls */}
        <main id="app-main-content" className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar px-2.5 sm:px-4 md:px-6 py-4 sm:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
