"use client";

import { useEffect, useLayoutEffect, useState } from "react";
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
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from "lucide-react";
import { AuthUser, getMeApi, logoutApi } from "@/apis/auth.api";

interface AppSidebarProps {
  activeSection?: "overview" | "resumes" | "create" | "ai-tools";
  user?: AuthUser | null;
  onLogout?: () => void;
}

export default function AppSidebar({
  activeSection,
  user: controlledUser,
  onLogout,
}: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [fetchedUser, setFetchedUser] = useState<AuthUser | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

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

  useLayoutEffect(() => {
    const savedCollapsed = document.documentElement.dataset.sidebarCollapsed === "true";
    setCollapsed(savedCollapsed);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current;
      document.documentElement.dataset.sidebarCollapsed = String(next);
      document.cookie = `sidebar-collapsed=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
      return next;
    });
  };

  const current =
    activeSection ||
    (pathname.includes("/ai-tools")
      ? "ai-tools"
      : pathname.includes("/my-resumes")
        ? "resumes"
        : pathname.includes("/create") ||
          (pathname.match(/^\/resume\/[^/]+/) &&
            !pathname.includes("/overview"))
          ? "create"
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
      ? `flex items-center ${collapsed ? "justify-center px-2" : "gap-2.5 px-3"} py-2 rounded bg-primary-container text-on-primary-container font-label text-sm font-medium`
      : `flex items-center ${collapsed ? "justify-center px-2" : "gap-2.5 px-3"} py-2 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-label text-sm font-medium transition-colors duration-150`;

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

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-x-0 top-14 bottom-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      {/* Persistent Collapsible Left Sidebar */}
      <aside
        data-app-sidebar
        className={`app-sidebar ${mobileOpen ? "fixed left-0 top-14 bottom-0 z-40 flex w-72 shadow-2xl" : "hidden"
          } lg:flex ${collapsed ? "lg:w-[72px]" : "lg:w-60"
          } lg:shrink-0 lg:min-h-screen lg:sticky lg:top-0 lg:bottom-auto lg:h-screen bg-surface-container border-b lg:border-b-0 lg:border-r border-outline-variant p-3.5 flex-col justify-between gap-6 transition-all duration-200 no-print`}
      >
        <div className="flex flex-col gap-6">
          <div className="hidden lg:flex items-center justify-between gap-2 px-1 pt-1">
            <Link
              href="/"
              className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded overflow-hidden"
            >
              <span className="w-8 h-8 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-on-primary-container shrink-0">
                <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              {!collapsed && (
                <span data-sidebar-expanded-only className="font-headline text-lg font-semibold text-on-surface tracking-tight truncate">
                  ResuMind AI
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="w-7 h-7 rounded hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center shrink-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
            <Link
              href={user ? "/resume/overview" : "/resume"}
              title="Overview"
              className={navLinkClass(current === "overview")}
              onClick={() => setMobileOpen(false)}
            >
              <LayoutDashboard className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span data-sidebar-expanded-only>Overview</span>}
            </Link>

            <Link
              href="/resume/my-resumes"
              title="My Resumes"
              className={navLinkClass(current === "resumes")}
              onClick={() => setMobileOpen(false)}
            >
              <FolderOpen className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span data-sidebar-expanded-only>My Resumes</span>}
            </Link>

            <Link
              href="/resume/create"
              title="Create Resume"
              className={navLinkClass(current === "create")}
              onClick={() => setMobileOpen(false)}
            >
              <PlusCircle className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span data-sidebar-expanded-only>Create Resume</span>}
            </Link>

            <Link
              href="/resume/ai-tools"
              title="AI Tools"
              className={navLinkClass(current === "ai-tools")}
              onClick={() => setMobileOpen(false)}
            >
              <Sparkles className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span data-sidebar-expanded-only>AI Tools</span>}
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-outline-variant flex flex-col gap-2">
          {user ? (
            <>
              <div
                className={`sidebar-user flex items-center ${collapsed ? "justify-center" : "gap-2 px-1.5"
                  }`}
              >
                <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-xs font-semibold shrink-0">
                  {initials}
                </div>
                {!collapsed && (
                  <div data-sidebar-expanded-only className="flex flex-col min-w-0">
                    <span className="font-label text-sm font-medium text-on-surface truncate">
                      {user.name}
                    </span>
                    <span className="font-label text-xs text-on-surface-variant truncate">
                      {user.email}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                title="Settings"
                onClick={() => setShowSettingsModal(true)}
                className={`sidebar-action flex items-center ${collapsed ? "justify-center px-2" : "gap-2.5 px-3"
                  } py-2 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-label text-sm font-medium transition-colors duration-150`}
              >
                <Settings className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                {!collapsed && <span data-sidebar-expanded-only>Settings</span>}
              </button>

              <button
                type="button"
                title="Logout"
                onClick={handleLogout}
                className={`sidebar-action flex items-center ${collapsed ? "justify-center px-2" : "gap-2.5 px-3"
                  } py-2 rounded text-on-surface-variant hover:text-error hover:bg-surface-container-high font-label text-sm font-medium transition-colors duration-150`}
              >
                <LogOut className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                {!collapsed && <span data-sidebar-expanded-only>Logout</span>}
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-1.5">
              <Link
                href="/auth/login"
                title="Login"
                onClick={() => setMobileOpen(false)}
                className={`sidebar-action flex items-center ${collapsed ? "justify-center px-2" : "gap-2 px-3"
                  } py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 transition-colors duration-150`}
              >
                <LogIn className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                {!collapsed && <span data-sidebar-expanded-only>Login</span>}
              </Link>
              <Link
                href="/auth/register"
                title="Register"
                onClick={() => setMobileOpen(false)}
                className={`sidebar-action flex items-center ${collapsed ? "justify-center px-2" : "gap-2 px-3"
                  } py-2 rounded bg-surface border border-outline-variant text-on-surface hover:border-outline font-label text-sm font-medium transition-colors duration-150`}
              >
                <UserPlus className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                {!collapsed && <span data-sidebar-expanded-only>Register</span>}
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Account Settings Modal */}
      {showSettingsModal && user && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-settings-title"
          className="fixed inset-0 bg-surface/80 backdrop-blur-sm flex items-center justify-center px-4 z-50 no-print"
        >
          <div className="w-full max-w-md rounded-lg bg-surface-container border border-outline-variant p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2
                id="account-settings-title"
                className="font-headline text-xl font-semibold text-on-surface"
              >
                Account Settings
              </h2>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                aria-label="Close settings"
                className="w-8 h-8 rounded bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-3 p-4 rounded bg-surface border border-outline-variant">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-xs text-on-surface-variant">
                  Full Name
                </span>
                <span className="font-body text-sm text-on-surface font-medium">
                  {user.name}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-xs text-on-surface-variant">
                  Email Address
                </span>
                <span className="font-body text-sm text-on-surface font-medium">
                  {user.email}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-xs text-on-surface-variant">
                  Session Security
                </span>
                <span className="font-mono text-xs text-secondary">
                  HTTP-Only JWT Cookie · Active
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
