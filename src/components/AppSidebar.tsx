"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sparkles,
  LayoutDashboard,
  FolderOpen,
  PlusCircle,
  LogOut,
  LogIn,
  UserPlus,
  Menu,
  X,
} from "lucide-react";
import { AuthUser, getMeApi, logoutApi } from "@/apis/auth.api";

interface AppSidebarProps {
  activeSection?: "overview" | "resumes" | "editor" | "ai-tools";
  resumeId?: string;
  onCreateNew?: () => void;
  user?: AuthUser | null;
  onLogout?: () => void;
}

export default function AppSidebar({
  activeSection,
  resumeId,
  onCreateNew,
  user: controlledUser,
  onLogout,
}: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [fetchedUser, setFetchedUser] = useState<AuthUser | null>(null);

  const isControlled = controlledUser !== undefined;
  const user = isControlled ? controlledUser : fetchedUser;

  useEffect(() => {
    if (isControlled) return;
    let active = true;
    getMeApi()
      .then((res) => {
        if (active) setFetchedUser(res.authenticated ? res.user : null);
      })
      .catch(() => {
        if (active) setFetchedUser(null);
      });
    return () => {
      active = false;
    };
  }, [isControlled]);

  const current =
    activeSection ||
    (pathname.includes("/ai-tools")
      ? "ai-tools"
      : pathname.match(/^\/resume\/[^/]+/)
        ? "editor"
        : "overview");

  const handleLogout = async () => {
    try {
      await logoutApi();
      if (!isControlled) setFetchedUser(null);
      if (onLogout) {
        onLogout();
      } else {
        router.push("/auth/login");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const navLinkClass = (isActive: boolean) =>
    isActive
      ? "flex items-center gap-2 px-3 py-2 rounded bg-primary-container text-on-primary-container font-label text-sm font-medium"
      : "flex items-center gap-2 px-3 py-2 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-label text-sm font-medium transition-colors duration-150";

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "AI";

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-surface/90 backdrop-blur-md border-b border-outline-variant flex items-center justify-between no-print">
        <Link href="/" className="flex items-center gap-2">
          <span className="w-7 h-7 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-on-primary-container">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-headline text-base font-semibold text-on-surface">
            ResuMind AI
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="w-9 h-9 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Persistent Left Sidebar */}
      <aside
        className={`${
          mobileOpen ? "flex" : "hidden"
        } lg:flex lg:w-60 lg:shrink-0 lg:min-h-screen bg-surface-container border-b lg:border-b-0 lg:border-r border-outline-variant p-4 flex-col justify-between gap-6 no-print`}
      >
        <div className="flex flex-col gap-6">
          <Link
            href="/"
            className="hidden lg:flex items-center gap-2 px-2 pt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
          >
            <span className="w-8 h-8 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-on-primary-container">
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-headline text-xl font-semibold text-on-surface tracking-tight">
              ResuMind AI
            </span>
          </Link>

          <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
            <Link
              href="/resume"
              className={navLinkClass(current === "overview")}
              onClick={() => setMobileOpen(false)}
            >
              <LayoutDashboard className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Overview</span>
            </Link>

            <Link
              href="/resume"
              className={navLinkClass(current === "resumes")}
              onClick={() => setMobileOpen(false)}
            >
              <FolderOpen className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>My Resumes</span>
            </Link>

            {onCreateNew ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onCreateNew();
                }}
                className={`${navLinkClass(current === "editor")} text-left w-full`}
              >
                <PlusCircle className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Create Resume</span>
              </button>
            ) : (
              <Link
                href={
                  user
                    ? resumeId
                      ? `/resume/${resumeId}`
                      : "/resume"
                    : "/auth/login"
                }
                className={navLinkClass(current === "editor")}
                onClick={() => setMobileOpen(false)}
              >
                <PlusCircle className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>{resumeId ? "Resume Editor" : "Create Resume"}</span>
              </Link>
            )}

            <Link
              href={
                user && resumeId
                  ? `/resume/${resumeId}/ai-tools`
                  : user
                    ? "/resume"
                    : "/auth/login"
              }
              className={navLinkClass(current === "ai-tools")}
              onClick={() => setMobileOpen(false)}
            >
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>AI Tools</span>
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-outline-variant flex flex-col gap-2">
          {user ? (
            <>
              <div className="flex items-center gap-2 px-2">
                <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-xs font-semibold shrink-0">
                  {initials}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-sm font-medium text-on-surface truncate">
                    {user.name}
                  </span>
                  <span className="font-label text-xs text-on-surface-variant truncate">
                    {user.email}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded text-on-surface-variant hover:text-error hover:bg-surface-container-high font-label text-sm font-medium transition-colors duration-150"
              >
                <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-1.5">
              <Link
                href="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 transition-colors duration-150"
              >
                <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Login</span>
              </Link>
              <Link
                href="/auth/register"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:border-outline font-label text-sm font-medium transition-colors duration-150"
              >
                <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Register</span>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
