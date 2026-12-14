"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import {
  Sparkles,
  RefreshCw,
  Check,
  AlertCircle,
  CheckCircle2,
  Loader2,
  FileText,
  Wand2,
} from "lucide-react";
import AppSidebar from "@/components/AppSidebar";
import {
  generateSummaryApi,
  improveContentApi,
  getATSScoreApi,
} from "@/apis/ai.api";

interface ResumeData {
  _id: string;
  title: string;
  summary?: string;
  skills?: string[];
  personalInfo?: {
    fullname?: string;
    email?: string;
    location?: string;
  };
  workExperience?: {
    company?: string;
    position?: string;
    description?: string;
  }[];
  projects?: {
    title?: string;
    description?: string;
  }[];
  education?: {
    institute?: string;
    degree?: string;
  }[];
}

interface ATSResult {
  score?: number;
  atsScore?: number;
  feedback?: string[];
  suggestions?: string[];
  missingKeywords?: string[];
  matchedKeywords?: string[];
  strengths?: string[];
}

export default function AIToolsPage() {
  const params = useParams();
  const resumeId = params.resumeId as string;

  const [resume, setResume] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(true);

  const [summaryLoading, setSummaryLoading] = useState(false);
  const [suggestedSummary, setSuggestedSummary] = useState("");
  const [summarySaved, setSummarySaved] = useState(false);

  const [improveInput, setImproveInput] = useState("");
  const [improvedText, setImprovedText] = useState("");
  const [improveLoading, setImproveLoading] = useState(false);

  const [atsLoading, setAtsLoading] = useState(false);
  const [atsResult, setAtsResult] = useState<ATSResult | null>(null);

  useEffect(() => {
    if (!resumeId) return;
    const fetchResume = async () => {
      try {
        const { data } = await axios.get(`/api/resumes/${resumeId}`);
        const res = data?.data || data?.resume;
        setResume(res || null);
        if (res?.summary) setSuggestedSummary(res.summary);
        if (res?.workExperience?.[0]?.description) {
          setImproveInput(res.workExperience[0].description);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [resumeId]);

  const handleGenerateSummary = async () => {
    if (!resume) return;
    try {
      setSummaryLoading(true);
      setSummarySaved(false);
      const res = await generateSummaryApi({
        jobTitle: resume.title || "Software Engineer",
        experienceLevel: "Mid-Level",
        skills: resume.skills || [],
      });
      const text =
        res?.data?.summary ||
        res?.summary ||
        "";
      if (text) setSuggestedSummary(text);
    } catch (error) {
      console.error(error);
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleApplySummary = async () => {
    if (!suggestedSummary.trim()) return;
    try {
      await axios.patch(`/api/resumes/${resumeId}`, {
        summary: suggestedSummary,
      });
      setSummarySaved(true);
    } catch (error) {
      console.error(error);
    }
  };

  const handleImproveContent = async () => {
    if (!improveInput.trim()) return;
    try {
      setImproveLoading(true);
      const res = await improveContentApi({ content: improveInput });
      const text =
        res?.data?.improvedContent ||
        res?.data?.content ||
        res?.improvedContent ||
        "";
      if (text) setImprovedText(text);
    } catch (error) {
      console.error(error);
    } finally {
      setImproveLoading(false);
    }
  };

  const handleRunATS = async () => {
    if (!resume) return;
    try {
      setAtsLoading(true);
      const resumeText = [
        resume.title,
        resume.summary,
        (resume.skills || []).join(", "),
        ...(resume.workExperience || []).map(
          (w) => `${w.position} at ${w.company}: ${w.description}`
        ),
        ...(resume.projects || []).map((p) => `${p.title}: ${p.description}`),
        ...(resume.education || []).map((e) => `${e.degree} at ${e.institute}`),
      ]
        .filter(Boolean)
        .join("\n");

      const res = await getATSScoreApi({ resumeText });
      setAtsResult(res?.data || res || null);
    } catch (error) {
      console.error(error);
    } finally {
      setAtsLoading(false);
    }
  };

  const scoreValue = atsResult?.score ?? atsResult?.atsScore ?? null;
  const matchedList =
    atsResult?.matchedKeywords || resume?.skills?.slice(0, 6) || [];
  const improvementsList =
    atsResult?.suggestions ||
    atsResult?.feedback ||
    atsResult?.missingKeywords ||
    [];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      <AppSidebar activeSection="ai-tools" resumeId={resumeId} />

      <main className="flex-1 p-4 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-semibold text-on-surface">
              AI Assistant &amp; ATS Studio
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              Target resume:{" "}
              <strong className="text-on-surface">
                {resume?.title || "Loading..."}
              </strong>{" "}
              · Review every suggestion before applying.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateSummary}
            disabled={summaryLoading || loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {summaryLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {summaryLoading ? "Generating..." : "Generate Summary"}
            </span>
          </button>
        </header>

        {/* Two-Column AI Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: AI Generation & Review */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            {summaryLoading && (
              <div
                className="p-6 rounded-md bg-surface-container border border-primary/50 flex flex-col gap-4"
                aria-busy="true"
                aria-label="AI generating summary"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Loader2
                      className="w-5 h-5 text-primary animate-spin"
                      aria-hidden="true"
                    />
                    <span className="font-title text-base font-semibold text-on-surface">
                      AI is crafting your professional summary...
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="h-4 w-full rounded-sm bg-surface-container-highest animate-pulse" />
                  <div className="h-4 w-5/6 rounded-sm bg-surface-container-highest animate-pulse" />
                  <div className="h-4 w-2/3 rounded-sm bg-surface-container-highest animate-pulse" />
                </div>
              </div>
            )}

            {/* Generated Summary Result Card */}
            <article className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
              <header className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-[18px] h-[18px] text-primary" aria-hidden="true" />
                  <h2 className="font-title text-xl font-semibold text-on-surface">
                    Suggested Professional Summary
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-medium">
                  {summarySaved ? "Applied" : "Ready for Review"}
                </span>
              </header>

              <textarea
                rows={4}
                value={suggestedSummary}
                onChange={(e) => {
                  setSuggestedSummary(e.target.value);
                  setSummarySaved(false);
                }}
                placeholder="Click 'Generate Summary' to craft a tailored professional summary from your skills and role."
                className="w-full p-4 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />

              <footer className="pt-2 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleGenerateSummary}
                  disabled={summaryLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-transparent text-on-surface-variant hover:text-on-surface font-label text-xs font-medium"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>Regenerate</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSuggestedSummary("")}
                    className="px-3.5 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-outline"
                  >
                    Discard
                  </button>
                  <button
                    type="button"
                    onClick={handleApplySummary}
                    disabled={!suggestedSummary.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{summarySaved ? "Saved" : "Apply to Resume"}</span>
                  </button>
                </div>
              </footer>
            </article>

            {/* Improve Existing Content Card */}
            <article className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
              <header className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wand2 className="w-[18px] h-[18px] text-secondary" aria-hidden="true" />
                  <h2 className="font-title text-base font-semibold text-on-surface">
                    Smart Content Improvement
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleImproveContent}
                  disabled={improveLoading || !improveInput.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-xs font-medium hover:bg-primary hover:text-on-primary disabled:opacity-50 transition-colors duration-150"
                >
                  {improveLoading ? "Improving..." : "Improve with AI"}
                </button>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-1.5">
                  <span className="font-label text-xs font-medium text-on-surface-variant">
                    Original
                  </span>
                  <textarea
                    rows={4}
                    value={improveInput}
                    onChange={(e) => setImproveInput(e.target.value)}
                    placeholder="Paste a bullet point or paragraph to strengthen..."
                    className="w-full bg-transparent text-on-surface font-body text-sm focus:outline-none resize-none"
                  />
                </div>
                <div className="p-4 rounded bg-surface border border-secondary/40 flex flex-col gap-1.5">
                  <span className="font-label text-xs font-medium text-secondary">
                    AI Improved
                  </span>
                  <p className="font-body text-sm text-on-surface whitespace-pre-wrap">
                    {improvedText ||
                      "AI-enhanced impact statement will appear here."}
                  </p>
                </div>
              </div>
            </article>
          </section>

          {/* Right 5 cols: ATS Resume Assessment */}
          <aside className="lg:col-span-5 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-2xl font-semibold text-on-surface">
                ATS Assessment
              </h2>
              <button
                type="button"
                onClick={handleRunATS}
                disabled={atsLoading || loading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-secondary disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${atsLoading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>{atsLoading ? "Scanning..." : "Run Scan"}</span>
              </button>
            </div>

            <div className="p-4 rounded bg-surface border border-outline-variant flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium text-on-surface-variant">
                  Overall Compatibility
                </span>
                <span className="font-display text-[32px] leading-[40px] font-semibold text-secondary tabular-nums">
                  {scoreValue !== null ? `${scoreValue}/100` : "--/100"}
                </span>
              </div>
              <span className="px-3 py-1 rounded-full bg-success/20 text-success font-label text-xs font-medium">
                {scoreValue === null
                  ? "Not Scanned"
                  : scoreValue >= 80
                    ? "Strong Match"
                    : "Needs Polish"}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-medium text-on-surface">
                Detected Skills &amp; Keywords
              </span>
              <div className="flex flex-wrap gap-1.5">
                {matchedList.length > 0 ? (
                  matchedList.map((kw) => (
                    <span
                      key={kw}
                      className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-medium"
                    >
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="font-body text-xs text-on-surface-variant">
                    Add skills in the editor or run an ATS scan.
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-medium text-on-surface">
                Recommended Improvements
              </span>
              {improvementsList.length > 0 ? (
                <ul className="flex flex-col gap-2 font-body text-sm text-on-surface-variant">
                  {improvementsList.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertCircle
                        className="w-[18px] h-[18px] text-warning shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-start gap-2 font-body text-sm text-on-surface-variant">
                  <CheckCircle2
                    className="w-[18px] h-[18px] text-success shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Click &ldquo;Run Scan&rdquo; to evaluate your resume against ATS heuristics.
                  </span>
                </div>
              )}
            </div>

            {!atsResult && (
              <div className="p-3 rounded bg-surface border border-outline-variant flex items-center gap-2 text-xs text-on-surface-variant">
                <FileText className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>
                  Analysis runs securely via Gemini AI on your saved resume fields.
                </span>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
