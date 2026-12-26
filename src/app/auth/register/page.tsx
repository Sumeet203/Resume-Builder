"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  Sparkles,
  LogIn,
  UserPlus,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { registerApi } from "@/apis/auth.api";
import Auth3DStage from "@/components/Auth3DStage";

type RegisterFormData = {
  name: string;
  email: string;
  password: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>();

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setServerError(null);
      await registerApi(data);
      router.push("/auth/login");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      setServerError(err?.response?.data?.message || "Registration failed.");
    }
  };

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-surface text-on-surface">
      {/* Full-bleed 3D Resume & AI Background */}
      <Auth3DStage />

      <div className="relative z-10 min-h-dvh flex flex-col justify-start gap-6 px-4 py-3 sm:justify-between sm:px-6 sm:py-4 lg:px-8 lg:py-5">
        {/* Minimal Brand Header */}
        <header className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
          >
            <span className="w-8 h-8 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-on-primary-container">
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-headline text-xl font-semibold text-on-surface">
              ResuMind AI
            </span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant">
            <span className="w-2 h-2 rounded-full bg-secondary" aria-hidden="true" />
            <span className="font-mono text-[13px] font-medium text-secondary">
              AI Resume Studio
            </span>
          </div>
        </header>

        {/* Centered Glassmorphic Auth Form */}
        <main className="flex-1 flex flex-col items-center justify-center py-2">
          <div className="w-full max-w-md rounded-lg bg-surface-container/85 backdrop-blur-xl border border-outline-variant p-4 sm:p-6 flex flex-col gap-4 shadow-2xl">
            {/* Mode Switcher Tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 p-1 rounded bg-surface border border-outline-variant"
            >
              <Link
                href="/auth/login"
                role="tab"
                aria-selected="false"
                className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-sm bg-transparent text-on-surface-variant hover:text-on-surface font-label text-sm font-medium transition-colors duration-150"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Log In</span>
              </Link>
              <Link
                href="/auth/register"
                role="tab"
                aria-selected="true"
                className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-sm bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Create Account</span>
              </Link>
            </div>

            <section className="flex flex-col gap-4">
              <div className="flex flex-col gap-0.5">
                <h1 className="font-headline text-2xl sm:text-[28px] sm:leading-[34px] font-semibold text-on-surface">
                  Create your account
                </h1>
                <p className="font-body text-sm text-on-surface-variant">
                  Start building ATS-ready resumes with Gemini AI.
                </p>
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="p-2.5 rounded bg-error/10 border border-error/40 text-error font-label text-xs font-medium"
                >
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-sm font-medium text-on-surface">
                    Full name
                  </span>
                  <div className="relative flex items-center">
                    <User
                      className="w-[18px] h-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      placeholder="Maya Lin"
                      autoComplete="name"
                      {...register("name", { required: "Full name is required" })}
                      className="w-full pl-10 pr-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
                    />
                  </div>
                  {errors.name && (
                    <span className="font-label text-xs text-error">
                      {errors.name.message}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-sm font-medium text-on-surface">
                    Email
                  </span>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-[18px] h-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      placeholder="maya.lin@studio.dev"
                      autoComplete="email"
                      {...register("email", { required: "Email is required" })}
                      className="w-full pl-10 pr-3.5 py-2 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
                    />
                  </div>
                  {errors.email && (
                    <span className="font-label text-xs text-error">
                      {errors.email.message}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-sm font-medium text-on-surface">
                    Password
                  </span>
                  <div className="relative flex items-center">
                    <Lock
                      className="w-[18px] h-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimum 6 characters"
                      autoComplete="new-password"
                      {...register("password", {
                        required: "Password is required",
                        minLength: {
                          value: 6,
                          message: "Minimum 6 characters required",
                        },
                      })}
                      className="w-full pl-10 pr-10 py-2 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 text-on-surface-variant hover:text-on-surface"
                    >
                      {showPassword ? (
                        <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                      ) : (
                        <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {errors.password ? (
                    <span className="font-label text-xs text-error">
                      {errors.password.message}
                    </span>
                  ) : (
                    <span className="font-label text-xs text-on-surface-variant">
                      Use at least 6 characters with a number or symbol
                    </span>
                  )}
                </label>

                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="w-full mt-0.5 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  <span>{isSubmitting ? "Creating Account..." : "Create Account"}</span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </form>

              <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                <span className="font-body text-sm text-on-surface-variant">
                  Already have an account?
                </span>
                <Link
                  href="/auth/login"
                  className="text-secondary font-label text-sm font-medium hover:underline"
                >
                  Log in
                </Link>
              </div>
            </section>
          </div>
        </main>

        <footer className="w-full max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center shrink-0">
          <span className="font-label text-xs font-medium text-on-surface-variant">
            Powered by Google Gemini AI · ATS-Ready Resume Builder
          </span>
          {/* <span className="font-mono text-xs font-medium text-on-surface-variant">
            JWT · HTTP-Only Cookies
          </span> */}
        </footer>
      </div>
    </div>
  );
}
