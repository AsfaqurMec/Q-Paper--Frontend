import { NextResponse, type NextRequest } from "next/server";

const ACCESS_COOKIE = "examcraft_access";
const USER_COOKIE = "examcraft_user";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  const rawUser = request.cookies.get(USER_COOKIE)?.value;

  let user: any = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser);
    } catch {}
  }

  // 1. Enforce authentication on all protected route groups (except public exam join routes)
  const isPublicJoinRoute = pathname.startsWith("/student/exams/join") || pathname.startsWith("/exam");

  if (!isPublicJoinRoute && (pathname.startsWith("/dashboard") || pathname.startsWith("/admin") || pathname.startsWith("/student")) && !token) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    const fullNext = request.nextUrl.search ? `${pathname}${request.nextUrl.search}` : pathname;
    url.searchParams.set("next", fullNext);
    return NextResponse.redirect(url);
  }

  // 2. Redirect logged-in users away from /login and /register
  if ((pathname === "/login" || pathname === "/register") && token) {
    const next = request.nextUrl.searchParams.get("next");
    if (next && next.startsWith("/")) {
      return NextResponse.redirect(new URL(next, request.url));
    }
    if (user?.role === "student") {
      return NextResponse.redirect(new URL("/student/dashboard", request.url));
    }
    if (user?.role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 3. Admin-only routes
  if (pathname.startsWith("/admin")) {
    if (user?.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // 4. Student-only routes (/student/*)
  if (pathname.startsWith("/student") && !isPublicJoinRoute) {
    if (user && user.role !== "student" && user.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // 5. If a student visits teacher-only /dashboard routes, redirect to student counterparts
  if (user?.role === "student") {
    if (pathname === "/dashboard" || pathname === "/dashboard/") {
      return NextResponse.redirect(new URL("/student/dashboard", request.url));
    }
    if (pathname === "/dashboard/exams" || pathname.startsWith("/dashboard/exams/")) {
      return NextResponse.redirect(new URL("/student/exams", request.url));
    }
    if (pathname === "/dashboard/profile") {
      return NextResponse.redirect(new URL("/student/profile", request.url));
    }
    if (
      pathname.startsWith("/dashboard/papers") ||
      pathname.startsWith("/dashboard/my-questions") ||
      pathname.startsWith("/dashboard/question-bank") ||
      pathname.startsWith("/dashboard/share") ||
      pathname.startsWith("/dashboard/subscription")
    ) {
      return NextResponse.redirect(new URL("/student/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/student/:path*", "/login", "/register"]
};
