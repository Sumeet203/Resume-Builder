"use client";

import axios from "axios";
import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { Plus, Trash2, ArrowLeft, ArrowRight } from "lucide-react";

interface Props {
  resumeId: string;
  onNext: () => void;
  onBack: () => void;
}

interface EducationForm {
  education: {
    institute: string;
    degree: string;
    startDate: string;
    endDate: string;
  }[];
}

export default function EducationStep({ resumeId, onNext, onBack }: Props) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<EducationForm>({
    defaultValues: {
      education: [
        {
          institute: "",
          degree: "",
          startDate: "",
          endDate: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "education",
  });

  useEffect(() => {
    if (!resumeId) return;
    const fetchResume = async () => {
      try {
        const { data } = await axios.get(`/api/resumes/${resumeId}`);
        const resume = data?.data || data?.resume;
        if (resume?.education && resume.education.length > 0) {
          reset({ education: resume.education });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchResume();
  }, [resumeId, reset]);

  const onSubmit = async (values: EducationForm) => {
    try {
      await axios.patch(`/api/resumes/${resumeId}`, {
        education: values.education,
      });
      onNext();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            2. Education
          </h2>
          <p className="font-body text-sm text-on-surface-variant">
            Academic degrees, institutions, and graduation dates.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            append({ institute: "", degree: "", startDate: "", endDate: "" })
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
            className="p-4 rounded bg-surface border border-outline-variant grid grid-cols-1 md:grid-cols-2 gap-4 relative"
          >
            <div className="md:col-span-2 flex items-center justify-between">
              <span className="font-mono text-xs text-secondary">
                Entry #{index + 1}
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

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Degree
              </span>
              <input
                type="text"
                placeholder="B.S. in Computer Science"
                {...register(`education.${index}.degree`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Start date
              </span>
              <input
                type="text"
                placeholder="Aug 2016"
                {...register(`education.${index}.startDate`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-mono text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                End date
              </span>
              <input
                type="text"
                placeholder="May 2020"
                {...register(`education.${index}.endDate`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-mono text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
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
          <span>{isSubmitting ? "Saving..." : "Next: Skills"}</span>
          <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
