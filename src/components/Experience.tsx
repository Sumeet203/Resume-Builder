"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Plus, Trash2, Sparkles } from "lucide-react";

interface Props {
  resumeId: string;
  onNext: () => void;
  onBack: () => void;
}

interface ExperienceItem {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface FormValues {
  workExperience: ExperienceItem[];
}

export default function ExperienceStep({ resumeId, onNext, onBack }: Props) {
  const router = useRouter();
  const [aiIndex, setAiIndex] = useState<number | null>(null);

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      workExperience: [
        {
          company: "",
          position: "",
          startDate: "",
          endDate: "",
          description: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "workExperience",
  });

  useEffect(() => {
    if (!resumeId) return;
    const fetchResume = async () => {
      try {
        const { data } = await axios.get(`/api/resumes/${resumeId}`);
        const resume = data?.data || data?.resume;
        const list = resume?.workExperience || resume?.experience;
        if (list?.length) {
          reset({
            workExperience: list.map(
              (item: {
                company?: string;
                position?: string;
                role?: string;
                startDate?: string;
                endDate?: string;
                description?: string;
              }) => ({
                company: item.company || "",
                position: item.position || item.role || "",
                startDate: item.startDate || "",
                endDate: item.endDate || "",
                description: item.description || "",
              })
            ),
          });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchResume();
  }, [resumeId, reset]);

  const generateDescription = async (index: number) => {
    try {
      setAiIndex(index);
      const exp = watch(`workExperience.${index}`);
      const { data } = await axios.post(
        "/api/ai/generate-experience-description",
        {
          jobRole: exp.position || "Software Engineer",
          experienceLevel: "Mid-Level",
          techStack: ["TypeScript", "React", "Next.js"],
          yearsOfExperience: 3,
        }
      );

      const desc =
        data?.data?.experienceDescription ||
        data?.data?.description ||
        data?.description ||
        "";
      if (desc) {
        setValue(`workExperience.${index}.description`, desc);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAiIndex(null);
    }
  };

  const onSubmit = async (values: FormValues) => {
    try {
      await axios.patch(`/api/resumes/${resumeId}`, {
        workExperience: values.workExperience,
      });
      onNext();
      router.push(`/resume/${resumeId}/preview`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            5. Work Experience
          </h2>
          <p className="font-body text-sm text-on-surface-variant">
            Detail your roles, timelines, and measurable engineering outcomes.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            append({
              company: "",
              position: "",
              startDate: "",
              endDate: "",
              description: "",
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-primary"
        >
          <Plus className="w-4 h-4 text-primary" aria-hidden="true" />
          <span>Add Experience</span>
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="p-4 rounded bg-surface border border-outline-variant grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-secondary">
                Role #{index + 1}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => generateDescription(index)}
                  disabled={aiIndex === index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors duration-150 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {aiIndex === index ? "Generating..." : "Generate Experience"}
                  </span>
                </button>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="inline-flex items-center gap-1 text-xs text-on-surface-variant hover:text-error"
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
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Position
              </span>
              <input
                type="text"
                placeholder="Senior Frontend Engineer"
                {...register(`workExperience.${index}.position`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Start date
              </span>
              <input
                type="text"
                placeholder="Jan 2023"
                {...register(`workExperience.${index}.startDate`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-mono text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                End date
              </span>
              <input
                type="text"
                placeholder="Present"
                {...register(`workExperience.${index}.endDate`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-mono text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Description
              </span>
              <textarea
                rows={4}
                placeholder="Architected the multi-tenant workflow canvas in Next.js and TypeScript..."
                {...register(`workExperience.${index}.description`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>
        ))}
      </div>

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
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <span>{isSubmitting ? "Saving..." : "Finish & Preview"}</span>
          <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
