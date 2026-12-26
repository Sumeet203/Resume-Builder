import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  BarChart3,
  FileEdit,
  Code2,
  Rocket,
  FileText,
  FilePenLine,
  CheckCircle2,
} from "lucide-react";
import Hero3DStage from "@/components/Hero3DStage";
import LandingCtaSection from "@/components/LandingCtaSection";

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

        {/* Features Section (Bento Grid with Unique Visual Identities) */}
        <section id="features" className="py-8 lg:py-16 border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2 max-w-2xl">
                <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] tracking-[-0.4px] lg:tracking-[-0.7px] font-semibold text-on-surface text-balance">
                  Everything you need to ship a high-signal resume
                </h2>
                <p className="font-body text-base leading-[26px] text-on-surface-variant text-pretty">
                  Purpose-built AI workflows that refine your real experience without inventing credentials.
                </p>
              </div>
              <span className="self-start md:self-auto px-3 py-1 rounded-full bg-surface-container border border-outline-variant font-mono text-[13px] font-medium text-secondary">
                6 Integrated AI Tools
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {/* Feature 1 (Wide Bento): AI Resume Generation */}
              <article className="h-full md:col-span-2 lg:col-span-2 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/60">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1.5 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                      <h3 className="font-title text-xl font-semibold text-on-surface">
                        AI Resume Generation
                      </h3>
                    </div>
                    <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                      Draft crisp professional summaries tailored to your target engineering or product role in seconds, grounded in your real history.
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-mono text-[13px] font-medium shrink-0">
                    Gemini AI
                  </span>
                </div>

                <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[13px] font-medium text-primary">
                      Generated Summary
                    </span>
                    <span className="font-label text-xs font-medium text-success">
                      Review &amp; Apply
                    </span>
                  </div>
                  <p className="font-body text-sm leading-[22px] text-on-surface/90">
                    &ldquo;Staff Frontend Engineer with 6+ years architecting React 19 and TypeScript platforms, cutting hydration latency by 42%.&rdquo;
                  </p>
                </div>
              </article>

              {/* Feature 2: ATS Score Analysis */}
              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-secondary/60">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                      <BarChart3 className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <h3 className="font-title text-xl font-semibold text-on-surface">
                      ATS Score Analysis
                    </h3>
                  </div>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Benchmark keyword alignment and formatting clarity before you apply.
                  </p>
                </div>

                <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col gap-2">
                  <div className="flex items-baseline justify-between">
                    <span className="font-headline text-2xl font-semibold text-secondary tabular-nums">
                      92/100
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-success/20 text-success font-label text-xs font-medium">
                      Strong Match
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                    <div className="h-full w-11/12 rounded-full bg-secondary" />
                  </div>
                </div>
              </article>

              {/* Feature 3: Smart Content Improvement */}
              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/60">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded bg-surface-container-high border border-outline-variant text-primary flex items-center justify-center shrink-0">
                      <FileEdit className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <h3 className="font-title text-xl font-semibold text-on-surface">
                      Smart Content Improvement
                    </h3>
                  </div>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Strengthen weak bullets into measurable impact and review every diff first.
                  </p>
                </div>

                <div className="p-2.5 rounded bg-surface border border-outline-variant flex flex-col gap-1">
                  <span className="font-label text-xs font-medium text-on-surface-variant line-through">
                    Worked on page speed
                  </span>
                  <span className="font-label text-xs font-medium text-secondary">
                    Cut hydration latency by 42%
                  </span>
                </div>
              </article>

              {/* Feature 4: Technical Skills Suggestions */}
              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-secondary/60">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded bg-surface-container-high border border-outline-variant text-secondary flex items-center justify-center shrink-0">
                      <Code2 className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <h3 className="font-title text-xl font-semibold text-on-surface">
                      Technical Skills Suggestions
                    </h3>
                  </div>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Surface relevant frameworks from your projects and add them as tags.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-medium">
                    TypeScript
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-medium">
                    Next.js 16
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-surface border border-outline-variant text-secondary font-label text-xs font-medium">
                    + Three.js
                  </span>
                </div>
              </article>

              {/* Feature 5: Project Description Generator */}
              <article className="h-full p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/60">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                      <Rocket className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <h3 className="font-title text-xl font-semibold text-on-surface">
                      Project Description Generator
                    </h3>
                  </div>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Turn your tech stack and repo links into recruiter-ready architecture summaries.
                  </p>
                </div>

                <div className="p-2.5 rounded bg-surface border border-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-medium text-on-surface">
                    vectordiff.dev
                  </span>
                  <span className="font-label text-xs font-medium text-primary">
                    WASM · WebGL
                  </span>
                </div>
              </article>

              {/* Feature 6 (Full-width Bento): Professional Resume Preview */}
              <article className="h-full md:col-span-2 lg:col-span-3 p-6 rounded-md bg-surface-container border border-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-6 items-center transition-all duration-150 hover:-translate-y-0.5 hover:border-secondary/60">
                <div className="lg:col-span-7 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                      <FileText className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <h3 className="font-title text-xl font-semibold text-on-surface">
                      Professional Resume Preview
                    </h3>
                  </div>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant max-w-xl">
                    Inspect a crisp, print-friendly white A4 document layout with clean typography hierarchy, section dividers, and zero formatting drift before exporting.
                  </p>
                </div>

                <div className="lg:col-span-5 p-4 rounded-sm bg-paper text-on-paper flex flex-col gap-2 shadow-lg">
                  <div className="pb-1.5 border-b border-on-paper/20 flex items-baseline justify-between gap-2">
                    <span className="font-title text-base font-semibold text-on-paper">
                      Maya Lin
                    </span>
                    <span className="font-mono text-xs text-on-paper/70">
                      Staff Frontend Engineer
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-sm bg-on-paper/15" />
                  <div className="h-2 w-5/6 rounded-sm bg-on-paper/15" />
                  <div className="h-2 w-3/4 rounded-sm bg-on-paper/10" />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works (Connected 3-Step Pipeline) */}
        <section id="how-it-works" className="py-8 lg:py-16 border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-xl">
              <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] tracking-[-0.4px] lg:tracking-[-0.7px] font-semibold text-on-surface text-balance">
                From raw notes to interview-ready in three steps
              </h2>
              <p className="font-body text-base leading-[26px] text-on-surface-variant text-pretty">
                A guided workflow from structured input to ATS-verified A4 output.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {/* Step 1 */}
              <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                      <FilePenLine className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[13px] font-medium text-on-primary-container tabular-nums">
                      Step 1
                    </span>
                  </div>
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    Enter Your Information.
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Walk through our 5-step editor covering personal details, education, skills, projects, and work history.
                  </p>
                </div>
                <div className="p-2 rounded bg-surface border border-outline-variant flex items-center justify-between gap-1">
                  <span className="px-2 py-0.5 rounded-sm bg-primary text-on-primary font-mono text-xs">
                    1. Info
                  </span>
                  <span className="font-mono text-xs text-on-surface-variant">
                    2. Edu
                  </span>
                  <span className="font-mono text-xs text-on-surface-variant">
                    3. Skills
                  </span>
                  <span className="font-mono text-xs text-on-surface-variant">
                    4-5
                  </span>
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                      <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[13px] font-medium text-secondary tabular-nums">
                      Step 2
                    </span>
                  </div>
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    Let AI Improve Your Content.
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Generate summaries, sharpen bullet points, and run an instant ATS compatibility check with Gemini AI.
                  </p>
                </div>
                <div className="p-2 rounded bg-surface border border-outline-variant flex items-center justify-between gap-2">
                  <span className="font-label text-xs font-medium text-secondary">
                    AI Summary Ready
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-medium">
                    Apply
                  </span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-full bg-success/20 text-success flex items-center justify-center">
                      <CheckCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[13px] font-medium text-success tabular-nums">
                      Step 3
                    </span>
                  </div>
                  <h3 className="font-title text-xl font-semibold text-on-surface">
                    Preview and Complete Your Resume.
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                    Review your structured white A4 resume preview and keep multiple tailored versions ready in your dashboard.
                  </p>
                </div>
                <div className="p-2 rounded bg-surface border border-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-on-surface tabular-nums">
                    A4 · ATS 92/100
                  </span>
                  <span className="font-label text-xs font-medium text-success">
                    Print-Ready
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final Animated CTA Section */}
        <LandingCtaSection />
      </main>

      {/* Structured SaaS Footer */}
      <footer className="bg-surface py-8">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Brand & Status Column */}
            <div className="md:col-span-5 flex flex-col gap-4">
              <Link
                href="#top"
                className="flex items-center gap-2 self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
              >
                <span className="w-8 h-8 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-on-primary-container">
                  <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span className="font-headline text-xl font-semibold text-on-surface">
                  ResuMind AI
                </span>
              </Link>
              <p className="font-body text-sm leading-[22px] text-on-surface-variant max-w-sm text-pretty">
                Intelligent resume workspace powered by Google Gemini AI. Craft ATS-verified resumes with live 3D previews and structured A4 exports.
              </p>
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container border border-outline-variant">
                <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                <span className="font-mono text-xs text-on-surface-variant">
                  All AI &amp; ATS services operational
                </span>
              </div>
            </div>

            {/* Navigation Columns */}
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div className="flex flex-col gap-2">
                <span className="font-label text-sm font-medium text-on-surface">
                  Product
                </span>
                <ul className="flex flex-col gap-2">
                  <li>
                    <a
                      href="#features"
                      className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      AI Features
                    </a>
                  </li>
                  <li>
                    <a
                      href="#how-it-works"
                      className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      3-Step Process
                    </a>
                  </li>
                  <li>
                    <a
                      href="#ats-preview"
                      className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      ATS Engine
                    </a>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-sm font-medium text-on-surface">
                  Workspace
                </span>
                <ul className="flex flex-col gap-2">
                  <li>
                    <Link
                      href="/resume"
                      className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/resume/create"
                      className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      5-Step Editor
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/resume/ai-tools"
                      className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      AI &amp; ATS Studio
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-2 col-span-2 sm:col-span-1">
                <span className="font-label text-sm font-medium text-on-surface">
                  Architecture
                </span>
                <ul className="flex flex-col gap-2">
                  <li className="font-mono text-xs text-on-surface-variant">
                    Next.js 16 · React 19
                  </li>
                  <li className="font-mono text-xs text-on-surface-variant">
                    Google Gemini AI
                  </li>
                  <li className="font-mono text-xs text-on-surface-variant">
                    MongoDB · Mongoose
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-label text-xs font-medium text-on-surface-variant">
              ResuMind AI — Intelligent Resume Workspace
            </span>
            <span className="font-mono text-[13px] font-medium text-on-surface-variant">
              Built for high-signal engineering resumes
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
