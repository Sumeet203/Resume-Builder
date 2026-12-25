import { IResume } from "@/types/resume.types";

export function calculateResumeCompletion(resume: Partial<IResume>): number {
  let score = 0;

  // 1. Personal Info (25%)
  const pi = resume.personalInfo;
  if (pi) {
    if (pi.fullname?.trim()) score += 10;
    if (pi.email?.trim()) score += 8;
    if (pi.mobile?.trim() || pi.location?.trim()) score += 7;
  }

  // 2. Summary (15%)
  if (resume.summary && resume.summary.trim().length >= 20) {
    score += 15;
  }

  // 3. Education (20%)
  if (
    Array.isArray(resume.education) &&
    resume.education.some((e) => e.institute?.trim() && e.degree?.trim())
  ) {
    score += 20;
  }

  // 4. Skills (15%)
  if (Array.isArray(resume.skills) && resume.skills.length >= 3) {
    score += 15;
  } else if (Array.isArray(resume.skills) && resume.skills.length > 0) {
    score += 8;
  }

  // 5. Projects (15%)
  if (
    Array.isArray(resume.projects) &&
    resume.projects.some((p) => p.title?.trim() && p.description?.trim())
  ) {
    score += 15;
  }

  // 6. Work Experience (10% - optional for freshers, still contributes to 100%)
  if (
    Array.isArray(resume.workExperience) &&
    resume.workExperience.some((w) => w.company?.trim() && w.position?.trim())
  ) {
    score += 10;
  }

  return Math.min(100, score);
}

export function resumeToPlainText(resume: Partial<IResume>): string {
  const parts: string[] = [];

  if (resume.title) parts.push(`Resume Title: ${resume.title}`);
  if (resume.jobTitle) parts.push(`Target Job Role: ${resume.jobTitle}`);
  if (resume.experienceLevel)
    parts.push(`Experience Level: ${resume.experienceLevel}`);

  const pi = resume.personalInfo;
  if (pi) {
    parts.push(
      `Personal Info: ${[pi.fullname, pi.email, pi.mobile, pi.location, pi.linkedIn, pi.github, pi.portfolio]
        .filter(Boolean)
        .join(" | ")}`
    );
  }

  if (resume.summary) {
    parts.push(`Professional Summary:\n${resume.summary}`);
  }

  if (resume.skills?.length) {
    parts.push(`Technical Skills:\n${resume.skills.join(", ")}`);
  }

  if (resume.softSkills?.length) {
    parts.push(`Soft Skills:\n${resume.softSkills.join(", ")}`);
  }

  if (resume.workExperience?.length) {
    const expText = resume.workExperience
      .map(
        (w) =>
          `- ${w.position} at ${w.company} (${w.startDate} - ${w.endDate}): ${w.description || w.responsibilities || ""} ${w.achievements || ""}`
      )
      .join("\n");
    parts.push(`Work Experience:\n${expText}`);
  }

  if (resume.projects?.length) {
    const projText = resume.projects
      .map(
        (p) =>
          `- ${p.title} [${(p.techStack || []).join(", ")}]: ${p.description} (GitHub: ${p.githubUrl || "N/A"}, Live: ${p.liveUrl || "N/A"})`
      )
      .join("\n");
    parts.push(`Projects:\n${projText}`);
  }

  if (resume.education?.length) {
    const eduText = resume.education
      .map(
        (e) =>
          `- ${e.degree}${e.fieldOfStudy ? ` in ${e.fieldOfStudy}` : ""} at ${e.institute} (${e.startDate} - ${e.endDate})${e.grade ? ` | Grade: ${e.grade}` : ""}`
      )
      .join("\n");
    parts.push(`Education:\n${eduText}`);
  }

  if (resume.certifications?.length) {
    parts.push(`Certifications:\n${resume.certifications.join(", ")}`);
  }

  return parts.join("\n\n");
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}
