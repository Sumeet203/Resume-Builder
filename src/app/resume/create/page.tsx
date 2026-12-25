"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileText,
  Sparkles,
  LayoutTemplate,
  Briefcase,
} from "lucide-react";
import { createResumeApi } from "@/apis/resume.api";
import AppSidebar from "@/components/AppSidebar";

const EXPERIENCE_LEVELS = [
  "Fresher",
  "Student",
  "Internship",
  "Entry Level",
  "Mid Level",
  "Senior Level",
];

const TEMPLATES = [
  {
    id: "executive-classic",
    name: "Executive Classic",
    description: "Centered header, crisp horizontal dividers, and ATS-friendly bullets.",
  },
  {
    id: "modern-tech",
    name: "Modern Tech",
    description: "Clean hierarchy highlighting projects, stack, and metrics.",
  },
  {
    id: "blank",
    name: "Blank Canvas",
    description: "Start fresh with a clean, guided 5-step structure.",
  },
];

export default function CreateResumeEntryPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Mid Level");
  const [templateId, setTemplateId] = useState("executive-classic");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !jobTitle.trim()) {
      setError("Please enter both a resume title and target job role.");
      return;
    }

    try {
      setError(null);
      setSubmitting(true);
      const res = await createResumeApi({
        title: title.trim(),
        jobTitle: jobTitle.trim(),
        experienceLevel,
        templateId,
      });

      const id = res?.data?._id;
      if (id) {
        router.push(`/resume/${id}`);
      } else {
        setError("Could not create resume. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to create resume. Please ensure you are signed in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen lg:h-dvh lg:overflow-hidden flex flex-col lg:flex-row bg-surface text-on-surface">
      <AppSidebar activeSection="create" />

      <main className="flex-1 lg:min-h-0 lg:overflow-y-auto p-4 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-8">
        <header className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-mono text-xs mb-1">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Guided 5-Step Builder</span>
          </div>
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-[34px] lg:leading-[42px] font-semibold text-on-surface">
            Create a New Resume
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Tell us what role you&apos;re targeting so Gemini AI and our ATS analyzer can tailor suggestions for you.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="p-6 sm:p-8 rounded-lg bg-surface-container border border-outline-variant flex flex-col gap-6"
        >
          {error && (
            <div
              role="alert"
              className="p-3 rounded bg-error/10 border border-error/40 text-error font-label text-xs font-medium"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Resume Title
              </span>
              <div className="relative flex items-center">
                <FileText
                  className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Frontend Engineer — 2026"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Target Job Role
              </span>
              <div className="relative flex items-center">
                <Briefcase
                  className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-sm font-medium text-on-surface">
              Experience Level
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {EXPERIENCE_LEVELS.map((level) => {
                const active = experienceLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setExperienceLevel(level)}
                    className={`px-3.5 py-2.5 rounded border text-left font-label text-sm transition-colors ${
                      active
                        ? "bg-primary-container border-primary text-on-primary-container font-semibold"
                        : "bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-outline"
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-sm font-medium text-on-surface flex items-center gap-1.5">
              <LayoutTemplate className="w-4 h-4 text-secondary" aria-hidden="true" />
              <span>Starting Template</span>
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {TEMPLATES.map((tpl) => {
                const active = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`p-4 rounded border text-left flex flex-col gap-1 transition-colors ${
                      active
                        ? "bg-primary-container/60 border-primary text-on-surface"
                        : "bg-surface border-outline-variant text-on-surface-variant hover:border-outline"
                    }`}
                  >
                    <span className="font-title text-sm font-semibold text-on-surface">
                      {tpl.name}
                    </span>
                    <span className="font-body text-xs text-on-surface-variant">
                      {tpl.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <span>{submitting ? "Creating..." : "Start Building Resume"}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
