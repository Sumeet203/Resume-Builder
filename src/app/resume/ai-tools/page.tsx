"use client";

import { useEffect, useState } from "react";
import {
  Sparkles,
  BarChart3,
  Wand2,
  Code2,
  Rocket,
  Briefcase,
  FileText,
  Check,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  History,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  getAllResumesApi,
  updateResumeApi,
} from "@/apis/resume.api";
import {
  analyzeATSResumeApi,
  getATSHistoryApi,
  generateSummaryApi,
  improveContentApi,
  generateSkillsApi,
  generateProjectDescriptionApi,
  generateExperienceApi,
} from "@/apis/ai.api";
import { IResume } from "@/types/resume.types";
import AppSidebar from "@/components/AppSidebar";
import { cleanAiText } from "@/lib/clean-ai-text";

type ToolTab =
  | "ats"
  | "summary"
  | "improve"
  | "skills"
  | "project"
  | "experience";

interface ATSResult {
  _id?: string;
  targetJobRole: string;
  overallScore: number;
  scoreCategory: string;
  summary: string;
  categoryScores: {
    keywordMatch: number;
    skillsMatch: number;
    experienceRelevance: number;
    projectsRelevance: number;
    summaryQuality: number;
    formattingReadability: number;
  };
  strengths: string[];
  missingKeywords: {
    importantKeywords: string[];
    technicalSkills: string[];
    toolsAndTechnologies: string[];
    roleTerminology: string[];
  };
  improvements: string[];
  recommendedSkills: string[];
  recommendedAdditions: string[];
  actionableSuggestions: {
    problem: string;
    whyItMatters: string;
    suggestedImprovement: string;
    priority: "High" | "Medium" | "Low";
    section: string;
  }[];
  jobDescriptionMatch?: {
    matchScore: number;
    matchedRequirements: string[];
    missingRequirements: string[];
    strongestAreas: string[];
  } | null;
  createdAt?: string;
}

const ROLE_PRESETS = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Software Engineer",
  "Data Analyst",
];

