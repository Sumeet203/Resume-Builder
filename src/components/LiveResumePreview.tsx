"use client";

import { IResume } from "@/types/resume.types";
import ResumeDocument from "@/components/ResumeDocument";

export default function LiveResumePreview({
  resume,
}: {
  resume: Partial<IResume>;
}) {
  return <ResumeDocument resume={resume} compact />;
}
