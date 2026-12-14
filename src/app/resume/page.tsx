"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  FileText,
  Trash2,
  BarChart3,
  Clock,
  FilePlus2,
  X,
  LogIn,
  LogOut,
  UserPlus,
  Lock,
} from "lucide-react";
import {
  createResumeApi,
  deleteResumeApi,
  getAllResumesApi,
} from "@/apis/resume.api";
import { AuthUser, getMeApi, logoutApi } from "@/apis/auth.api";
import AppSidebar from "@/components/AppSidebar";

interface Resume {
  _id: string;
  title: string;
  jobTitle?: string;
  experienceLevel?: string;
  summary?: string;
  updatedAt?: string;
}

export default function ResumeDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    jobTitle: "",
    experienceLevel: "Mid-Level",
  });

  useEffect(() => {
    let active = true;
    const initDashboard = async () => {
      try {
        const auth = await getMeApi();
        if (!active) return;

        if (auth.authenticated && auth.user) {
          setUser(auth.user);
          const data = await getAllResumesApi();
          if (active) {
            setResumes(data?.data?.resumes || data?.data || []);
          }
        } else {
          setUser(null);
          setResumes([]);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    initDashboard();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenCreate = () => {
    if (!user) {
      router.push("/auth/login?redirect=/resume");
      return;
    }
    setShowModal(true);
  };

  const handleLogout = async () => {
    try {
      await logoutApi();
      setUser(null);
      setResumes([]);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (!formData.title.trim()) return;
    try {
      setCreating(true);
      const response = await createResumeApi({
        title: formData.title,
        jobTitle: formData.jobTitle,
        experienceLevel: formData.experienceLevel,
      });
      const resumeId = response?.data?._id;
      if (resumeId) {
        router.push(`/resume/${resumeId}`);
      } else {
        setShowModal(false);
        const data = await getAllResumesApi();
        setResumes(data?.data?.resumes || data?.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (resumeId: string) => {
    try {
      await deleteResumeApi(resumeId);
      setResumes((prev) => prev.filter((r) => r._id !== resumeId));
    } catch (error) {
      console.error(error);
    }
  };

  const latestResume = resumes[0];
  const formattedLatestDate = latestResume?.updatedAt
    ? new Date(latestResume.updatedAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    : "Today";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      <AppSidebar
        activeSection="overview"
        resumeId={latestResume?._id}
        onCreateNew={handleOpenCreate}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-4 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-8">
        {/* Header & Auth / Primary CTA */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-semibold text-on-surface">
              {user ? `Welcome back, ${user.name.split(" ")[0]}` : "Resume Dashboard"}
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              Manage your tailored resumes, run ATS checks, and refine content with Gemini AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!loading &&
              (user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-error hover:border-error/40 font-label text-sm font-medium transition-colors duration-150"
                >
                  <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-outline transition-colors duration-150"
                  >
                    <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>Login</span>
                  </Link>
                  <Link
                    href="/auth/register"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-secondary-container text-on-secondary-container font-label text-sm font-medium hover:opacity-90 transition-colors duration-150"
                  >
                    <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>Register</span>
                  </Link>
                </>
              ))}

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Create Resume</span>
            </button>
          </div>
        </header>

        {/* Loading Skeleton State */}
        {loading && (
          <div
            className="flex flex-col gap-8"
            aria-busy="true"
            aria-label="Loading dashboard"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2"
                >
                  <div className="h-5 w-1/2 rounded-sm bg-surface-container-highest animate-pulse" />
                  <div className="h-9 w-20 rounded-sm bg-surface-container-highest animate-pulse" />
                  <div className="h-4 w-2/3 rounded-sm bg-surface-container-highest animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Guest View (Public Dashboard without Login) */}
        {!loading && !user && (
          <div className="flex flex-col gap-8">
            <section
              aria-label="Workspace overview"
              className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
            >
              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-base font-semibold text-on-surface-variant">
                    5-Step Builder
                  </h2>
                  <FileText className="w-5 h-5 text-primary" aria-hidden="true" />
                </header>
                <p className="font-headline text-[32px] leading-[40px] font-semibold text-on-surface">
                  Guided
                </p>
                <p className="font-body text-sm text-on-surface-variant">
                  Personal info, education, skills, projects &amp; experience
                </p>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-base font-semibold text-on-surface-variant">
                    AI &amp; ATS Engine
                  </h2>
                  <BarChart3 className="w-5 h-5 text-secondary" aria-hidden="true" />
                </header>
                <p className="font-headline text-[32px] leading-[40px] font-semibold text-secondary">
                  Gemini AI
                </p>
                <p className="font-body text-sm text-on-surface-variant">
                  Instant summaries, skill tags &amp; ATS compatibility scores
                </p>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-base font-semibold text-on-surface-variant">
                    A4 Export
                  </h2>
                  <Clock className="w-5 h-5 text-success" aria-hidden="true" />
                </header>
                <p className="font-headline text-[32px] leading-[40px] font-semibold text-on-surface">
                  Print-Ready
                </p>
                <p className="font-body text-sm text-on-surface-variant">
                  Clean white A4 PDF layout with zero formatting drift
                </p>
              </article>
            </section>

            <div className="p-8 lg:p-12 rounded-lg bg-surface-container border border-dashed border-outline flex flex-col items-center justify-center text-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                <Lock className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 max-w-md">
                <h2 className="font-headline text-2xl font-semibold text-on-surface">
                  Sign in to build &amp; save resumes
                </h2>
                <p className="font-body text-sm text-on-surface-variant">
                  You can explore the dashboard freely. Log in or create an account to start building your resume and unlock Gemini AI tools.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  href="/auth/login"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90"
                >
                  <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>Log In to Build</span>
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-outline"
                >
                  <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>Create Account</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Logged-In Empty State */}
        {!loading && user && resumes.length === 0 && (
          <div className="p-8 lg:p-12 rounded-lg bg-surface-container border border-dashed border-outline flex flex-col items-center justify-center text-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
              <FilePlus2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1 max-w-md">
              <h2 className="font-headline text-2xl font-semibold text-on-surface">
                No resumes yet
              </h2>
              <p className="font-body text-sm text-on-surface-variant">
                Create your first resume in five guided steps and let Gemini AI polish your summary, skills, and project descriptions.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:opacity-90"
            >
              <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Create Your First Resume</span>
            </button>
          </div>
        )}

        {/* Logged-In Populated State */}
        {!loading && user && resumes.length > 0 && (
          <div className="flex flex-col gap-8">
            <section
              aria-label="Resume metrics"
              className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
            >
              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-base font-semibold text-on-surface-variant">
                    Total Resumes
                  </h2>
                  <FileText className="w-5 h-5 text-primary" aria-hidden="true" />
                </header>
                <p className="font-headline text-[32px] leading-[40px] font-semibold text-on-surface tabular-nums">
                  {resumes.length}
                </p>
                <p className="font-body text-sm text-on-surface-variant">
                  Synced with MongoDB
                </p>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-base font-semibold text-on-surface-variant">
                    AI Workspace
                  </h2>
                  <BarChart3 className="w-5 h-5 text-secondary" aria-hidden="true" />
                </header>
                <p className="font-headline text-[32px] leading-[40px] font-semibold text-secondary tabular-nums">
                  Ready
                </p>
                <p className="font-body text-sm text-on-surface-variant">
                  ATS scoring &amp; Gemini optimization
                </p>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-base font-semibold text-on-surface-variant">
                    Recently Updated
                  </h2>
                  <Clock className="w-5 h-5 text-success" aria-hidden="true" />
                </header>
                <p className="font-title text-xl font-semibold text-on-surface truncate">
                  {latestResume?.title || "Untitled Resume"}
                </p>
                <p className="font-mono text-[13px] text-on-surface-variant tabular-nums">
                  Updated {formattedLatestDate}
                </p>
              </article>
            </section>

            <section aria-label="My Resumes" className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-headline text-2xl font-semibold text-on-surface">
                  Recently Updated Resumes
                </h2>
                <span className="font-mono text-[13px] text-on-surface-variant tabular-nums">
                  {resumes.length} active {resumes.length === 1 ? "document" : "documents"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {resumes.map((resume) => {
                  const updatedLabel = resume.updatedAt
                    ? new Date(resume.updatedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                    : "Recently";
                  return (
                    <article
                      key={resume._id}
                      className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-4 transition-colors duration-150 hover:border-outline"
                    >
                      <header className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-title text-xl font-semibold text-on-surface truncate">
                            {resume.title || "Untitled Resume"}
                          </h3>
                          {resume.experienceLevel && (
                            <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-[12px] font-medium shrink-0">
                              {resume.experienceLevel}
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-[13px] text-on-surface-variant tabular-nums">
                          {resume.jobTitle ? `${resume.jobTitle} · ` : ""}
                          Updated {updatedLabel}
                        </p>
                      </header>

                      <p className="font-body text-sm text-on-surface-variant line-clamp-2">
                        {resume.summary ||
                          "Continue editing your personal info, skills, projects, and work experience."}
                      </p>

                      <footer className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/resume/${resume._id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary font-label text-xs font-semibold hover:opacity-90"
                          >
                            Edit
                          </Link>
                          <Link
                            href={`/resume/${resume._id}/preview`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-outline"
                          >
                            Preview
                          </Link>
                          <Link
                            href={`/resume/${resume._id}/ai-tools`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container text-on-primary-container font-label text-xs font-medium hover:opacity-90"
                          >
                            AI &amp; ATS
                          </Link>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDelete(resume._id)}
                          aria-label={`Delete ${resume.title} resume`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors duration-150"
                        >
                          <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
                        </button>
                      </footer>
                    </article>
                  );
                })}

                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="h-full min-h-[190px] p-6 rounded-md bg-surface-container border border-dashed border-outline flex flex-col items-center justify-center text-center gap-2 transition-colors duration-150 hover:border-primary hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  <span className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center">
                    <Plus className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-title text-base font-semibold text-on-surface">
                    Create New Resume
                  </span>
                  <span className="font-body text-sm text-on-surface-variant">
                    Start a tailored version for a new role
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Create Resume Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-resume-title"
          className="fixed inset-0 bg-surface/80 backdrop-blur-sm flex items-center justify-center px-4 z-50"
        >
          <div className="w-full max-w-lg rounded-lg bg-surface-container border border-outline-variant p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h2
                id="create-resume-title"
                className="font-headline text-2xl font-semibold text-on-surface"
              >
                Create Resume
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateResume} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-medium text-on-surface">
                  Resume Title
                </span>
                <input
                  required
                  placeholder="e.g. Staff Frontend Engineer"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-medium text-on-surface">
                  Target Job Title
                </span>
                <input
                  required
                  placeholder="e.g. Senior React Developer"
                  value={formData.jobTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, jobTitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-medium text-on-surface">
                  Experience Level
                </span>
                <select
                  value={formData.experienceLevel}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      experienceLevel: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="Fresher">Fresher</option>
                  <option value="Junior">Junior</option>
                  <option value="Mid-Level">Mid-Level</option>
                  <option value="Senior">Senior</option>
                </select>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Resume"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}