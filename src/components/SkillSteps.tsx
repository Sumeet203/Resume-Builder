"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles, X, Plus } from "lucide-react";

interface Props {
  resumeId: string;
  onNext: () => void;
  onBack: () => void;
}

export default function SkillsStep({ resumeId, onNext, onBack }: Props) {
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [suggestedSkills, setSuggestedSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!resumeId) return;
    const fetchResume = async () => {
      try {
        const { data } = await axios.get(`/api/resumes/${resumeId}`);
        const resume = data?.data || data?.resume;
        setSkills(resume?.skills || []);
      } catch (error) {
        console.error(error);
      }
    };
    fetchResume();
  }, [resumeId]);

  const addSkill = (val?: string) => {
    const trimmed = (val ?? skillInput).trim();
    if (!trimmed) return;
    if (!skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
    if (!val) setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((item) => item !== skill));
  };

  const generateSkills = async () => {
    try {
      setAiLoading(true);
      const { data: resumeData } = await axios.get(`/api/resumes/${resumeId}`);
      const resume = resumeData?.data || resumeData?.resume;

      const { data } = await axios.post("/api/ai/generate-skills", {
        jobTitle: resume?.title || "Software Developer",
        experienceLevel: resume?.experienceLevel || "Mid-Level",
      });

      const generated: string[] = data?.data?.skills || [];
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
      await axios.patch(`/api/resumes/${resumeId}`, { skills });
      onNext();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            3. Technical Skills
          </h2>
          <p className="font-body text-sm text-on-surface-variant">
            Add skills as removable tags or request AI-generated suggestions.
          </p>
        </div>

        <button
          type="button"
          onClick={generateSkills}
          disabled={aiLoading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-sm font-medium hover:bg-primary hover:text-on-primary transition-colors duration-150 disabled:opacity-50"
        >
          <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{aiLoading ? "Generating..." : "Suggest Skills"}</span>
        </button>
      </div>

      {/* Add Skill Input */}
      <div className="flex gap-2">
        <input
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addSkill();
            }
          }}
          placeholder="e.g. TypeScript, Next.js 16, MongoDB"
          className="flex-1 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        />
        <button
          type="button"
          onClick={() => addSkill()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-primary"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      {/* Active Skills */}
      <div className="flex flex-wrap items-center gap-2 min-h-[40px]">
        {skills.length === 0 ? (
          <span className="font-body text-sm text-on-surface-variant">
            No skills added yet. Add manually or click Suggest Skills.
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
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
                className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-primary/30"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* AI Suggestions */}
      {suggestedSkills.length > 0 && (
        <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
          <span className="font-label text-xs font-medium text-secondary">
            AI Suggestions (click to add)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {suggestedSkills.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  addSkill(s);
                  setSuggestedSkills((prev) => prev.filter((item) => item !== s));
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-secondary hover:text-secondary"
              >
                <span>+ {s}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <footer className="pt-4 border-t border-outline-variant flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-sm font-medium"
        >
          <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={saveSkills}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <span>{loading ? "Saving..." : "Next: Projects"}</span>
          <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
