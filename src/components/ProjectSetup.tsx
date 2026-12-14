"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { ArrowLeft, ArrowRight, Plus, Trash2, Sparkles } from "lucide-react";

interface Props {
  resumeId: string;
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

export default function ProjectsStep({ resumeId, onNext, onBack }: Props) {
  const [aiIndex, setAiIndex] = useState<number | null>(null);

  const {
    register,
    control,
    reset,
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      projects: [
        {
          title: "",
          techStack: "",
          description: "",
          githubUrl: "",
          liveUrl: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "projects",
  });

  useEffect(() => {
    if (!resumeId) return;
    const fetchResume = async () => {
      try {
        const { data } = await axios.get(`/api/resumes/${resumeId}`);
        const resume = data?.data || data?.resume;
        if (resume?.projects?.length) {
          reset({
            projects: resume.projects.map(
              (project: {
                title?: string;
                techStack?: string[] | string;
                description?: string;
                githubUrl?: string;
                liveUrl?: string;
              }) => ({
                title: project.title || "",
                description: project.description || "",
                githubUrl: project.githubUrl || "",
                liveUrl: project.liveUrl || "",
                techStack: Array.isArray(project.techStack)
                  ? project.techStack.join(", ")
                  : project.techStack || "",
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
      const project = watch(`projects.${index}`);
      const stack = project.techStack
        ? project.techStack.split(",").map((t) => t.trim()).filter(Boolean)
        : ["TypeScript", "React", "Next.js"];

      const { data } = await axios.post("/api/ai/generate-project-description", {
        jobTitle: project.title || "Full-Stack Developer",
        experienceLevel: "Mid-Level",
        techStack: stack,
      });

      const desc =
        data?.data?.projectDescription ||
        data?.data?.description ||
        "";
      if (desc) {
        setValue(`projects.${index}.description`, desc);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAiIndex(null);
    }
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const formattedProjects = values.projects.map((project) => ({
        ...project,
        techStack: project.techStack
          .split(",")
          .map((tech) => tech.trim())
          .filter(Boolean),
      }));

      await axios.patch(`/api/resumes/${resumeId}`, {
        projects: formattedProjects,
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
            4. Projects
          </h2>
          <p className="font-body text-sm text-on-surface-variant">
            Highlight personal or open-source builds with stack and links.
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

      <div className="flex flex-col gap-6">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="p-4 rounded bg-surface border border-outline-variant grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-secondary">
                Project #{index + 1}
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
                    {aiIndex === index ? "Generating..." : "Generate Description"}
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

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Project title
              </span>
              <input
                type="text"
                placeholder="VectorDiff — Visual AST Code Reviewer"
                {...register(`projects.${index}.title`)}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-sm font-medium text-on-surface">
                Technology stack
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
                GitHub URL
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
                Live project URL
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
                Project description
              </span>
              <textarea
                rows={3}
                placeholder="Built a browser-based AST diffing engine..."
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
          <span>{isSubmitting ? "Saving..." : "Next: Work Experience"}</span>
          <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
