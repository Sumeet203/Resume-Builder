"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles, X, Plus } from "lucide-react";
import { generateSkillsApi } from "@/apis/ai.api";
import { updateResumeApi } from "@/apis/resume.api";
import { IResume } from "@/types/resume.types";

interface Props {
  resumeId: string;
  initialResume: Partial<IResume>;
  onSaved: (updated: Partial<IResume>) => void;
  onSaveStateChange: (state: "idle" | "saving" | "saved" | "error") => void;
  onNext: () => void;
  onBack: () => void;
}

export default function SkillsStep({
  resumeId,
  initialResume,
  onSaved,
  onSaveStateChange,
  onNext,
  onBack,
}: Props) {
  const [skills, setSkills] = useState<string[]>(initialResume.skills || []);
  const [softSkills, setSoftSkills] = useState<string[]>(
    initialResume.softSkills || []
  );
  const [skillInput, setSkillInput] = useState("");
  const [softInput, setSoftInput] = useState("");
  const [suggestedSkills, setSuggestedSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const addTechSkill = (val?: string) => {
    const trimmed = (val ?? skillInput).trim();
    if (!trimmed) return;
    if (!skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
    if (!val) setSkillInput("");
  };

  const addSoftSkill = () => {
    const trimmed = softInput.trim();
    if (!trimmed) return;
    if (!softSkills.includes(trimmed)) {
      setSoftSkills((prev) => [...prev, trimmed]);
    }
    setSoftInput("");
  };

  const generateSkills = async () => {
    try {
      setAiLoading(true);
      const res = await generateSkillsApi({
        jobTitle:
          initialResume.jobTitle || initialResume.title || "Software Engineer",
        experienceLevel: initialResume.experienceLevel || "Mid Level",
      });
      const generated: string[] = Array.isArray(res?.data?.skills)
        ? res.data.skills
        : [];
      setSuggestedSkills(generated.filter((s) => !skills.includes(s)));
    } catch (error) {
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  const saveSkills = async () => {
    try {
      setLoading(true);
      onSaveStateChange("saving");
      const res = await updateResumeApi(resumeId, { skills, softSkills });
      if (res?.data) onSaved(res.data);
      onSaveStateChange("saved");
      onNext();
    } catch {
      onSaveStateChange("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            3. Skills
          </h2>
          <p className="font-body text-sm text-on-surface-variant">
            Organize your technical and soft skills for{" "}
            <strong className="text-on-surface">
              {initialResume.jobTitle || initialResume.title || "your role"}
            </strong>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={generateSkills}
          disabled={aiLoading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-sm font-medium hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{aiLoading ? "Generating..." : "Suggest Skills"}</span>
        </button>
      </div>

      {/* Technical Skills */}
      <div className="flex flex-col gap-3">
        <span className="font-label text-sm font-medium text-on-surface">
          Technical Skills
        </span>
        <div className="flex gap-2">
          <input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTechSkill();
              }
            }}
            placeholder="e.g. TypeScript, Next.js, MongoDB"
            className="flex-1 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={() => addTechSkill()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-primary"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-h-[36px]">
          {skills.length === 0 ? (
            <span className="font-body text-xs text-on-surface-variant">
              No technical skills added yet.
            </span>
          ) : (
            skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-primary-container border border-primary/40 text-on-primary-container font-label text-xs font-medium"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSkills((prev) => prev.filter((item) => item !== skill))
                  }
                  aria-label={`Remove ${skill}`}
                  className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-primary/30"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>

      {/* AI Suggestions */}
      {suggestedSkills.length > 0 && (
        <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
          <span className="font-label text-xs font-medium text-secondary">
            AI Suggestions for {initialResume.jobTitle || "your role"} (click to
            add)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {suggestedSkills.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  addTechSkill(s);
                  setSuggestedSkills((prev) =>
                    prev.filter((item) => item !== s)
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-secondary hover:text-secondary"
              >
                <span>+ {s}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Soft Skills */}
      <div className="flex flex-col gap-3 pt-2 border-t border-outline-variant">
        <span className="font-label text-sm font-medium text-on-surface">
          Soft Skills (Optional)
        </span>
        <div className="flex gap-2">
          <input
            value={softInput}
            onChange={(e) => setSoftInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSoftSkill();
              }
            }}
            placeholder="e.g. Technical Leadership, Cross-functional Communication"
            className="flex-1 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={addSoftSkill}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-primary"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>

        {softSkills.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {softSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-medium"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSoftSkills((prev) =>
                      prev.filter((item) => item !== skill)
                    )
                  }
                  aria-label={`Remove ${skill}`}
                  className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-secondary/30"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <footer className="pt-4 border-t border-outline-variant flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={saveSkills}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <span>{loading ? "Saving..." : "Save & Next: Projects"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
