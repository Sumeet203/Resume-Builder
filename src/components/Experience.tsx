"use client";

import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  Sparkles,
  SkipForward,
} from "lucide-react";
import { generateExperienceApi } from "@/apis/ai.api";
import { updateResumeApi } from "@/apis/resume.api";
import { IResume, IWorkExperience } from "@/types/resume.types";

interface Props {
  resumeId: string;
  initialResume: Partial<IResume>;
  onSaved: (updated: Partial<IResume>) => void;
  onSaveStateChange: (state: "idle" | "saving" | "saved" | "error") => void;
  onNext: () => void;
  onBack: () => void;
}

interface FormValues {
  workExperience: IWorkExperience[];
}

export default function ExperienceStep({
  resumeId,
  initialResume,
  onSaved,
  onSaveStateChange,
  onNext,
  onBack,
}: Props) {
  const [aiIndex, setAiIndex] = useState<number | null>(null);

  const mapExperience = (list?: IWorkExperience[]): IWorkExperience[] => {
    if (!list?.length) {
      return [
        {
          company: "",
          position: "",
          employmentType: "Full-Time",
          startDate: "",
          endDate: "",
          description: "",
          responsibilities: "",
          achievements: "",
        },
      ];
    }
    return list.map((item) => ({
      company: item.company || "",
      position: item.position || "",
      employmentType: item.employmentType || "Full-Time",
      startDate: item.startDate || "",
      endDate: item.endDate || "",
      description: item.description || "",
      responsibilities: item.responsibilities || "",
      achievements: item.achievements || "",
    }));
  };

  const {
    register,
    control,
    getValues,
    setValue,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      workExperience: mapExperience(initialResume.workExperience),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "workExperience",
  });

  useEffect(() => {
    reset({ workExperience: mapExperience(initialResume.workExperience) });
  }, [initialResume._id, reset]);

  const generateDescription = async (index: number) => {
    try {
      setAiIndex(index);
      const exp = getValues(`workExperience.${index}`);
      const res = await generateExperienceApi({
        jobRole:
          exp.position ||
          initialResume.jobTitle ||
          initialResume.title ||
          "Software Engineer",
        experienceLevel: initialResume.experienceLevel || "Mid Level",
        techStack: initialResume.skills?.slice(0, 6) || ["TypeScript", "React"],
      });

      if (res?.data?.workExperienceDescription) {
        setValue(
          `workExperience.${index}.description`,
          res.data.workExperienceDescription
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAiIndex(null);
    }
  };

  const handleSkipForFresher = async () => {
    try {
      onSaveStateChange("saving");
      const res = await updateResumeApi(resumeId, { workExperience: [] });
      if (res?.data) onSaved(res.data);
      onSaveStateChange("saved");
      onNext();
    } catch {
      onSaveStateChange("error");
    }
  };

  const onSubmit = async (values: FormValues) => {
    try {
      onSaveStateChange("saving");
      const cleaned = values.workExperience.filter(
        (w) => w.company.trim() || w.position.trim() || w.description.trim()
      );
      const res = await updateResumeApi(resumeId, {
        workExperience: cleaned,
      });
      if (res?.data) onSaved(res.data);
      onSaveStateChange("saved");
      onNext();
    } catch {
      onSaveStateChange("error");
    }
  };

  const isFresherOrStudent = ["Fresher", "Student", "Internship"].includes(
    initialResume.experienceLevel || ""
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            5. Work Experience
          </h2>
          <p className="font-body text-sm text-on-surface-variant">
            Detail your roles, responsibilities, and measurable achievements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSkipForFresher}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-xs font-medium"
          >
            <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isFresherOrStudent
                ? "Skip (Highlight Projects Instead)"
                : "Skip for Now"}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              append({
                company: "",
                position: "",
                employmentType: "Full-Time",
                startDate: "",
                endDate: "",
                description: "",
                responsibilities: "",
                achievements: "",
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-primary"
          >
            <Plus className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Add Role</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="p-4 rounded bg-surface border border-outline-variant grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-secondary">
                Role #{index + 1}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => generateDescription(index)}
                  disabled={aiIndex === index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {aiIndex === index ? "Generating..." : "AI Bullet Points"}
                  </span>
                </button>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    aria-label="Remove role"
                    className="p-1.5 text-on-surface-variant hover:text-error"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Company
              </span>
              <input
                type="text"
                placeholder="Linearity Cloud"
                {...register(`workExperience.${index}.company`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Position
              </span>
              <input
                type="text"
                placeholder="Frontend Engineer"
                {...register(`workExperience.${index}.position`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Employment Type
              </span>
              <select
                {...register(`workExperience.${index}.employmentType`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:outline-none"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
                <option value="Freelance">Freelance</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-medium text-on-surface">
                  Start Date
                </span>
                <input
                  type="text"
                  placeholder="Jan 2023"
                  {...register(`workExperience.${index}.startDate`)}
                  className="w-full px-3 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-mono text-[13px] focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-medium text-on-surface">
                  End Date
                </span>
                <input
                  type="text"
                  placeholder="Present"
                  {...register(`workExperience.${index}.endDate`)}
                  className="w-full px-3 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-mono text-[13px] focus:border-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Responsibilities &amp; Summary
              </span>
              <textarea
                rows={3}
                placeholder="Architected multi-tenant React & TypeScript workflows..."
                {...register(`workExperience.${index}.description`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:outline-none"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Key Achievements (Optional)
              </span>
              <input
                type="text"
                placeholder="Reduced hydration latency by 42% and mentored 3 junior engineers"
                {...register(`workExperience.${index}.achievements`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:outline-none"
              />
            </label>
          </div>
        ))}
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
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <span>{isSubmitting ? "Saving..." : "Save & Final Review"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