export default function AIToolsWorkspacePage() {
  const [activeTab, setActiveTab] = useState<ToolTab>("ats");
  const [resumes, setResumes] = useState<IResume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);

  // ATS Analyzer state
  const [atsMode, setAtsMode] = useState<"saved" | "paste">("saved");
  const [pastedText, setPastedText] = useState("");
  const [targetJobRole, setTargetJobRole] = useState("Frontend Developer");
  const [jobDescription, setJobDescription] = useState("");
  const [atsLoading, setAtsLoading] = useState(false);
  const [atsError, setAtsError] = useState<string | null>(null);
  const [atsResult, setAtsResult] = useState<ATSResult | null>(null);
  const [atsHistory, setAtsHistory] = useState<ATSResult[]>([]);

  // Summary Generator state
  const [summaryOutput, setSummaryOutput] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Content Improver state
  const [improveInput, setImproveInput] = useState("");
  const [improveOutput, setImproveOutput] = useState("");
  const [improveLoading, setImproveLoading] = useState(false);

  // Skills Recommendation state
  const [skillsOutput, setSkillsOutput] = useState<string[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(false);

  // Project Description state
  const [projTitle, setProjTitle] = useState("");
  const [projStack, setProjStack] = useState("TypeScript, React, Next.js");
  const [projOutput, setProjOutput] = useState("");
  const [projLoading, setProjLoading] = useState(false);

  // Experience Description state
  const [expRole, setExpRole] = useState("");
  const [expYears, setExpYears] = useState(2);
  const [expOutput, setExpOutput] = useState("");
  const [expLoading, setExpLoading] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qResume = params.get("resumeId");
    const qTab = params.get("tab") as ToolTab | null;

    getAllResumesApi()
      .then((res) => {
        if (
          qTab &&
          ["ats", "summary", "improve", "skills", "project", "experience"].includes(
            qTab
          )
        ) {
          setActiveTab(qTab);
        }
        const list: IResume[] = res?.data?.resumes || [];
        setResumes(list);
        const chosen =
          qResume && list.some((r) => r._id === qResume)
            ? list.find((r) => r._id === qResume)
            : list[0];
        if (chosen?._id) {
          setSelectedResumeId(chosen._id);
          if (chosen.jobTitle) {
            setTargetJobRole(chosen.jobTitle);
            setExpRole(chosen.jobTitle);
          }
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const selectedResume = resumes.find((r) => r._id === selectedResumeId);

  useEffect(() => {
    if (!selectedResumeId) return;
    getATSHistoryApi(selectedResumeId)
      .then((res) => {
        const history: ATSResult[] = res?.data?.history || [];
        setAtsHistory(history);
        setAtsResult(res?.data?.currentAnalysis || null);
      })
      .catch(() => setAtsHistory([]));
  }, [selectedResumeId]);

  const handleRunATS = async () => {
    try {
      setAtsError(null);
      setAtsLoading(true);
      const res = await analyzeATSResumeApi({
        resumeId: atsMode === "saved" ? selectedResumeId : undefined,
        resumeText: atsMode === "paste" ? pastedText : undefined,
        targetJobRole: targetJobRole.trim() || "Software Engineer",
        jobDescription: jobDescription.trim() || undefined,
      });
      if (res?.data) {
        setAtsResult(res.data);
        if (atsMode === "saved" && selectedResumeId) {
          setAtsHistory((prev) => [res.data, ...prev]);
        }
        notify("ATS analysis completed");
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setAtsError(
        e?.response?.data?.message ||
          "Failed to run ATS analysis. Ensure your resume has content."
      );
    } finally {
      setAtsLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!selectedResume) return;
    try {
      setSummaryLoading(true);
      const res = await generateSummaryApi({
        jobTitle:
          selectedResume.jobTitle ||
          selectedResume.title ||
          targetJobRole ||
          "Software Engineer",
        experienceLevel: selectedResume.experienceLevel || "Mid Level",
        skills: selectedResume.skills || [],
      });
      if (res?.data?.summary) setSummaryOutput(res.data.summary);
    } catch (err) {
      console.error(err);
      notify("Failed to generate summary");
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleApplySummary = async () => {
    if (!selectedResumeId || !summaryOutput.trim()) return;
    try {
      await updateResumeApi(selectedResumeId, { summary: summaryOutput });
      notify("Summary applied to resume");
    } catch {
      notify("Failed to apply summary");
    }
  };

  const handleImprove = async () => {
    if (improveInput.trim().length < 5) return;
    try {
      setImproveLoading(true);
      const res = await improveContentApi({ content: improveInput });
      if (res?.data?.improvedContent) setImproveOutput(res.data.improvedContent);
    } catch {
      notify("Failed to improve content");
    } finally {
      setImproveLoading(false);
    }
  };

  const handleGenerateSkills = async () => {
    try {
      setSkillsLoading(true);
      const res = await generateSkillsApi({
        jobTitle:
          selectedResume?.jobTitle || targetJobRole || "Software Engineer",
        experienceLevel: selectedResume?.experienceLevel || "Mid Level",
      });
      if (Array.isArray(res?.data?.skills)) setSkillsOutput(res.data.skills);
    } catch {
      notify("Failed to generate skills");
    } finally {
      setSkillsLoading(false);
    }
  };

  const handleAddSkillToResume = async (skill: string) => {
    if (!selectedResumeId || !selectedResume) return;
    const currentSkills = selectedResume.skills || [];
    if (currentSkills.includes(skill)) {
      notify("Skill already in resume");
      return;
    }
    const nextSkills = [...currentSkills, skill];
    await updateResumeApi(selectedResumeId, { skills: nextSkills });
    setResumes((prev) =>
      prev.map((r) =>
        r._id === selectedResumeId ? { ...r, skills: nextSkills } : r
      )
    );
    notify(`Added "${skill}" to resume`);
  };

  const handleGenerateProject = async () => {
    try {
      setProjLoading(true);
      const res = await generateProjectDescriptionApi({
        jobTitle:
          selectedResume?.jobTitle || targetJobRole || "Software Engineer",
        projectTitle: projTitle || undefined,
        experienceLevel: selectedResume?.experienceLevel || "Mid Level",
        techStack: projStack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      if (res?.data?.projectDescription) {
        setProjOutput(res.data.projectDescription);
      }
    } catch {
      notify("Failed to generate project description");
    } finally {
      setProjLoading(false);
    }
  };

  const handleGenerateExperience = async () => {
    try {
      setExpLoading(true);
      const res = await generateExperienceApi({
        jobRole:
          expRole ||
          selectedResume?.jobTitle ||
          targetJobRole ||
          "Software Engineer",
        experienceLevel: selectedResume?.experienceLevel || "Mid Level",
        techStack: selectedResume?.skills?.slice(0, 5) || [],
        yearsOfExperience: expYears,
      });
      if (res?.data?.workExperienceDescription) {
        setExpOutput(res.data.workExperienceDescription);
      }
    } catch {
      notify("Failed to generate experience description");
    } finally {
      setExpLoading(false);
    }
  };

  const categoryChartData = atsResult
    ? [
        { name: "Keywords", score: atsResult.categoryScores.keywordMatch },
        { name: "Skills", score: atsResult.categoryScores.skillsMatch },
        {
          name: "Experience",
          score: atsResult.categoryScores.experienceRelevance,
        },
        { name: "Projects", score: atsResult.categoryScores.projectsRelevance },
        { name: "Summary", score: atsResult.categoryScores.summaryQuality },
        {
          name: "Format",
          score: atsResult.categoryScores.formattingReadability,
        },
      ]
    : [];

  return (
    <div className="min-h-screen lg:h-dvh lg:overflow-hidden flex flex-col lg:flex-row bg-surface text-on-surface">
      <AppSidebar activeSection="ai-tools" />

      <main className="flex-1 lg:min-h-0 lg:overflow-y-auto p-4 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
        {toast && (
          <div className="fixed bottom-5 left-4 right-4 z-50 max-w-md sm:left-auto sm:right-5 px-4 py-2.5 rounded bg-surface-container border border-primary/50 text-on-surface font-label text-sm shadow-xl">
            {toast}
          </div>
        )}

        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] lg:text-[34px] lg:leading-[42px] font-semibold text-on-surface">
              AI Tools &amp; ATS Studio
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              Powered by Google Gemini AI. Select a resume, evaluate ATS alignment, and refine content with full control.
            </p>
          </div>

          {resumes.length > 0 && (
            <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
              <span className="font-label text-xs text-on-surface-variant">
                Active Resume:
              </span>
              <select
                aria-label="Select resume"
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full min-w-0 px-3 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-xs focus:border-primary focus:outline-none sm:w-auto"
              >
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.title || "Untitled Resume"}
                  </option>
                ))}
              </select>
            </div>
          )}
        </header>

        {/* Tool Selector Pills */}
        <nav
          aria-label="AI tools"
          className="flex flex-wrap items-center gap-2"
        >
          {[
            { id: "ats", label: "ATS Resume Analyzer", icon: BarChart3 },
            { id: "summary", label: "Summary Generator", icon: FileText },
            { id: "improve", label: "Content Improver", icon: Wand2 },
            { id: "skills", label: "Skills Recommendation", icon: Code2 },
            { id: "project", label: "Project Description", icon: Rocket },
            { id: "experience", label: "Experience Bullets", icon: Briefcase },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as ToolTab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors ${
                  active
                    ? "bg-primary text-on-primary font-semibold"
                    : "bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: ATS RESUME ANALYZER */}
        {activeTab === "ats" && (
          <div className="flex flex-col gap-6">
            <section className="p-4 sm:p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-xl font-semibold text-on-surface">
                    Which job role are you targeting with this resume?
                  </h2>
                  <p className="font-body text-xs text-on-surface-variant">
                    Select a saved resume or paste resume text, choose a target role, and optionally include a job description.
                  </p>
                </div>

                <div className="inline-flex p-1 rounded bg-surface border border-outline-variant self-start">
                  <button
                    type="button"
                    onClick={() => setAtsMode("saved")}
                    className={`px-3 py-1 rounded-sm font-label text-xs ${
                      atsMode === "saved"
                        ? "bg-primary text-on-primary font-semibold"
                        : "text-on-surface-variant"
                    }`}
                  >
                    Saved Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => setAtsMode("paste")}
                    className={`px-3 py-1 rounded-sm font-label text-xs ${
                      atsMode === "paste"
                        ? "bg-primary text-on-primary font-semibold"
                        : "text-on-surface-variant"
                    }`}
                  >
                    Paste Resume Text
                  </button>
                </div>
              </div>

              {/* Active Resume Selector inside ATS Analyzer */}
              {atsMode === "saved" && (
                <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-xs font-semibold text-on-surface">
                      Active Resume for ATS Analysis
                    </span>
                    <span className="font-body text-xs text-on-surface-variant">
                      {selectedResume
                        ? `Analyzing "${selectedResume.title || "Untitled Resume"}"${selectedResume.jobTitle ? ` (${selectedResume.jobTitle})` : ""}`
                        : "Select one of your saved resumes to evaluate."}
                    </span>
                  </div>
                  {resumes.length > 0 ? (
                    <select
                      aria-label="Select resume for ATS analysis"
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      className="w-full min-w-0 sm:w-auto px-3.5 py-2 rounded bg-surface-container border border-primary/40 text-on-surface font-label text-xs font-medium focus:border-primary focus:outline-none"
                    >
                      {resumes.map((r) => (
                        <option key={r._id} value={r._id}>
                          {r.title || "Untitled Resume"}
                          {r.jobTitle ? ` — ${r.jobTitle}` : ""}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="font-label text-xs text-warning">
                      No saved resumes found. Switch to &ldquo;Paste Resume Text&rdquo;.
                    </span>
                  )}
                </div>
              )}

              {/* Role Presets + Custom Input */}
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {ROLE_PRESETS.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setTargetJobRole(role)}
                      className={`px-3 py-1 rounded-full font-label text-xs border transition-colors ${
                        targetJobRole === role
                          ? "bg-secondary-container border-secondary text-on-secondary-container"
                          : "bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
                <input
                  value={targetJobRole}
                  onChange={(e) => setTargetJobRole(e.target.value)}
                  placeholder="Enter custom target job role (e.g. Staff Frontend Engineer)"
                  className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {atsMode === "paste" && (
                <textarea
                  rows={5}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste the full plain text of your resume here..."
                  className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:outline-none"
                />
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-medium text-on-surface-variant">
                  Optional: Paste Job Description for job-specific requirement matching
                </span>
                <textarea
                  rows={3}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste job posting responsibilities and requirements (optional)..."
                  className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:outline-none"
                />
              </label>

              {atsError && (
                <div
                  role="alert"
                  className="p-3 rounded bg-error/10 border border-error/40 text-error font-label text-xs"
                >
                  {atsError}
                </div>
              )}

              <div className="flex items-center justify-between gap-4 flex-wrap">
                <span className="font-body text-xs text-on-surface-variant">
                  AI-assisted compatibility estimate based on keyword, skill, and section heuristics.
                </span>
                <button
                  type="button"
                  onClick={handleRunATS}
                  disabled={atsLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  {atsLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>
                    {atsLoading ? "Analyzing Resume..." : "Run ATS Analysis"}
                  </span>
                </button>
              </div>
            </section>

            {/* ATS Score Dashboard */}
            {atsResult && (
              <div className="flex flex-col gap-6">
                {/* Overall Score + Category Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-xs text-on-surface-variant">
                        Overall ATS Estimate
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-medium">
                        {atsResult.scoreCategory}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-5xl font-bold text-secondary tabular-nums">
                        {atsResult.overallScore}
                      </span>
                      <span className="font-mono text-sm text-on-surface-variant">
                        / 100
                      </span>
                    </div>

                    <p className="font-mono text-xs text-primary">
                      Target: {atsResult.targetJobRole}
                    </p>
                    <p className="font-body text-xs leading-relaxed text-on-surface-variant">
                      {atsResult.summary}
                    </p>
                  </div>

                  <div className="lg:col-span-8 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                    <h3 className="font-headline text-lg font-semibold text-on-surface">
                      Category Breakdown
                    </h3>
                    <div className="h-[220px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryChartData} className="outline-none focus:outline-none">
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#2A3040"
                          />
                          <XAxis
                            dataKey="name"
                            stroke="#94A3B8"
                            fontSize={12}
                            tickLine={false}
                          />
                          <YAxis
                            domain={[0, 100]}
                            stroke="#94A3B8"
                            fontSize={12}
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
                            name="Score"
                            fill="#8B5CF6"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Strengths & Missing Keywords */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-3">
                    <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-success" />
                      <span>Strengths</span>
                    </h3>
                    <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
                      {atsResult.strengths.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-success shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-3">
                    <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-warning" />
                      <span>Keywords Not Demonstrated</span>
                    </h3>
                    <div className="flex flex-col gap-2.5 text-xs">
                      {[
                        {
                          label: "Important Keywords",
                          items: atsResult.missingKeywords.importantKeywords,
                        },
                        {
                          label: "Technical Skills",
                          items: atsResult.missingKeywords.technicalSkills,
                        },
                        {
                          label: "Tools & Technologies",
                          items: atsResult.missingKeywords.toolsAndTechnologies,
                        },
                        {
                          label: "Role Terminology",
                          items: atsResult.missingKeywords.roleTerminology,
                        },
                      ].map(
                        (group) =>
                          group.items.length > 0 && (
                            <div key={group.label} className="flex flex-col gap-1">
                              <span className="font-label text-on-surface-variant">
                                {group.label}
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {group.items.map((kw) => (
                                  <span
                                    key={kw}
                                    className="px-2 py-0.5 rounded-full bg-warning/15 text-warning font-label"
                                  >
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )
                      )}
                    </div>
                  </div>
                </div>

                {/* Job Description Match */}
                {atsResult.jobDescriptionMatch && (
                  <div className="p-6 rounded-md bg-surface-container border border-secondary/40 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline text-lg font-semibold text-on-surface">
                        Job Description Match
                      </h3>
                      <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-mono text-xs font-semibold">
                        Match: {atsResult.jobDescriptionMatch.matchScore}%
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded bg-surface border border-outline-variant">
                        <span className="font-label font-semibold text-success block mb-2">
                          Matched Requirements
                        </span>
                        <ul className="flex flex-col gap-1 text-on-surface-variant">
                          {atsResult.jobDescriptionMatch.matchedRequirements.map(
                            (m, i) => (
                              <li key={i}>• {m}</li>
                            )
                          )}
                        </ul>
                      </div>
                      <div className="p-4 rounded bg-surface border border-outline-variant">
                        <span className="font-label font-semibold text-warning block mb-2">
                          Missing or Weakly Represented
                        </span>
                        <ul className="flex flex-col gap-1 text-on-surface-variant">
                          {atsResult.jobDescriptionMatch.missingRequirements.map(
                            (m, i) => (
                              <li key={i}>• {m}</li>
                            )
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Actionable Suggestions */}
                {atsResult.actionableSuggestions?.length > 0 && (
                  <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                    <h3 className="font-headline text-lg font-semibold text-on-surface">
                      Actionable Suggestions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {atsResult.actionableSuggestions.map((s, idx) => (
                        <article
                          key={idx}
                          className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs text-secondary">
                              {cleanAiText(s.section)}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                s.priority === "High"
                                  ? "bg-error/15 text-error"
                                  : s.priority === "Medium"
                                    ? "bg-warning/15 text-warning"
                                    : "bg-secondary-container text-on-secondary-container"
                              }`}
                            >
                              {s.priority}
                            </span>
                          </div>
                          <h4 className="font-title text-sm font-semibold text-on-surface">
                            {cleanAiText(s.problem)}
                          </h4>
                          <p className="font-body text-xs text-on-surface-variant">
                            {cleanAiText(s.whyItMatters)}
                          </p>
                          <p className="font-body text-xs text-primary">
                            <strong>Suggestion:</strong>{" "}
                            {cleanAiText(s.suggestedImprovement)}
                          </p>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ATS History */}
            {atsHistory.length > 0 && (
              <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-3">
                <h3 className="font-headline text-lg font-semibold text-on-surface flex items-center gap-2">
                  <History className="w-4 h-4 text-secondary" />
                  <span>Analysis History for {selectedResume?.title}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {atsHistory.map((h, i) => (
                    <button
                      key={h._id || i}
                      type="button"
                      onClick={() => setAtsResult(h)}
                      className="px-3 py-2 rounded bg-surface border border-outline-variant hover:border-primary text-left flex flex-col gap-0.5"
                    >
                      <span className="font-mono text-xs text-secondary font-semibold">
                        {h.overallScore}/100 · {h.targetJobRole}
                      </span>
                      <span className="font-mono text-[11px] text-on-surface-variant">
                        {h.createdAt
                          ? new Date(h.createdAt).toLocaleString()
                          : "Recent"}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* TAB 2: SUMMARY GENERATOR */}
        {activeTab === "summary" && (
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-xl font-semibold text-on-surface">
                  AI Resume Summary Generator
                </h2>
                <p className="font-body text-xs text-on-surface-variant">
                  Generates a tailored summary for{" "}
                  <strong>{selectedResume?.title || "your resume"}</strong>. Review and edit before applying.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateSummary}
                disabled={summaryLoading || !selectedResume}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${summaryLoading ? "animate-spin" : ""}`}
                />
                <span>{summaryLoading ? "Generating..." : "Generate Summary"}</span>
              </button>
            </div>

            <textarea
              rows={5}
              value={summaryOutput}
              onChange={(e) => setSummaryOutput(e.target.value)}
              placeholder="Generated summary will appear here..."
              className="w-full p-4 rounded bg-surface border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:outline-none"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleApplySummary}
                disabled={!summaryOutput.trim() || !selectedResumeId}
                className="inline-flex items-center gap-2 px-5 py-2 rounded bg-secondary-container text-on-secondary-container font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>Apply to Resume</span>
              </button>
            </div>
          </section>
        )}

        {/* TAB 3: CONTENT IMPROVER */}
        {activeTab === "improve" && (
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-xl font-semibold text-on-surface">
                AI Content Improver
              </h2>
              <button
                type="button"
                onClick={handleImprove}
                disabled={improveLoading || improveInput.trim().length < 5}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <Wand2 className="w-4 h-4" />
                <span>{improveLoading ? "Improving..." : "Improve Content"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                rows={6}
                value={improveInput}
                onChange={(e) => setImproveInput(e.target.value)}
                placeholder="Paste any bullet point, project description, or summary to strengthen..."
                className="w-full p-4 rounded bg-surface border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:outline-none"
              />
              <textarea
                rows={6}
                value={improveOutput}
                onChange={(e) => setImproveOutput(e.target.value)}
                placeholder="Improved ATS-friendly text will appear here..."
                className="w-full p-4 rounded bg-surface border border-secondary/40 text-on-surface font-body text-sm focus:border-secondary focus:outline-none"
              />
            </div>
          </section>
        )}

        {/* TAB 4: SKILLS RECOMMENDATION */}
        {activeTab === "skills" && (
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-xl font-semibold text-on-surface">
                  AI Skills Recommendation
                </h2>
                <p className="font-body text-xs text-on-surface-variant">
                  Click any suggested skill to add it directly to{" "}
                  <strong>{selectedResume?.title || "your resume"}</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateSkills}
                disabled={skillsLoading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {skillsLoading ? "Generating..." : "Recommend Skills"}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {skillsOutput.length === 0 ? (
                <p className="font-body text-sm text-on-surface-variant">
                  Click &ldquo;Recommend Skills&rdquo; to surface relevant technical skills.
                </p>
              ) : (
                skillsOutput.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => handleAddSkillToResume(skill)}
                    className="px-3 py-1.5 rounded-full bg-surface border border-outline-variant hover:border-secondary text-on-surface font-label text-xs"
                  >
                    + {skill}
                  </button>
                ))
              )}
            </div>
          </section>
        )}

        {/* TAB 5: PROJECT DESCRIPTION */}
        {activeTab === "project" && (
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
            <h2 className="font-headline text-xl font-semibold text-on-surface">
              AI Project Description Generator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="Project Name (e.g. Realtime Code Reviewer)"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface text-sm"
              />
              <input
                value={projStack}
                onChange={(e) => setProjStack(e.target.value)}
                placeholder="Tech Stack (comma-separated)"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface text-sm"
              />
            </div>
            <button
              type="button"
              onClick={handleGenerateProject}
              disabled={projLoading}
              className="self-start inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <Rocket className="w-4 h-4" />
              <span>
                {projLoading ? "Generating..." : "Generate Project Description"}
              </span>
            </button>
            {projOutput && (
              <textarea
                rows={4}
                value={projOutput}
                onChange={(e) => setProjOutput(e.target.value)}
                className="w-full p-4 rounded bg-surface border border-outline-variant text-on-surface text-sm"
              />
            )}
          </section>
        )}

        {/* TAB 6: EXPERIENCE DESCRIPTION */}
        {activeTab === "experience" && (
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
            <h2 className="font-headline text-xl font-semibold text-on-surface">
              AI Experience Description Generator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                value={expRole}
                onChange={(e) => setExpRole(e.target.value)}
                placeholder="Job Role (e.g. Frontend Developer)"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface text-sm"
              />
              <input
                type="number"
                min={0}
                max={30}
                value={expYears}
                onChange={(e) => setExpYears(Number(e.target.value))}
                placeholder="Years of Experience"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface text-sm"
              />
            </div>
            <button
              type="button"
              onClick={handleGenerateExperience}
              disabled={expLoading}
              className="self-start inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <Briefcase className="w-4 h-4" />
              <span>
                {expLoading ? "Generating..." : "Generate Experience Bullets"}
              </span>
            </button>
            {expOutput && (
              <textarea
                rows={5}
                value={expOutput}
                onChange={(e) => setExpOutput(e.target.value)}
                className="w-full p-4 rounded bg-surface border border-outline-variant text-on-surface text-sm"
              />
            )}
          </section>
        )}
      </main>
    </div>
  );
}
