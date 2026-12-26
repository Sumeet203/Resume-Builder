"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Sparkles,
  FileText,
  BarChart3,
  Trophy,
  Clock,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Activity,
  LogIn,
  UserPlus,
  Lock,
  RefreshCw,
  Loader2,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AuthUser, getMeApi, logoutApi } from "@/apis/auth.api";
import { generateResumeRecommendationsApi } from "@/apis/ai.api";
import { getDashboardOverviewApi } from "@/apis/resume.api";
import AppSidebar from "@/components/AppSidebar";
import { cleanAiText } from "@/lib/clean-ai-text";

interface OverviewData {
  metrics: {
    totalResumes: number;
    averageAtsScore: number | null;
    bestAtsScore: number | null;
    lastUpdatedResume: {
      _id: string;
      title: string;
      jobTitle?: string;
      updatedAt?: string;
    } | null;
    targetJobRolesCount: number;
  };
  activitySeries: {
    weekly: { label: string; created: number; updated: number }[];
    monthly: { label: string; created: number; updated: number }[];
  };
  atsPerformance: {
    averageScore: number | null;
    resumeComparison: {
      resumeId: string;
      title: string;
      jobTitle: string;
      latestScore: number | null;
      history: {
        _id: string;
        score: number;
        targetJobRole: string;
        date: string;
      }[];
    }[];
  };
  targetRoles: {
    role: string;
    count: number;
    latestScore: number | null;
    skills: string[];
  }[];
  skillsIntelligence: {
    strongSkills: string[];
    skillsToImprove: string[];
    recommendedSkills: string[];
  };
  recommendations: {
    id: string;
    title: string;
    reason: string;
    priority: "High" | "Medium" | "Low";
    resumeId: string;
    resumeTitle: string;
    actionLabel: string;
    actionHref: string;
  }[];
  recentActivity: {
    id: string;
    type: "created" | "updated" | "analyzed";
    title: string;
    subtitle: string;
    timestamp: string;
    href: string;
  }[];
}

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

