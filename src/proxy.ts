import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/jwt";

const AUTH_ROUTES = ["/auth/login", "/auth/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;
  let isAuthenticated = false;

  if (token) {
    try {
      verifyToken(token);
      isAuthenticated = true;
    } catch {
      // A stale or invalid cookie should not block login or registration.
    }
  }

  // Protected: /resume/overview, /resume/my-resumes, /resume/create, /resume/ai-tools, /resume/[resumeId]*
  // Note: /resume itself is public (shows guest overview if unauthenticated, full dashboard if authenticated).
  const isProtectedResumeRoute =
    pathname.startsWith("/resume/") && pathname !== "/resume/";

  if (isProtectedResumeRoute && !isAuthenticated) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    if (token) response.cookies.set("token", "", { httpOnly: true, path: "/", maxAge: 0 });
    return response;
  }

  if (AUTH_ROUTES.includes(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL("/resume", request.url));
  }

  const response = NextResponse.next();
  if (token && !isAuthenticated) {
    response.cookies.set("token", "", { httpOnly: true, path: "/", maxAge: 0 });
  }
  return response;
}

export const config = {
  matcher: ["/resume/:path+", "/auth/login", "/auth/register"],
};
