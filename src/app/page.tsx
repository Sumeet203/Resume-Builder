import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  BarChart3,
  FileEdit,
  Code2,
  Rocket,
  FileText,
} from "lucide-react";
import Hero3DStage from "@/components/Hero3DStage";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Sticky Glassmorphic Top Navbar */}
      <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="#top"
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
          >
            <span className="w-8 h-8 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-on-primary-container">
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-headline text-xl font-semibold text-on-surface">
              ResuMind AI
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <a
              href="#features"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
            >
              How It Works
            </a>
            <a
              href="#ats-preview"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
            >
              ATS Engine
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/auth/login"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded bg-transparent text-on-surface-variant font-label text-sm font-medium transition-colors duration-150 hover:text-on-surface hover:bg-surface-container"
            >
              Log In
            </Link>
            <Link
              href="/resume"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              Build My Resume
            </Link>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section with Interactive 3D Stage */}
        <section className="relative overflow-hidden border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Copy & CTAs */}
            <div className="lg:col-span-6 flex flex-col gap-6 z-10">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container border border-outline-variant">
                <span className="w-2 h-2 rounded-full bg-secondary" aria-hidden="true" />
                <span className="font-mono text-[13px] font-medium text-secondary">
                  Powered by Google Gemini AI
                </span>
              </div>

              <h1 className="font-display text-[32px] leading-[38px] lg:text-[56px] lg:leading-[64px] tracking-[-0.6px] lg:tracking-[-1.1px] font-bold text-on-surface text-balance">
                Build a Resume That Gets You Noticed.
              </h1>

              <p className="font-body text-base leading-[26px] text-on-surface-variant max-w-prose text-pretty">
                Create professional, ATS-friendly resumes with the power of AI. Write better, present smarter, and move closer to your next opportunity.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/resume"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  <span>Build My Resume</span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-sm font-medium transition-colors duration-150 hover:bg-surface-container-high hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  Explore Features
                </a>
              </div>

              <div className="pt-4 border-t border-outline-variant grid grid-cols-3 gap-4 max-w-md">
                <div className="flex flex-col">
                  <span className="font-mono text-xl font-semibold text-on-surface tabular-nums">
                    94%
                  </span>
                  <span className="font-label text-xs font-medium text-on-surface-variant">
                    Avg. ATS Parse Rate
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-xl font-semibold text-secondary tabular-nums">
                    5 Steps
                  </span>
                  <span className="font-label text-xs font-medium text-on-surface-variant">
                    Guided Builder
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-xl font-semibold text-primary tabular-nums">
                    A4 PDF
                  </span>
                  <span className="font-label text-xs font-medium text-on-surface-variant">
                    Print-Ready Output
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive 3D Hero Stage */}
            <div className="lg:col-span-6">
              <Hero3DStage />
            </div>
          </div>
        </section>

        {/* Features Section (6 Distinct Cards) */}
        <section id="features" className="py-8 lg:py-16 border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-2xl">
              <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] tracking-[-0.4px] lg:tracking-[-0.7px] font-semibold text-on-surface text-balance">
                Everything you need to ship a high-signal resume
              </h2>
              <p className="font-body text-base leading-[26px] text-on-surface-variant text-pretty">
                Purpose-built AI workflows that refine your real experience without inventing credentials.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4 transition-colors duration-150 hover:border-primary/60">
                <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    AI Resume Generation
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Draft crisp professional summaries tailored to your target engineering or product role in seconds.
                  </p>
                </div>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4 transition-colors duration-150 hover:border-secondary/60">
                <div className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    ATS Score Analysis
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Benchmark keyword alignment, section completeness, and formatting clarity before you apply.
                  </p>
                </div>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4 transition-colors duration-150 hover:border-primary/60">
                <div className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant text-primary flex items-center justify-center">
                  <FileEdit className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    Smart Content Improvement
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Strengthen weak bullet points into action-oriented impact statements and review every diff first.
                  </p>
                </div>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4 transition-colors duration-150 hover:border-secondary/60">
                <div className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant text-secondary flex items-center justify-center">
                  <Code2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    Technical Skills Suggestions
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Surface relevant frameworks, languages, and tooling based on your projects and add them as tags.
                  </p>
                </div>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4 transition-colors duration-150 hover:border-primary/60">
                <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <Rocket className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    Project Description Generator
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Turn your tech stack and repository links into concise, recruiter-ready architecture summaries.
                  </p>
                </div>
              </article>

              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4 transition-colors duration-150 hover:border-secondary/60">
                <div className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    Professional Resume Preview
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Inspect a crisp, print-friendly A4 document layout with clean typography and zero formatting drift.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works (3-Step Process) */}
        <section id="how-it-works" className="py-8 lg:py-16 border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-xl">
              <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] tracking-[-0.4px] lg:tracking-[-0.7px] font-semibold text-on-surface text-balance">
                From raw notes to interview-ready in three steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <span className="font-mono text-[13px] font-medium text-on-primary-container tabular-nums">
                  Step 1
                </span>
                <h3 className="font-title text-xl font-semibold text-on-surface">
                  Enter Your Information.
                </h3>
                <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                  Walk through our 5-step editor covering personal details, education, skills, projects, and work history.
                </p>
              </div>

              <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <span className="font-mono text-[13px] font-medium text-secondary tabular-nums">
                  Step 2
                </span>
                <h3 className="font-title text-xl font-semibold text-on-surface">
                  Let AI Improve Your Content.
                </h3>
                <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                  Generate summaries, sharpen bullet points, and run an instant ATS compatibility check with Gemini AI.
                </p>
              </div>

              <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
                <span className="font-mono text-[13px] font-medium text-success tabular-nums">
                  Step 3
                </span>
                <h3 className="font-title text-xl font-semibold text-on-surface">
                  Preview and Complete Your Resume.
                </h3>
                <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                  Review your structured white A4 resume preview and keep multiple tailored versions ready in your dashboard.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section id="ats-preview" className="py-8 lg:py-16">
          <div className="max-w-5xl mx-auto px-4 lg:px-6">
            <div className="p-8 lg:p-12 rounded-lg bg-surface-container border border-outline-variant flex flex-col items-center text-center gap-6">
              <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] tracking-[-0.4px] lg:tracking-[-0.7px] font-semibold text-on-surface max-w-2xl text-balance">
                Your Next Opportunity Starts With a Better Resume.
              </h2>
              <p className="font-body text-base leading-[26px] text-on-surface-variant max-w-xl text-pretty">
                Manage multiple role-specific resumes, refine every section with Gemini AI, and verify ATS readiness in minutes.
              </p>
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <span>Create Your Resume</span>
                <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant py-6">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-label text-xs font-medium text-on-surface-variant">
            ResuMind AI — Intelligent Resume Workspace
          </span>
          <span className="font-mono text-[13px] font-medium text-on-surface-variant">
            Next.js 16 · Gemini AI · MongoDB
          </span>
        </div>
      </footer>
    </div>
  );
}
