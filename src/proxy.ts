import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_ROUTES = ["/auth/login", "/auth/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;

  // Protected: /resume/[resumeId] and all nested builder/preview/ai-tools routes
  // Note: /resume itself (the dashboard) is intentionally public.
  const isProtectedResumeRoute =
    pathname.startsWith("/resume/") && pathname !== "/resume/";

  if (isProtectedResumeRoute && !token) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If already logged in, redirect away from /auth/login and /auth/register to /resume
  if (AUTH_ROUTES.includes(pathname) && token) {
    return NextResponse.redirect(new URL("/resume", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/resume/:path+", "/auth/login", "/auth/register"],
};
