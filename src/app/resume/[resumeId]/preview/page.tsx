"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import apiClient from "@/lib/api-client";
import { ArrowLeft, Pencil, Sparkles, Download } from "lucide-react";
import { useParams } from "next/navigation";
import { IResume } from "@/types/resume.types";
import ResumeDocument from "@/components/ResumeDocument";

export default function ResumePreviewPage() {
  const [resume, setResume] = useState<Partial<IResume> | null>(null);
  const [loading, setLoading] = useState(true);
  const { resumeId } = useParams();

  useEffect(() => {
    if (!resumeId) return;
    const fetchResume = async () => {
      try {
        const { data } = await apiClient.get(`/api/resumes/${resumeId}`);
        const loaded = data?.data || data?.resume || null;
        setResume(loaded);
        if (
          loaded &&
          new URLSearchParams(window.location.search).get("print") === "1"
        ) {
          setTimeout(() => window.print(), 300);
        }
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

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* External Preview Action Toolbar */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-outline-variant no-print">
        <div className="max-w-5xl mx-auto px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/resume/my-resumes"
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface"
              aria-label="Back to My Resumes"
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
              href={`/resume/ai-tools?resumeId=${resumeId}&tab=ats`}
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
            className="w-full max-w-[794px] bg-surface-container border border-outline-variant rounded-sm p-4 sm:p-12 flex flex-col gap-6"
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
          <div className="w-full max-w-[794px] p-6 sm:p-12 rounded-md bg-surface-container border border-outline-variant text-center flex flex-col items-center gap-4">
            <p className="font-headline text-xl text-on-surface">
              Resume not found
            </p>
            <Link
              href="/resume/my-resumes"
              className="px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold"
            >
              Back to My Resumes
            </Link>
          </div>
        ) : (
          <div className="w-full max-w-[794px]">
            <ResumeDocument resume={resume} />
          </div>
        )}
      </main>
    </div>
  );
}
