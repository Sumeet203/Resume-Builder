"use client";

import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { Plus, Trash2, ArrowLeft, ArrowRight, Award, X } from "lucide-react";
import { updateResumeApi } from "@/apis/resume.api";
import { IEducation, IResume } from "@/types/resume.types";

interface Props {
  resumeId: string;
  initialResume: Partial<IResume>;
  onSaved: (updated: Partial<IResume>) => void;
  onSaveStateChange: (state: "idle" | "saving" | "saved" | "error") => void;
  onNext: () => void;
  onBack: () => void;
}

interface EducationForm {
  education: IEducation[];
}

export default function EducationStep({
  resumeId,
  initialResume,
  onSaved,
  onSaveStateChange,
  onNext,
  onBack,
}: Props) {
  const [certifications, setCertifications] = useState<string[]>(
    initialResume.certifications || []
  );
  const [certInput, setCertInput] = useState("");

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<EducationForm>({
    defaultValues: {
      education:
        initialResume.education && initialResume.education.length > 0
          ? initialResume.education
          : [
              {
                institute: "",
                degree: "",
                fieldOfStudy: "",
                startDate: "",
                endDate: "",
                grade: "",
              },
            ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "education",
  });

  useEffect(() => {
    if (initialResume.education && initialResume.education.length > 0) {
      reset({ education: initialResume.education });
    }
  }, [initialResume._id, reset]);

  const addCertification = () => {
    const trimmed = certInput.trim();
    if (!trimmed) return;
    if (!certifications.includes(trimmed)) {
      setCertifications((prev) => [...prev, trimmed]);
    }
    setCertInput("");
  };

  const onSubmit = async (values: EducationForm) => {
    try {
      onSaveStateChange("saving");
      const cleaned = values.education.filter(
        (e) => e.institute.trim() || e.degree.trim()
      );
      const res = await updateResumeApi(resumeId, {
        education: cleaned,
        certifications,
      });
      if (res?.data) onSaved(res.data);
      onSaveStateChange("saved");
      onNext();
    } catch {
      onSaveStateChange("error");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            2. Education &amp; Certifications
          </h2>
          <p className="font-body text-sm text-on-surface-variant">
            Add your academic degrees, field of study, and optional certifications.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            append({
              institute: "",
              degree: "",
              fieldOfStudy: "",
              startDate: "",
              endDate: "",
              grade: "",
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-primary"
        >
          <Plus className="w-4 h-4 text-primary" aria-hidden="true" />
          <span>Add Education</span>
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="p-4 rounded bg-surface border border-outline-variant grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between">
              <span className="font-mono text-xs text-secondary">
                Education #{index + 1}
              </span>
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="inline-flex items-center gap-1 text-xs text-on-surface-variant hover:text-error"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Institution
              </span>
              <input
                type="text"
                placeholder="University of California, Berkeley"
                {...register(`education.${index}.institute`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Degree
              </span>
              <input
                type="text"
                placeholder="B.S. / B.Tech / M.S."
                {...register(`education.${index}.degree`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Field of Study
              </span>
              <input
                type="text"
                placeholder="Computer Science"
                {...register(`education.${index}.fieldOfStudy`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Start Date
              </span>
              <input
                type="text"
                placeholder="Aug 2020"
                {...register(`education.${index}.startDate`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-mono text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                End Date
              </span>
              <input
                type="text"
                placeholder="May 2024"
                {...register(`education.${index}.endDate`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-mono text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Grade / CGPA (Optional)
              </span>
              <input
                type="text"
                placeholder="3.85 / 4.0 or 8.9 CGPA"
                {...register(`education.${index}.grade`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>
        ))}
      </div>

      {/* Certifications Section */}
      <div className="pt-4 border-t border-outline-variant flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-secondary" aria-hidden="true" />
          <span className="font-label text-sm font-medium text-on-surface">
            Certifications (Optional)
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={certInput}
            onChange={(e) => setCertInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCertification();
              }
            }}
            placeholder="e.g. AWS Certified Developer, Google Cloud Professional"
            className="flex-1 px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={addCertification}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-sm font-medium hover:border-primary"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>

        {certifications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {certifications.map((cert) => (
              <span
                key={cert}
                className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-medium"
              >
                <span>{cert}</span>
                <button
                  type="button"
                  onClick={() =>
                    setCertifications((prev) => prev.filter((c) => c !== cert))
                  }
                  aria-label={`Remove ${cert}`}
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
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <span>{isSubmitting ? "Saving..." : "Save & Next: Skills"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
