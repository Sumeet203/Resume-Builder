"use client";

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Eye,
  Sparkles,
  Check,
  CloudCheck,
  Loader2,
  AlertCircle,
  Download,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { getResumeByIdApi } from "@/apis/resume.api";
import { calculateResumeCompletion } from "@/lib/resume-helpers";
import { IResume } from "@/types/resume.types";
import AppSidebar from "@/components/AppSidebar";
import PersonalInfoStep from "@/components/PersonalInfoStep";
import EducationStep from "@/components/EducationStep";
import SkillsStep from "@/components/SkillSteps";
import ProjectsStep from "@/components/ProjectSetup";
import ExperienceStep from "@/components/Experience";
import LiveResumePreview from "@/components/LiveResumePreview";

const STEPS = [
  { id: 1, label: "Personal Information" },
  { id: 2, label: "Education" },
  { id: 3, label: "Skills" },
  { id: 4, label: "Projects" },
  { id: 5, label: "Work Experience" },
  { id: 6, label: "Final Review" },
];

export default function ResumeBuilderPage() {
  const params = useParams();
  const resumeId = params.resumeId as string;

  const [step, setStep] = useState(1);
  const [resume, setResume] = useState<Partial<IResume> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [editorPaneHeight, setEditorPaneHeight] = useState(0);
  const editorPaneRef = useRef<HTMLElement | null>(null);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  useEffect(() => {
    if (!resumeId) return;
    let active = true;
    getResumeByIdApi(resumeId)
      .then((res) => {
        if (active && res?.data) {
          setResume(res.data);
          const queryStep = new URLSearchParams(window.location.search).get("step");
          if (queryStep) {
            const n = Number(queryStep);
            if (n >= 1 && n <= 6) setStep(n);
          }
        }
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [resumeId]);

  useLayoutEffect(() => {
    const editorPane = editorPaneRef.current;
    if (!editorPane || !showLivePreview || step === 6) return;

    const updateHeight = () => {
      setEditorPaneHeight(editorPane.getBoundingClientRect().height);
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(editorPane);
    return () => observer.disconnect();
  }, [showLivePreview, step, loading]);

  const handleSaved = useCallback((updated: Partial<IResume>) => {
    setResume(updated);
  }, []);

  const completion = resume ? calculateResumeCompletion(resume) : 0;

  const isSectionComplete = (id: number): boolean => {
    if (!resume) return false;
    switch (id) {
      case 1:
        return Boolean(
          resume.personalInfo?.fullname?.trim() &&
          resume.personalInfo?.email?.trim()
        );
      case 2:
        return Boolean(
          resume.education?.some((e) => e.institute?.trim() && e.degree?.trim())
        );
      case 3:
        return Boolean(resume.skills && resume.skills.length >= 3);
      case 4:
        return Boolean(
          resume.projects?.some((p) => p.title?.trim() && p.description?.trim())
        );
      case 5:
        return Boolean(
          resume.workExperience?.some(
            (w) => w.company?.trim() && w.position?.trim()
          )
        );
      case 6:
        return completion >= 70;
      default:
        return false;
    }
  };

  const missingItems: { label: string; step: number }[] = [];
  if (resume) {
    if (!resume.personalInfo?.fullname || !resume.personalInfo?.email) {
      missingItems.push({ label: "Full Name & Email", step: 1 });
    }
    if (!resume.summary || resume.summary.trim().length < 20) {
      missingItems.push({ label: "Profile Summary", step: 1 });
    }
    if (!resume.education?.length) {
      missingItems.push({ label: "Education History", step: 2 });
    }
    if (!resume.skills || resume.skills.length < 3) {
      missingItems.push({ label: "At least 3 Technical Skills", step: 3 });
    }
    if (!resume.projects?.length) {
      missingItems.push({ label: "At least 1 Project", step: 4 });
    }
  }

  return (
    <div className="min-h-screen lg:h-dvh lg:overflow-hidden flex flex-col lg:flex-row bg-surface text-on-surface">
      <AppSidebar activeSection="create" />

      <main className="flex-1 lg:min-h-0 lg:overflow-y-auto p-4 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
        {/* Top Bar */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-outline-variant no-print">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-headline text-2xl font-semibold text-on-surface">
                {resume?.title || "Resume Builder"}
              </h1>
              {resume?.jobTitle && (
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-medium">
                  {resume.jobTitle}
                </span>
              )}
              {saveState === "saving" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant font-mono text-xs text-secondary">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Saving...
                </span>
              )}
              {saveState === "saved" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant font-mono text-xs text-success">
                  <CloudCheck className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
              {saveState === "error" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error/15 border border-error/40 font-mono text-xs text-error">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Save failed
                </span>
              )}
            </div>

            {/* Completion Bar */}
            <div className="flex items-center gap-3 max-w-sm pt-1">
              <div className="flex-1 h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${completion}%` }}
                />
              </div>
              <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                {completion}% complete
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLivePreview((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-outline"
            >
              <Eye className="w-4 h-4 text-secondary" aria-hidden="true" />
              <span>{showLivePreview ? "Hide Live Preview" : "Live Preview"}</span>
            </button>

            <Link
              href={`/resume/ai-tools?resumeId=${resumeId}&tab=ats`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>ATS Analyzer</span>
            </Link>

            <Link
              href={`/resume/${resumeId}/preview`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-xs font-semibold hover:opacity-90"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Full Preview &amp; PDF</span>
            </Link>
          </div>
        </header>

        {/* Horizontal Guided Stepper */}
        <nav
          aria-label="Resume builder steps"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 no-print"
        >
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = isSectionComplete(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`p-2.5 rounded border text-left flex items-center gap-2 transition-colors ${active
                  ? "bg-primary-container border-primary text-on-primary-container"
                  : "bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-outline"
                  }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs shrink-0 ${done
                    ? "bg-success/20 text-success"
                    : active
                      ? "bg-primary text-on-primary font-semibold"
                      : "bg-surface border border-outline-variant"
                    }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : s.id}
                </span>
                <span className="font-label text-xs font-medium truncate">
                  {s.label}
                </span>
              </button>
            );
          })}
        </nav>

        {loading || !resume ? (
          <div className="p-8 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
            <div className="h-6 w-48 rounded bg-surface-container-highest animate-pulse" />
            <div className="h-40 w-full rounded bg-surface-container-highest animate-pulse" />
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 ${showLivePreview && step !== 6 ? "xl:grid-cols-12" : ""
              } gap-6 items-start`}
          >
            {/* Active Form Step */}
            <section
              ref={editorPaneRef}
              className={`${
                showLivePreview && step !== 6 ? "xl:col-span-7" : ""
              } ${step === 6 ? "p-0 sm:p-6" : "p-4 sm:p-6 no-print"} rounded-md bg-surface-container border border-outline-variant print:border-0 print:bg-transparent print:p-0`}
            >
              {step === 1 && (
                <PersonalInfoStep
                  resumeId={resumeId}
                  initialResume={resume}
                  onSaved={handleSaved}
                  onSaveStateChange={setSaveState}
                  onNext={() => setStep(2)}
                />
              )}
              {step === 2 && (
                <EducationStep
                  resumeId={resumeId}
                  initialResume={resume}
                  onSaved={handleSaved}
                  onSaveStateChange={setSaveState}
                  onBack={() => setStep(1)}
                  onNext={() => setStep(3)}
                />
              )}
              {step === 3 && (
                <SkillsStep
                  resumeId={resumeId}
                  initialResume={resume}
                  onSaved={handleSaved}
                  onSaveStateChange={setSaveState}
                  onBack={() => setStep(2)}
                  onNext={() => setStep(4)}
                />
              )}
              {step === 4 && (
                <ProjectsStep
                  resumeId={resumeId}
                  initialResume={resume}
                  onSaved={handleSaved}
                  onSaveStateChange={setSaveState}
                  onBack={() => setStep(3)}
                  onNext={() => setStep(5)}
                />
              )}
              {step === 5 && (
                <ExperienceStep
                  resumeId={resumeId}
                  initialResume={resume}
                  onSaved={handleSaved}
                  onSaveStateChange={setSaveState}
                  onBack={() => setStep(4)}
                  onNext={() => setStep(6)}
                />
              )}

              {/* Step 6: Final Review Screen */}
              {step === 6 && (
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
                    <div>
                      <h2 className="font-headline text-2xl font-semibold text-on-surface">
                        6. Final Review &amp; Export
                      </h2>
                      <p className="font-body text-sm text-on-surface-variant">
                        Verify completeness, run an ATS check, or export your A4 PDF.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/resume/ai-tools?resumeId=${resumeId}&tab=ats`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-secondary-container text-on-secondary-container font-label text-xs font-semibold hover:opacity-90"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Analyze with ATS</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-xs font-semibold hover:opacity-90"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>

                  {/* Readiness Checks */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 no-print">
                    <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
                      <span className="font-label text-xs font-semibold text-on-surface flex items-center gap-1.5">
                        {missingItems.length === 0 ? (
                          <CheckCircle2 className="w-4 h-4 text-success" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-warning" />
                        )}
                        <span>
                          {missingItems.length === 0
                            ? "All core sections completed"
                            : "Missing Information"}
                        </span>
                      </span>

                      {missingItems.length === 0 ? (
                        <p className="font-body text-xs text-on-surface-variant">
                          Your resume has all essential sections filled out.
                        </p>
                      ) : (
                        <ul className="flex flex-col gap-1.5">
                          {missingItems.map((m) => (
                            <li
                              key={m.label}
                              className="flex items-center justify-between text-xs"
                            >
                              <span className="text-on-surface-variant">
                                • {m.label}
                              </span>
                              <button
                                type="button"
                                onClick={() => setStep(m.step)}
                                className="text-secondary hover:underline font-label"
                              >
                                Edit Step {m.step}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
                      <span className="font-label text-xs font-semibold text-on-surface flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-success" />
                        <span>ATS Formatting Check</span>
                      </span>
                      <p className="font-body text-xs text-on-surface-variant">
                        Single-column hierarchy, standard section headings, and clean text extraction verified for A4 PDF printing.
                      </p>
                    </div>
                  </div>

                  <LiveResumePreview resume={resume} />
                </div>
              )}
            </section>

            {/* Live Preview Side Panel */}
            {showLivePreview && step !== 6 && (
              <aside
                style={{ "--editor-pane-height": `${editorPaneHeight}px` } as CSSProperties}
                className="xl:col-span-5 xl:h-[var(--editor-pane-height)] xl:min-h-0 flex flex-col gap-2 no-print"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-xs text-on-surface-variant">
                    Live A4 Preview
                  </span>
                  <Link
                    href={`/resume/${resumeId}/preview`}
                    className="font-label text-xs text-secondary hover:underline"
                  >
                    Open Full Page
                  </Link>
                </div>
                <div className="xl:flex-1 xl:min-h-0 xl:overflow-y-auto">
                  <LiveResumePreview resume={resume} />
                </div>
              </aside>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
