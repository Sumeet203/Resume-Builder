import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sparkles } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import ResumeModel from "@/models/Resume.model";
import PublicPrintButton from "@/components/PublicPrintButton";
import ResumeDocument from "@/components/ResumeDocument";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const resume = await ResumeModel.findOne({
    publicSlug: slug,
    isPublic: true,
  })
    .select("title jobTitle personalInfo.fullname summary")
    .lean();

  if (!resume) {
    return { title: "Resume Not Found — ResuMind AI" };
  }

  const name = resume.personalInfo?.fullname || "Candidate";
  return {
    title: `${name} — ${resume.jobTitle || resume.title || "Resume"} | ResuMind AI`,
    description:
      resume.summary?.slice(0, 150) ||
      `Public resume for ${name} hosted on ResuMind AI.`,
  };
}

export default async function PublicResumePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();

  const resume = await ResumeModel.findOne({
    publicSlug: slug,
    isPublic: true,
  });

  if (!resume) {
    notFound();
  }

  resume.lastAccessedAt = new Date();
  await resume.save();

  const safeResume = {
    title: resume.title,
    jobTitle: resume.jobTitle,
    summary: resume.summary,
    personalInfo: resume.personalInfo,
    workExperience: resume.workExperience,
    projects: resume.projects,
    education: resume.education,
    skills: resume.skills,
    softSkills: resume.softSkills,
    certifications: resume.certifications,
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-outline-variant no-print">
        <div className="max-w-5xl mx-auto px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-on-primary-container">
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-headline text-lg font-semibold text-on-surface">
              ResuMind AI
            </span>
          </Link>

          <PublicPrintButton />
        </div>
      </header>

      <main className="flex-1 py-8 px-4 flex justify-center">
        <div className="w-full max-w-[794px]">
          <ResumeDocument resume={safeResume} />
        </div>
      </main>
    </div>
  );
}
