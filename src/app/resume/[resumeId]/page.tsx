"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { Eye, Sparkles, CloudCheck } from "lucide-react";
import AppSidebar from "@/components/AppSidebar";
import PersonalInfoStep from "@/components/PersonalInfoStep";
import EducationStep from "@/components/EducationStep";
import SkillsStep from "@/components/SkillSteps";
import ProjectsStep from "@/components/ProjectSetup";
import ExperienceStep from "@/components/Experience";

const STEPS = [
  { id: 1, label: "Personal Information" },
  { id: 2, label: "Education" },
  { id: 3, label: "Skills" },
  { id: 4, label: "Projects" },
  { id: 5, label: "Work Experience" },
];

export default function ResumeBuilderPage() {
  const params = useParams();
  const resumeId = params.resumeId as string;
  const [step, setStep] = useState(1);
  const [resumeTitle, setResumeTitle] = useState("Resume Editor");

  useEffect(() => {
    if (!resumeId) return;
    axios
      .get(`/api/resumes/${resumeId}`)
      .then(({ data }) => {
        const resume = data?.data || data?.resume;
        if (resume?.title) setResumeTitle(resume.title);
      })
      .catch(() => { });
  }, [resumeId]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      <AppSidebar activeSection="editor" resumeId={resumeId} />

      <main className="flex-1 p-4 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6">
        {/* Editor Top Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-headline text-2xl font-semibold text-on-surface">
                {resumeTitle}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant font-mono text-xs text-success tabular-nums">
                <CloudCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Synced
              </span>
            </div>
            <p className="font-body text-sm text-on-surface-variant">
              Complete the 5 core sections below, then preview or run an ATS check.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/resume/${resumeId}/ai-tools`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-sm font-medium hover:bg-primary hover:text-on-primary transition-colors duration-150"
            >
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>AI &amp; ATS</span>
            </Link>
            <Link
              href={`/resume/${resumeId}/preview`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-outline transition-colors duration-150"
            >
              <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Preview</span>
            </Link>
          </div>
        </header>

        {/* Multi-Step Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Step Progress Navigation */}
          <nav
            aria-label="Resume editor steps"
            className="lg:col-span-4 p-4 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-1"
          >
            <div className="px-2 pb-2 mb-1 border-b border-outline-variant flex items-center justify-between">
              <span className="font-label text-xs font-medium text-on-surface-variant">
                Progress
              </span>
              <span className="font-mono text-[13px] font-medium text-secondary tabular-nums">
                Step {step} of 5
              </span>
            </div>

            {STEPS.map((s) => {
              const active = s.id === step;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={
                    active
                      ? "w-full flex items-center gap-2.5 px-3 py-2.5 rounded bg-primary-container text-on-primary-container text-left transition-colors duration-150"
                      : "w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface text-left transition-colors duration-150"
                  }
                >
                  <span
                    className={
                      active
                        ? "w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center font-mono text-xs font-semibold tabular-nums shrink-0"
                        : "w-6 h-6 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center font-mono text-xs tabular-nums shrink-0"
                    }
                  >
                    {s.id}
                  </span>
                  <span className="font-label text-sm font-medium">
                    {s.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Main Form Area */}
          <section className="lg:col-span-8 p-6 rounded-md bg-surface-container border border-outline-variant">
            {step === 1 && (
              <PersonalInfoStep resumeId={resumeId} onNext={() => setStep(2)} />
            )}
            {step === 2 && (
              <EducationStep
                resumeId={resumeId}
                onBack={() => setStep(1)}
                onNext={() => setStep(3)}
              />
            )}
            {step === 3 && (
              <SkillsStep
                resumeId={resumeId}
                onBack={() => setStep(2)}
                onNext={() => setStep(4)}
              />
            )}
            {step === 4 && (
              <ProjectsStep
                resumeId={resumeId}
                onBack={() => setStep(3)}
                onNext={() => setStep(5)}
              />
            )}
            {step === 5 && (
              <ExperienceStep
                resumeId={resumeId}
                onBack={() => setStep(4)}
                onNext={() => setStep(5)}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
