"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Pencil, Sparkles, Download } from "lucide-react";
import { useParams } from "next/navigation";

interface Resume {
  title: string;
  summary: string;
  personalInfo: {
    fullname?: string;
    fullName?: string;
    email?: string;
    mobile?: string;
    phone?: string;
    location?: string;
    github?: string;
    linkedIn?: string;
    linkedin?: string;
    portfolio?: string;
  };
  education: {
    institute: string;
    degree: string;
    startDate: string;
    endDate: string;
  }[];
  skills: string[];
  projects: {
    title: string;
    description: string;
    techStack: string[];
    githubUrl: string;
    liveUrl: string;
  }[];
  workExperience: {
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    description: string;
  }[];
  certifications: string[];
}

export default function ResumePreviewPage() {
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const { resumeId } = useParams();

  useEffect(() => {
    if (!resumeId) return;
    const fetchResume = async () => {
      try {
        const { data } = await axios.get(`/api/resumes/${resumeId}`);
        setResume(data?.data || data?.resume || null);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [resumeId]);

  const handleDownloadPdf = () => {
    window.print();
  };

  const fullName =
    resume?.personalInfo?.fullname || resume?.personalInfo?.fullName || "";
  const phone =
    resume?.personalInfo?.mobile || resume?.personalInfo?.phone || "";
  const linkedIn =
    resume?.personalInfo?.linkedIn || resume?.personalInfo?.linkedin || "";

  const contactItems = [
    resume?.personalInfo?.location,
    resume?.personalInfo?.email,
    phone,
    resume?.personalInfo?.github,
    linkedIn,
    resume?.personalInfo?.portfolio,
  ].filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* External Preview Action Toolbar */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-outline-variant no-print">
        <div className="max-w-5xl mx-auto px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/resume"
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
            </Link>
            <div className="flex flex-col">
              <h1 className="font-title text-base font-semibold text-on-surface">
                {resume?.title || "Resume Preview"}
              </h1>
              <span className="font-mono text-[13px] font-medium text-on-surface-variant">
                A4 Document · Print-Ready
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/resume/${resumeId}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-outline"
            >
              <Pencil className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Edit Resume</span>
            </Link>

            <Link
              href={`/resume/${resumeId}/ai-tools`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-secondary-container text-on-secondary-container font-label text-sm font-medium hover:opacity-90"
            >
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>ATS Analysis</span>
            </Link>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90"
            >
              <Download className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Document Stage */}
      <main className="flex-1 py-8 px-4 flex justify-center">
        {loading ? (
          <div
            aria-busy="true"
            aria-label="Loading resume preview"
            className="w-full max-w-[794px] bg-surface-container border border-outline-variant rounded-sm p-6 sm:p-12 flex flex-col gap-6"
          >
            <div className="pb-4 border-b border-outline-variant flex flex-col gap-2">
              <div className="h-9 w-56 rounded-sm bg-surface-container-highest animate-pulse" />
              <div className="h-5 w-40 rounded-sm bg-surface-container-highest animate-pulse" />
              <div className="h-4 w-full rounded-sm bg-surface-container-highest animate-pulse" />
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="h-5 w-48 rounded-sm bg-surface-container-highest animate-pulse" />
                <div className="h-4 w-full rounded-sm bg-surface-container-highest animate-pulse" />
                <div className="h-4 w-5/6 rounded-sm bg-surface-container-highest animate-pulse" />
              </div>
            ))}
          </div>
        ) : !resume ? (
          <div className="w-full max-w-[794px] p-12 rounded-md bg-surface-container border border-outline-variant text-center flex flex-col items-center gap-4">
            <p className="font-headline text-xl text-on-surface">
              Resume not found
            </p>
            <Link
              href="/resume"
              className="px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold"
            >
              Back to Dashboard
            </Link>
          </div>
        ) : (
          /* White A4 Print-Friendly Resume Sheet */
          <article
            id="a4-resume-sheet"
            aria-label="Resume A4 preview"
            className="w-full max-w-[794px] bg-paper text-on-paper rounded-sm p-6 sm:p-12 shadow-xl flex flex-col gap-6"
          >
            {/* 1. Contact Information Header */}
            <header className="pb-4 border-b border-on-paper/20 flex flex-col gap-1">
              <h2 className="font-headline text-[28px] leading-[34px] sm:text-[36px] sm:leading-[44px] font-semibold text-on-paper">
                {fullName || "Your Name"}
              </h2>
              {resume.title && (
                <p className="font-title text-base font-semibold text-on-paper/80">
                  {resume.title}
                </p>
              )}
              {contactItems.length > 0 && (
                <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-sm text-on-paper/80">
                  {contactItems.map((item, idx) => (
                    <span key={idx} className="inline-flex items-center gap-3">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              )}
            </header>

            {/* 2. Professional Summary */}
            {resume.summary && (
              <section className="flex flex-col gap-1.5">
                <h3 className="font-label text-sm font-semibold uppercase tracking-wider text-on-paper border-b border-on-paper/15 pb-1">
                  Professional Summary
                </h3>
                <p className="font-body text-sm leading-relaxed text-on-paper/90">
                  {resume.summary}
                </p>
              </section>
            )}

            {/* 3. Technical Skills */}
            {resume.skills && resume.skills.length > 0 && (
              <section className="flex flex-col gap-1.5">
                <h3 className="font-label text-sm font-semibold uppercase tracking-wider text-on-paper border-b border-on-paper/15 pb-1">
                  Technical Skills
                </h3>
                <p className="font-body text-sm text-on-paper/90">
                  {resume.skills.join(" · ")}
                </p>
              </section>
            )}

            {/* 4. Work Experience */}
            {resume.workExperience && resume.workExperience.length > 0 && (
              <section className="flex flex-col gap-4">
                <h3 className="font-label text-sm font-semibold uppercase tracking-wider text-on-paper border-b border-on-paper/15 pb-1">
                  Work Experience
                </h3>
                {resume.workExperience.map((exp, index) => (
                  <div key={index} className="flex flex-col gap-1">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h4 className="font-title text-base font-semibold text-on-paper">
                        {exp.position}
                        {exp.company ? ` — ${exp.company}` : ""}
                      </h4>
                      <span className="font-mono text-[13px] text-on-paper/70 tabular-nums">
                        {exp.startDate}
                        {exp.endDate ? ` – ${exp.endDate}` : ""}
                      </span>
                    </div>
                    {exp.description && (
                      <p className="font-body text-sm leading-relaxed text-on-paper/90 whitespace-pre-line">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </section>
            )}

            {/* 5. Projects */}
            {resume.projects && resume.projects.length > 0 && (
              <section className="flex flex-col gap-3">
                <h3 className="font-label text-sm font-semibold uppercase tracking-wider text-on-paper border-b border-on-paper/15 pb-1">
                  Projects
                </h3>
                {resume.projects.map((project, index) => (
                  <div key={index} className="flex flex-col gap-1">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h4 className="font-title text-base font-semibold text-on-paper">
                        {project.title}
                      </h4>
                      {(project.liveUrl || project.githubUrl) && (
                        <span className="font-mono text-[13px] text-on-paper/70">
                          {project.liveUrl || project.githubUrl}
                        </span>
                      )}
                    </div>
                    {project.description && (
                      <p className="font-body text-sm leading-relaxed text-on-paper/90">
                        {project.description}
                      </p>
                    )}
                    {project.techStack && project.techStack.length > 0 && (
                      <p className="font-mono text-xs text-on-paper/70">
                        Stack: {project.techStack.join(", ")}
                      </p>
                    )}
                  </div>
                ))}
              </section>
            )}

            {/* 6. Education */}
            {resume.education && resume.education.length > 0 && (
              <section className="flex flex-col gap-2">
                <h3 className="font-label text-sm font-semibold uppercase tracking-wider text-on-paper border-b border-on-paper/15 pb-1">
                  Education
                </h3>
                {resume.education.map((edu, index) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                  >
                    <span className="font-title text-base font-semibold text-on-paper">
                      {edu.institute}
                      {edu.degree ? ` — ${edu.degree}` : ""}
                    </span>
                    <span className="font-mono text-[13px] text-on-paper/70 tabular-nums">
                      {edu.startDate}
                      {edu.endDate ? ` – ${edu.endDate}` : ""}
                    </span>
                  </div>
                ))}
              </section>
            )}

            {/* 7. Certifications */}
            {resume.certifications && resume.certifications.length > 0 && (
              <section className="flex flex-col gap-1.5">
                <h3 className="font-label text-sm font-semibold uppercase tracking-wider text-on-paper border-b border-on-paper/15 pb-1">
                  Certifications
                </h3>
                <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-sm text-on-paper/90">
                  {resume.certifications.map((cert, index) => (
                    <li key={index}>{cert}</li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
