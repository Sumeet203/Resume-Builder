"use client";

import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { ArrowLeft, ArrowRight, Plus, Trash2, Sparkles } from "lucide-react";
import { generateProjectDescriptionApi, improveContentApi } from "@/apis/ai.api";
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

interface Project {
  title: string;
  techStack: string;
  description: string;
  githubUrl: string;
  liveUrl: string;
}

interface FormValues {
  projects: Project[];
}

export default function ProjectsStep({
  resumeId,
  initialResume,
  onSaved,
  onSaveStateChange,
  onNext,
  onBack,
}: Props) {
  const [aiIndex, setAiIndex] = useState<number | null>(null);

  const mapProjects = (list?: IResume["projects"]): Project[] => {
    if (!list?.length) {
      return [
        {
          title: "",
          techStack: "",
          description: "",
          githubUrl: "",
          liveUrl: "",
        },
      ];
    }
    return list.map((p) => ({
      title: p.title || "",
      description: p.description || "",
      githubUrl: p.githubUrl || "",
      liveUrl: p.liveUrl || "",
      techStack: Array.isArray(p.techStack) ? p.techStack.join(", ") : "",
    }));
  };

  const {
    register,
    control,
    reset,
    getValues,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      projects: mapProjects(initialResume.projects),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "projects",
  });

  useEffect(() => {
    reset({ projects: mapProjects(initialResume.projects) });
  }, [initialResume._id, reset]);

  const generateOrImproveDescription = async (index: number) => {
    try {
      setAiIndex(index);
      const project = getValues(`projects.${index}`);
      if (project.description && project.description.trim().length > 15) {
        const res = await improveContentApi({ content: project.description });
        if (res?.data?.improvedContent) {
          setValue(`projects.${index}.description`, res.data.improvedContent);
        }
      } else {
        const stack = project.techStack
          ? project.techStack
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : initialResume.skills?.slice(0, 4) || ["TypeScript", "React"];

        const res = await generateProjectDescriptionApi({
          jobTitle:
            initialResume.jobTitle ||
            initialResume.title ||
            "Software Developer",
          projectTitle: project.title || undefined,
          experienceLevel: initialResume.experienceLevel || "Mid Level",
          techStack: stack,
        });

        if (res?.data?.projectDescription) {
          setValue(
            `projects.${index}.description`,
            res.data.projectDescription
          );
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAiIndex(null);
    }
  };

  const onSubmit = async (values: FormValues) => {
    try {
      onSaveStateChange("saving");
      const formattedProjects = values.projects
        .filter((p) => p.title.trim() || p.description.trim())
        .map((project) => ({
          ...project,
          techStack: project.techStack
            .split(",")
            .map((tech) => tech.trim())
            .filter(Boolean),
        }));

      const res = await updateResumeApi(resumeId, {
        projects: formattedProjects,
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            4. Projects
          </h2>
          <p className="font-body text-sm text-on-surface-variant">
            Showcase personal, academic, or open-source builds with links.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            append({
              title: "",
              techStack: "",
              description: "",
              githubUrl: "",
              liveUrl: "",
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface font-label text-xs font-medium hover:border-primary"
        >
          <Plus className="w-4 h-4 text-primary" aria-hidden="true" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="flex flex-col gap-5">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="p-4 rounded bg-surface border border-outline-variant grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-secondary">
                Project #{index + 1}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => generateOrImproveDescription(index)}
                  disabled={aiIndex === index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container border border-primary/40 text-on-primary-container font-label text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {aiIndex === index ? "Working..." : "AI Generate / Improve"}
                  </span>
                </button>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    aria-label="Remove project"
                    className="p-1.5 text-on-surface-variant hover:text-error"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Project Name
              </span>
              <input
                type="text"
                placeholder="ResuMind AI — Intelligent Resume Platform"
                {...register(`projects.${index}.title`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Technologies Used (comma-separated)
              </span>
              <input
                type="text"
                placeholder="TypeScript, React 19, Next.js, MongoDB"
                {...register(`projects.${index}.techStack`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                GitHub Link
              </span>
              <input
                type="url"
                placeholder="https://github.com/username/project"
                {...register(`projects.${index}.githubUrl`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Live Project Link
              </span>
              <input
                type="url"
                placeholder="https://project.dev"
                {...register(`projects.${index}.liveUrl`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Description
              </span>
              <textarea
                rows={3}
                placeholder="Describe what you built, your architecture decisions, and measurable results..."
                {...register(`projects.${index}.description`)}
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
          <span>
            {isSubmitting ? "Saving..." : "Save & Next: Work Experience"}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
