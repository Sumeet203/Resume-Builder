"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ArrowRight, Sparkles } from "lucide-react";
import { generateSummaryApi } from "@/apis/ai.api";
import { updateResumeApi } from "@/apis/resume.api";
import { IPersonalInfo, IResume } from "@/types/resume.types";

interface Props {
  resumeId: string;
  initialResume: Partial<IResume>;
  onSaved: (updated: Partial<IResume>) => void;
  onSaveStateChange: (state: "idle" | "saving" | "saved" | "error") => void;
  onNext: () => void;
}

interface PersonalInfoForm extends IPersonalInfo {
  summary: string;
}

export default function PersonalInfoStep({
  resumeId,
  initialResume,
  onSaved,
  onSaveStateChange,
  onNext,
}: Props) {
  const [aiLoading, setAiLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoForm>({
    defaultValues: {
      fullname: initialResume.personalInfo?.fullname || "",
      email: initialResume.personalInfo?.email || "",
      mobile: initialResume.personalInfo?.mobile || "",
      location: initialResume.personalInfo?.location || "",
      linkedIn: initialResume.personalInfo?.linkedIn || "",
      github: initialResume.personalInfo?.github || "",
      portfolio: initialResume.personalInfo?.portfolio || "",
      summary: initialResume.summary || "",
    },
  });

  useEffect(() => {
    reset({
      fullname: initialResume.personalInfo?.fullname || "",
      email: initialResume.personalInfo?.email || "",
      mobile: initialResume.personalInfo?.mobile || "",
      location: initialResume.personalInfo?.location || "",
      linkedIn: initialResume.personalInfo?.linkedIn || "",
      github: initialResume.personalInfo?.github || "",
      portfolio: initialResume.personalInfo?.portfolio || "",
      summary: initialResume.summary || "",
    });
  }, [initialResume._id, reset]);

  // Debounced autosave
  useEffect(() => {
    const sub = watch((values) => {
      const timer = setTimeout(async () => {
        try {
          onSaveStateChange("saving");
          const { summary, ...personalInfo } = values;
          const res = await updateResumeApi(resumeId, {
            personalInfo,
            summary: summary || "",
          });
          if (res?.data) onSaved(res.data);
          onSaveStateChange("saved");
        } catch {
          onSaveStateChange("error");
        }
      }, 900);
      return () => clearTimeout(timer);
    });
    return () => sub.unsubscribe();
  }, [watch, resumeId, onSaved, onSaveStateChange]);

  const handleGenerateSummary = async () => {
    try {
      setAiLoading(true);
      const res = await generateSummaryApi({
        jobTitle:
          initialResume.jobTitle || initialResume.title || "Software Engineer",
        experienceLevel: initialResume.experienceLevel || "Mid Level",
        skills: initialResume.skills || [],
      });
      if (res?.data?.summary) {
        setValue("summary", res.data.summary, { shouldDirty: true });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  const onSubmit = async (values: PersonalInfoForm) => {
    try {
      onSaveStateChange("saving");
      const { summary, ...personalInfo } = values;
      const res = await updateResumeApi(resumeId, {
        personalInfo,
        summary,
      });
      if (res?.data) onSaved(res.data);
      onSaveStateChange("saved");
      onNext();
    } catch {
      onSaveStateChange("error");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-2xl font-semibold text-on-surface">
          1. Personal Information
        </h2>
        <p className="font-body text-sm text-on-surface-variant">
          Contact details, developer links, and an optional profile summary.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Full Name *
          </span>
          <input
            type="text"
            placeholder="Alex Rivera"
            {...register("fullname", { required: "Full name is required" })}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
          {errors.fullname && (
            <span className="text-xs text-error">
              {errors.fullname.message}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Professional Email *
          </span>
          <input
            type="email"
            placeholder="alex@example.com"
            {...register("email", { required: "Email is required" })}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
          {errors.email && (
            <span className="text-xs text-error">{errors.email.message}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Phone Number
          </span>
          <input
            type="tel"
            placeholder="+1 (415) 555-0192"
            {...register("mobile")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Location
          </span>
          <input
            type="text"
            placeholder="San Francisco, CA"
            {...register("location")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            LinkedIn URL
          </span>
          <input
            type="url"
            placeholder="https://linkedin.com/in/username"
            {...register("linkedIn")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            GitHub URL
          </span>
          <input
            type="url"
            placeholder="https://github.com/username"
            {...register("github")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="md:col-span-2 flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Portfolio URL
          </span>
          <input
            type="url"
            placeholder="https://portfolio.dev"
            {...register("portfolio")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <div className="md:col-span-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-sm font-medium text-on-surface">
              Profile Summary (Optional)
            </span>
            <button
              type="button"
              onClick={handleGenerateSummary}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{aiLoading ? "Generating..." : "Generate with AI"}</span>
            </button>
          </div>
          <textarea
            rows={3}
            placeholder="Concise 2–3 sentence overview of your engineering strengths and target impact..."
            {...register("summary")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
      </div>

      <footer className="pt-4 border-t border-outline-variant flex items-center justify-end gap-4">
        <button
          disabled={isSubmitting}
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <span>{isSubmitting ? "Saving..." : "Save & Next: Education"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
