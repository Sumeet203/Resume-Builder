import { IResume } from "@/types/resume.types";

function toBulletLines(text?: string): string[] {
  if (!text) return [];
  return text
    .split(/\n+/)
    .map((line) => line.replace(/^[\s•\-*]+/, "").trim())
    .filter(Boolean);
}

export default function ResumeDocument({
  resume,
  compact = false,
}: {
  resume: Partial<IResume>;
  compact?: boolean;
}) {
  const pi = resume.personalInfo;
  const contactItems = [
    pi?.location,
    pi?.email,
    pi?.mobile,
    pi?.linkedIn,
    pi?.github,
    pi?.portfolio,
  ].filter(Boolean);

  const subtitleParts = [
    resume.jobTitle || resume.title,
    ...(resume.skills?.slice(0, 3) || []),
  ].filter(Boolean);

  return (
    <article
      id="a4-resume-sheet"
      aria-label="Resume Document"
      className={`w-full bg-paper text-on-paper rounded-sm shadow-xl flex flex-col font-sans ${
        compact ? "p-4 sm:p-8 gap-4 text-[12.5px]" : "p-4 sm:p-12 gap-5 text-[13.5px]"
      }`}
    >
      {/* Centered Header */}
      <header className="flex flex-col items-center text-center gap-1 pb-2">
        <h1
          className={`font-bold uppercase tracking-wide text-on-paper ${
            compact ? "text-2xl" : "text-3xl sm:text-[34px] leading-tight"
          }`}
        >
          {pi?.fullname || "YOUR FULL NAME"}
        </h1>

        {subtitleParts.length > 0 && (
          <p className="font-semibold text-on-paper/90 text-xs sm:text-[13px]">
            {subtitleParts.join(" | ")}
          </p>
        )}

        {contactItems.length > 0 && (
          <p className="text-xs text-on-paper/80 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
            {contactItems.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">|</span>}
                <span>{item}</span>
              </span>
            ))}
          </p>
        )}
      </header>

      {/* Professional Summary */}
      {resume.summary && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-on-paper border-b border-on-paper/70 pb-1">
            Professional Summary
          </h2>
          <p className="leading-relaxed text-on-paper/90">{resume.summary}</p>
        </section>
      )}

      {/* Work Experience */}
      {resume.workExperience && resume.workExperience.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-on-paper border-b border-on-paper/70 pb-1">
            Work Experience
          </h2>
          {resume.workExperience.map((exp, idx) => {
            const bullets = [
              ...toBulletLines(exp.description || exp.responsibilities),
              ...toBulletLines(exp.achievements),
            ];
            return (
              <div key={idx} className="flex flex-col gap-1">
                <h3 className="font-bold text-on-paper">
                  {exp.position || "Role"}
                </h3>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-on-paper/90 font-semibold text-xs sm:text-[13px]">
                  <span>
                    {exp.company}
                    {exp.employmentType ? ` · ${exp.employmentType}` : ""}
                  </span>
                  <span className="tabular-nums">
                    {exp.startDate}
                    {exp.endDate ? ` – ${exp.endDate}` : ""}
                  </span>
                </div>
                {bullets.length > 0 && (
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-on-paper/90 leading-relaxed mt-0.5">
                    {bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Projects */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-on-paper border-b border-on-paper/70 pb-1">
            Projects
          </h2>
          {resume.projects.map((proj, idx) => {
            const bullets = toBulletLines(proj.description);
            return (
              <div key={idx} className="flex flex-col gap-1">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <h3 className="font-bold text-on-paper">
                    {proj.title || "Project"}
                  </h3>
                  {(proj.liveUrl || proj.githubUrl) && (
                    <span className="text-xs text-on-paper/75">
                      {proj.liveUrl || proj.githubUrl}
                    </span>
                  )}
                </div>
                {proj.techStack && proj.techStack.length > 0 && (
                  <p className="text-xs font-medium text-on-paper/80">
                    Technologies: {proj.techStack.join(", ")}
                  </p>
                )}
                {bullets.length > 0 && (
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-on-paper/90 leading-relaxed mt-0.5">
                    {bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Education */}
      {resume.education && resume.education.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-on-paper border-b border-on-paper/70 pb-1">
            Education
          </h2>
          {resume.education.map((edu, idx) => (
            <div key={idx} className="flex flex-col gap-0.5">
              <h3 className="font-bold text-on-paper">
                {edu.degree}
                {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ""}
              </h3>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 font-semibold text-xs sm:text-[13px] text-on-paper/90">
                <span>
                  {edu.institute}
                  {edu.grade ? ` · ${edu.grade}` : ""}
                </span>
                <span className="tabular-nums">
                  {edu.startDate}
                  {edu.endDate ? ` – ${edu.endDate}` : ""}
                </span>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {((resume.skills && resume.skills.length > 0) ||
        (resume.softSkills && resume.softSkills.length > 0)) && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-on-paper border-b border-on-paper/70 pb-1">
            Skills
          </h2>
          <ul className="list-disc pl-5 flex flex-col gap-1 text-on-paper/90 leading-relaxed">
            {resume.skills && resume.skills.length > 0 && (
              <li>
                <span className="font-semibold text-on-paper">Technical: </span>
                {resume.skills.join(", ")}
              </li>
            )}
            {resume.softSkills && resume.softSkills.length > 0 && (
              <li>
                <span className="font-semibold text-on-paper">
                  Core Competencies:{" "}
                </span>
                {resume.softSkills.join(", ")}
              </li>
            )}
          </ul>
        </section>
      )}

      {/* Certifications */}
      {resume.certifications && resume.certifications.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-on-paper border-b border-on-paper/70 pb-1">
            Certifications
          </h2>
          <ul className="list-disc pl-5 flex flex-col gap-1 text-on-paper/90 leading-relaxed">
            {resume.certifications.map((cert, idx) => (
              <li key={idx}>{cert}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