export default function OverviewDashboard() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activityRange, setActivityRange] = useState<"weekly" | "monthly">(
    "weekly"
  );
  const [selectedResumeId, setSelectedResumeId] = useState<string>("");
  const [aiRecsLoading, setAiRecsLoading] = useState(false);
  const [aiRecsError, setAiRecsError] = useState<string | null>(null);

  const handleGenerateAiRecommendations = async (targetId?: string) => {
    try {
      setAiRecsError(null);
      setAiRecsLoading(true);
      const res = await generateResumeRecommendationsApi({
        resumeId: targetId || selectedResumeId || undefined,
      });
      if (res?.data?.recommendations) {
        setOverview((prev) =>
          prev
            ? { ...prev, recommendations: res.data.recommendations }
            : prev
        );
      }
    } catch {
      setAiRecsError("Could not generate AI suggestions right now.");
    } finally {
      setAiRecsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const auth = await getMeApi();
        if (!active) return;

        if (auth.authenticated && auth.user) {
          setUser(auth.user);
          const res = await getDashboardOverviewApi();
          if (active && res?.data) {
            setOverview(res.data);
            const firstWithHistory =
              res.data.atsPerformance?.resumeComparison?.find(
                (r: { history: unknown[] }) => r.history.length > 0
              ) || res.data.atsPerformance?.resumeComparison?.[0];
            if (firstWithHistory) {
              setSelectedResumeId(firstWithHistory.resumeId);
            }
            if (
              res.data.recommendations.length === 0 &&
              res.data.metrics.totalResumes > 0
            ) {
              const targetId = firstWithHistory?.resumeId;
              setAiRecsLoading(true);
              generateResumeRecommendationsApi({ resumeId: targetId })
                .then((aiRes) => {
                  if (active && aiRes?.data?.recommendations) {
                    setOverview((prev) =>
                      prev
                        ? { ...prev, recommendations: aiRes.data.recommendations }
                        : prev
                    );
                  }
                })
                .catch(() => {})
                .finally(() => {
                  if (active) setAiRecsLoading(false);
                });
            }
          }
        } else {
          setUser(null);
          setOverview(null);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutApi();
      setUser(null);
      setOverview(null);
    } catch (error) {
      console.error(error);
    }
  };

  const greeting = getGreeting();
  const activityData =
    activityRange === "weekly"
      ? overview?.activitySeries.weekly || []
      : overview?.activitySeries.monthly || [];

  const comparisonData = (overview?.atsPerformance.resumeComparison || [])
    .filter((r) => r.latestScore !== null)
    .map((r) => ({
      name: r.title.length > 16 ? `${r.title.slice(0, 16)}…` : r.title,
      score: r.latestScore,
    }));

  const selectedResume = overview?.atsPerformance.resumeComparison.find(
    (r) => r.resumeId === selectedResumeId
  );

  const selectedHistoryData = (selectedResume?.history || []).map((h, idx) => ({
    run: `#${idx + 1}`,
    date: new Date(h.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    score: h.score,
  }));

  return (
    <div className="min-h-screen lg:h-dvh lg:overflow-hidden flex flex-col lg:flex-row bg-surface text-on-surface">
      <AppSidebar activeSection="overview" user={user} onLogout={handleLogout} />

      <main className="flex-1 lg:min-h-0 lg:overflow-y-auto p-4 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-8">
        {/* A. Welcome Section */}
        <header className="p-6 rounded-lg bg-surface-container border border-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-secondary">
              {greeting}
            </span>
            <h1 className="font-headline text-[26px] leading-[32px] lg:text-[32px] lg:leading-[40px] font-semibold text-on-surface">
              {user
                ? `Welcome back, ${user.name.split(" ")[0]}!`
                : "Welcome to ResuMind AI"}
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              Let&apos;s make your next career opportunity count.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!loading && !user && (
                <>
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-outline"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>Login</span>
                  </Link>
                  <Link
                    href="/auth/register"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-secondary-container text-on-secondary-container font-label text-sm font-medium hover:opacity-90"
                  >
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    <span>Register</span>
                  </Link>
                </>
              )}

            <Link
              href="/resume/ai-tools?tab=ats"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-sm font-medium hover:bg-primary hover:text-on-primary transition-colors"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>AI ATS Analyzer</span>
            </Link>

            <Link
              href="/resume/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Create New Resume</span>
            </Link>
          </div>
        </header>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2"
              >
                <div className="h-4 w-24 rounded bg-surface-container-highest animate-pulse" />
                <div className="h-8 w-16 rounded bg-surface-container-highest animate-pulse" />
                <div className="h-3 w-32 rounded bg-surface-container-highest animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {/* Guest View (when not logged in) */}
        {!loading && !user && (
          <div className="p-8 lg:p-12 rounded-lg bg-surface-container border border-dashed border-outline flex flex-col items-center justify-center text-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1 max-w-lg">
              <h2 className="font-headline text-2xl font-semibold text-on-surface">
                Sign in to unlock your career analytics
              </h2>
              <p className="font-body text-sm text-on-surface-variant">
                Log in or register to track your resume activity, compare ATS scores across target roles, get skill intelligence, and share live public resume links.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Log In</span>
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-outline"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Create Account</span>
              </Link>
            </div>
          </div>
        )}

        {/* Authenticated Dashboard */}
        {!loading && user && overview && (
          <>
            {/* B. 5 Analytics Cards */}
            <section
              aria-label="Resume analytics"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
            >
              <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs text-on-surface-variant">
                    Total Resumes
                  </span>
                  <FileText className="w-4 h-4 text-primary" aria-hidden="true" />
                </div>
                <p className="font-headline text-2xl font-semibold text-on-surface tabular-nums">
                  {overview.metrics.totalResumes}
                </p>
                <span className="font-body text-xs text-on-surface-variant">
                  Saved in workspace
                </span>
              </article>

              <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs text-on-surface-variant">
                    Average ATS Score
                  </span>
                  <BarChart3 className="w-4 h-4 text-secondary" aria-hidden="true" />
                </div>
                <p className="font-headline text-2xl font-semibold text-secondary tabular-nums">
                  {overview.metrics.averageAtsScore !== null
                    ? `${overview.metrics.averageAtsScore}/100`
                    : "—"}
                </p>
                <span className="font-body text-xs text-on-surface-variant">
                  {overview.metrics.averageAtsScore !== null
                    ? "Across analyzed resumes"
                    : "Run an ATS scan"}
                </span>
              </article>

              <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs text-on-surface-variant">
                    Best ATS Score
                  </span>
                  <Trophy className="w-4 h-4 text-success" aria-hidden="true" />
                </div>
                <p className="font-headline text-2xl font-semibold text-success tabular-nums">
                  {overview.metrics.bestAtsScore !== null
                    ? `${overview.metrics.bestAtsScore}/100`
                    : "—"}
                </p>
                <span className="font-body text-xs text-on-surface-variant">
                  {overview.metrics.bestAtsScore !== null
                    ? "Highest compatibility"
                    : "No scans yet"}
                </span>
              </article>

              <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs text-on-surface-variant">
                    Last Updated
                  </span>
                  <Clock className="w-4 h-4 text-warning" aria-hidden="true" />
                </div>
                <p className="font-title text-base font-semibold text-on-surface truncate">
                  {overview.metrics.lastUpdatedResume?.title || "None yet"}
                </p>
                <span className="font-mono text-xs text-on-surface-variant">
                  {overview.metrics.lastUpdatedResume?.updatedAt
                    ? new Date(
                        overview.metrics.lastUpdatedResume.updatedAt
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "Create your first"}
                </span>
              </article>

              <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs text-on-surface-variant">
                    Target Job Roles
                  </span>
                  <Briefcase className="w-4 h-4 text-primary" aria-hidden="true" />
                </div>
                <p className="font-headline text-2xl font-semibold text-on-surface tabular-nums">
                  {overview.metrics.targetJobRolesCount}
                </p>
                <span className="font-body text-xs text-on-surface-variant">
                  Distinct career tracks
                </span>
              </article>
            </section>

            {/* C & D: Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* C. Resume Activity Graph */}
              <section className="lg:col-span-6 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-lg font-semibold text-on-surface">
                      Resume Activity
                    </h2>
                    <p className="font-body text-xs text-on-surface-variant">
                      Creation and update cadence
                    </p>
                  </div>

                  <div className="inline-flex p-1 rounded bg-surface border border-outline-variant">
                    <button
                      type="button"
                      onClick={() => setActivityRange("weekly")}
                      className={`px-2.5 py-1 rounded-sm font-label text-xs font-medium ${
                        activityRange === "weekly"
                          ? "bg-primary text-on-primary"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      Weekly
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivityRange("monthly")}
                      className={`px-2.5 py-1 rounded-sm font-label text-xs font-medium ${
                        activityRange === "monthly"
                          ? "bg-primary text-on-primary"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      Monthly
                    </button>
                  </div>
                </div>

                <div className="h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityData} className="outline-none focus:outline-none">
                      <CartesianGrid strokeDasharray="3 3" stroke="#2A3040" />
                      <XAxis
                        dataKey="label"
                        stroke="#94A3B8"
                        fontSize={12}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#94A3B8"
                        fontSize={12}
                        allowDecimals={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#101625",
                          borderColor: "#414657",
                          borderRadius: "8px",
                          color: "#F8FAFC",
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="created"
                        name="Created"
                        stroke="#8B5CF6"
                        fill="#8B5CF6"
                        fillOpacity={0.25}
                      />
                      <Area
                        type="monotone"
                        dataKey="updated"
                        name="Updated"
                        stroke="#38BDF8"
                        fill="#38BDF8"
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* D. Average ATS Score & Score History Graph */}
              <section className="lg:col-span-6 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-lg font-semibold text-on-surface">
                      ATS Score Performance
                    </h2>
                    <p className="font-body text-xs text-on-surface-variant">
                      Resume comparison &amp; historical progression
                    </p>
                  </div>

                  {overview.atsPerformance.resumeComparison.length > 0 && (
                    <select
                      aria-label="Select resume for score history"
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      className="px-3 py-1.5 rounded bg-surface border border-outline-variant text-on-surface font-label text-xs focus:border-primary focus:outline-none"
                    >
                      {overview.atsPerformance.resumeComparison.map((r) => (
                        <option key={r.resumeId} value={r.resumeId}>
                          {r.title}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {comparisonData.length === 0 ? (
                  <div className="h-[240px] flex flex-col items-center justify-center text-center gap-3 bg-surface rounded border border-dashed border-outline-variant p-6">
                    <BarChart3
                      className="w-8 h-8 text-on-surface-variant"
                      aria-hidden="true"
                    />
                    <p className="font-body text-sm text-on-surface-variant max-w-xs">
                      No ATS analyses recorded yet. Run an analysis to visualize your score progression.
                    </p>
                    <Link
                      href="/resume/ai-tools?tab=ats"
                      className="px-3.5 py-1.5 rounded bg-primary text-on-primary font-label text-xs font-semibold"
                    >
                      Analyze a Resume
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[240px]">
                    <div className="h-full flex flex-col">
                      <span className="font-label text-xs text-on-surface-variant mb-1">
                        Resume Comparison
                      </span>
                      <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={comparisonData} className="outline-none focus:outline-none">
                            <CartesianGrid strokeDasharray="3 3" stroke="#2A3040" />
                            <XAxis
                              dataKey="name"
                              stroke="#94A3B8"
                              fontSize={11}
                              tickLine={false}
                            />
                            <YAxis
                              domain={[0, 100]}
                              stroke="#94A3B8"
                              fontSize={11}
                              tickLine={false}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#101625",
                                borderColor: "#414657",
                                borderRadius: "8px",
                                color: "#F8FAFC",
                                fontSize: "12px",
                              }}
                            />
                            <Bar
                              dataKey="score"
                              name="ATS Score"
                              fill="#38BDF8"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="h-full flex flex-col">
                      <span className="font-label text-xs text-on-surface-variant mb-1">
                        History: {selectedResume?.title || "Selected"}
                      </span>
                      {selectedHistoryData.length > 0 ? (
                        <div className="flex-1">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={selectedHistoryData} className="outline-none focus:outline-none">
                              <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#2A3040"
                              />
                              <XAxis
                                dataKey="date"
                                stroke="#94A3B8"
                                fontSize={11}
                                tickLine={false}
                              />
                              <YAxis
                                domain={[0, 100]}
                                stroke="#94A3B8"
                                fontSize={11}
                                tickLine={false}
                              />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#101625",
                                  borderColor: "#414657",
                                  borderRadius: "8px",
                                  color: "#F8FAFC",
                                  fontSize: "12px",
                                }}
                              />
                              <Line
                                type="monotone"
                                dataKey="score"
                                name="Score"
                                stroke="#8B5CF6"
                                strokeWidth={2}
                                dot={{ r: 4, fill: "#8B5CF6" }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="flex-1 flex items-center justify-center rounded bg-surface border border-outline-variant p-3 text-center">
                          <span className="font-body text-xs text-on-surface-variant">
                            No scan history for this resume yet.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* E & F: Target Job Roles + Skills Intelligence */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* E. Target Job Roles */}
              <section className="lg:col-span-5 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-lg font-semibold text-on-surface">
                    Target Job Roles
                  </h2>
                  <span className="font-mono text-xs text-on-surface-variant">
                    {overview.targetRoles.length} tracks
                  </span>
                </div>

                {overview.targetRoles.length === 0 ? (
                  <p className="font-body text-sm text-on-surface-variant">
                    Create a resume with a target job role to track your career focus areas.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {overview.targetRoles.map((role) => (
                      <div
                        key={role.role}
                        className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title text-sm font-semibold text-on-surface">
                            {role.role}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-on-surface-variant">
                              {role.count}{" "}
                              {role.count === 1 ? "resume" : "resumes"}
                            </span>
                            {role.latestScore !== null && (
                              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-xs">
                                ATS {role.latestScore}
                              </span>
                            )}
                          </div>
                        </div>
                        {role.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {role.skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant font-label text-[11px]"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* F. Skills Intelligence */}
              <section className="lg:col-span-7 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <div>
                  <h2 className="font-headline text-lg font-semibold text-on-surface">
                    Skills to Focus On
                  </h2>
                  <p className="font-body text-xs text-on-surface-variant">
                    Based on skills demonstrated in your resumes and ATS keyword feedback.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
                    <div className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span className="font-label text-xs font-semibold">
                        Strong Skills
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {overview.skillsIntelligence.strongSkills.length > 0 ? (
                        overview.skillsIntelligence.strongSkills
                          .slice(0, 12)
                          .map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded-full bg-success/15 text-success font-label text-xs"
                            >
                              {s}
                            </span>
                          ))
                      ) : (
                        <span className="font-body text-xs text-on-surface-variant">
                          Add skills in the editor to highlight them here.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
                    <div className="flex items-center gap-1.5 text-warning">
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      <span className="font-label text-xs font-semibold">
                        Skills to Improve
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {overview.skillsIntelligence.skillsToImprove.length > 0 ? (
                        overview.skillsIntelligence.skillsToImprove
                          .slice(0, 10)
                          .map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded-full bg-warning/15 text-warning font-label text-xs"
                            >
                              {s}
                            </span>
                          ))
                      ) : (
                        <span className="font-body text-xs text-on-surface-variant">
                          Run an ATS scan to spot underrepresented keywords.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
                    <div className="flex items-center gap-1.5 text-secondary">
                      <Lightbulb className="w-4 h-4" aria-hidden="true" />
                      <span className="font-label text-xs font-semibold">
                        Recommended
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {overview.skillsIntelligence.recommendedSkills.length > 0 ? (
                        overview.skillsIntelligence.recommendedSkills
                          .slice(0, 10)
                          .map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs"
                            >
                              {s}
                            </span>
                          ))
                      ) : (
                        <span className="font-body text-xs text-on-surface-variant">
                          Not currently demonstrated for your target roles; analyze a resume to surface role skills.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* G & H: Improve Your Resume + Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* G. Improve Your Resume */}
              <section className="lg:col-span-7 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-lg font-semibold text-on-surface">
                      Improve Your Resume
                    </h2>
                    <p className="font-body text-xs text-on-surface-variant">
                      AI-generated recommendations tailored to your actual resume content
                    </p>
                  </div>

                  {overview.metrics.totalResumes > 0 && (
                    <button
                      type="button"
                      onClick={() => handleGenerateAiRecommendations()}
                      disabled={aiRecsLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50"
                    >
                      {aiRecsLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {aiRecsLoading ? "Analyzing..." : "Generate AI Suggestions"}
                      </span>
                    </button>
                  )}
                </div>

                {aiRecsError && (
                  <p className="font-label text-xs text-error">{aiRecsError}</p>
                )}

                {aiRecsLoading && overview.recommendations.length === 0 ? (
                  <div className="flex flex-col gap-3">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2"
                      >
                        <div className="h-4 w-32 rounded bg-surface-container-highest animate-pulse" />
                        <div className="h-4 w-3/4 rounded bg-surface-container-highest animate-pulse" />
                        <div className="h-3 w-full rounded bg-surface-container-highest animate-pulse" />
                      </div>
                    ))}
                  </div>
                ) : overview.recommendations.length === 0 ? (
                  <p className="font-body text-sm text-on-surface-variant">
                    {overview.metrics.totalResumes === 0
                      ? "Create a resume first to receive personalized AI improvement suggestions."
                      : "Click \"Generate AI Suggestions\" to have Gemini AI review your resume and suggest specific improvements."}
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {overview.recommendations.map((rec) => (
                      <article
                        key={rec.id}
                        className="p-4 rounded bg-surface border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                                rec.priority === "High"
                                  ? "bg-error/15 text-error"
                                  : rec.priority === "Medium"
                                    ? "bg-warning/15 text-warning"
                                    : "bg-secondary-container text-on-secondary-container"
                              }`}
                            >
                              {rec.priority}
                            </span>
                            <span className="font-mono text-xs text-on-surface-variant">
                              {rec.resumeTitle}
                            </span>
                          </div>
                          <h3 className="font-title text-sm font-semibold text-on-surface">
                            {cleanAiText(rec.title)}
                          </h3>
                          <p className="font-body text-xs text-on-surface-variant">
                            {cleanAiText(rec.reason)}
                          </p>
                        </div>

                        <Link
                          href={rec.actionHref}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary-container text-on-primary-container font-label text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors shrink-0 self-start sm:self-center"
                        >
                          <span>{rec.actionLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* H. Recent Activity */}
              <section className="lg:col-span-5 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-lg font-semibold text-on-surface">
                    Recent Activity
                  </h2>
                  <Activity
                    className="w-4 h-4 text-secondary"
                    aria-hidden="true"
                  />
                </div>

                {overview.recentActivity.length === 0 ? (
                  <p className="font-body text-sm text-on-surface-variant">
                    No activity recorded yet. Create your first resume to get started.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {overview.recentActivity.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        className="p-3 rounded bg-surface border border-outline-variant hover:border-outline flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="font-title text-sm font-medium text-on-surface truncate">
                            {item.title}
                          </span>
                          <span className="font-body text-xs text-on-surface-variant truncate">
                            {item.subtitle}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-on-surface-variant shrink-0">
                          {new Date(item.timestamp).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" }
                          )}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
