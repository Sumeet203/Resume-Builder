"use client";

import { useEffect } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { ArrowRight } from "lucide-react";

interface Props {
  resumeId: string | null;
  onNext: () => void;
}

interface PersonalInfoForm {
  fullname: string;
  email: string;
  mobile: string;
  location: string;
  linkedIn: string;
  github: string;
  portfolio: string;
}

export default function PersonalInfoStep({ resumeId, onNext }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<PersonalInfoForm>();

  useEffect(() => {
    if (!resumeId) return;
    const fetchResume = async () => {
      try {
        const { data } = await axios.get(`/api/resumes/${resumeId}`);
        const resume = data?.data || data?.resume;
        if (resume?.personalInfo) {
          reset({
            fullname: resume.personalInfo.fullname || resume.personalInfo.fullName || "",
            email: resume.personalInfo.email || "",
            mobile: resume.personalInfo.mobile || resume.personalInfo.phone || "",
            location: resume.personalInfo.location || "",
            linkedIn: resume.personalInfo.linkedIn || resume.personalInfo.linkedin || "",
            github: resume.personalInfo.github || "",
            portfolio: resume.personalInfo.portfolio || "",
          });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchResume();
  }, [resumeId, reset]);

  const onSubmit = async (values: PersonalInfoForm) => {
    try {
      await axios.patch(`/api/resumes/${resumeId}`, {
        personalInfo: values,
      });
      onNext();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-2xl font-semibold text-on-surface">
          1. Personal Information
        </h2>
        <p className="font-body text-sm text-on-surface-variant">
          Contact details and developer links displayed at the top of your resume.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Full name
          </span>
          <input
            type="text"
            placeholder="Maya Lin"
            {...register("fullname")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Email
          </span>
          <input
            type="email"
            placeholder="maya.lin@studio.dev"
            {...register("email")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Mobile number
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
            GitHub
          </span>
          <input
            type="url"
            placeholder="https://github.com/username"
            {...register("github")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            LinkedIn
          </span>
          <input
            type="url"
            placeholder="https://linkedin.com/in/username"
            {...register("linkedIn")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="md:col-span-2 flex flex-col gap-1.5">
          <span className="font-label text-sm font-medium text-on-surface">
            Portfolio
          </span>
          <input
            type="url"
            placeholder="https://portfolio.dev"
            {...register("portfolio")}
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>
      </div>

      <footer className="pt-4 border-t border-outline-variant flex items-center justify-end gap-4">
        <button
          disabled={isSubmitting}
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <span>{isSubmitting ? "Saving..." : "Next: Education"}</span>
          <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
