import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { calculateResumeCompletion } from "@/lib/resume-helpers";
import ATSAnalysisModel from "@/models/ATSAnalysis.model";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";

export async function GET() {
  try {
    let userId: string;
    try {
      userId = await getCurrentUser();
    } catch {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const resumes = await ResumeModel.find({ user_id: userId })
      .sort({ updatedAt: -1 })
      .lean();

    const analyses = await ATSAnalysisModel.find({ user_id: userId })
      .sort({ createdAt: 1 })
      .lean();

    const totalResumes = resumes.length;

    // ATS scores from actual analyses (latest per resume or all analyses)
    const resumeScoreMap = new Map<string, number>();
    for (const r of resumes) {
      if (typeof r.latestAtsScore === "number") {
        resumeScoreMap.set(r._id.toString(), r.latestAtsScore);
      }
    }
    for (const a of analyses) {
      resumeScoreMap.set(a.resume_id.toString(), a.overallScore);
    }

    const scoredValues = Array.from(resumeScoreMap.values());
    const averageAtsScore =
      scoredValues.length > 0
        ? Math.round(
            scoredValues.reduce((sum, v) => sum + v, 0) / scoredValues.length
          )
        : null;

    const bestAtsScore =
      scoredValues.length > 0 ? Math.max(...scoredValues) : null;

    const lastUpdatedResume = resumes[0]
      ? {
          _id: resumes[0]._id.toString(),
          title: resumes[0].title || "Untitled Resume",
          jobTitle: resumes[0].jobTitle || "",
          updatedAt: resumes[0].updatedAt,
        }
      : null;

    // Target Job Roles aggregation
    const roleMap = new Map<
      string,
      {
        role: string;
        count: number;
        latestScore: number | null;
        skills: Set<string>;
      }
    >();

    for (const r of resumes) {
      const roleName = (r.jobTitle || r.title || "General").trim();
      const entry = roleMap.get(roleName) || {
        role: roleName,
        count: 0,
        latestScore: null,
        skills: new Set<string>(),
      };
      entry.count += 1;
      const rScore = resumeScoreMap.get(r._id.toString()) ?? null;
      if (rScore !== null) {
        entry.latestScore = rScore;
      }
      for (const s of r.skills || []) {
        entry.skills.add(s);
      }
      roleMap.set(roleName, entry);
    }

    const targetRoles = Array.from(roleMap.values()).map((r) => ({
      role: r.role,
      count: r.count,
      latestScore: r.latestScore,
      skills: Array.from(r.skills).slice(0, 8),
    }));

    // Activity series: Weekly (last 7 days) & Monthly (last 6 months)
    const now = new Date();
    const weeklyMap = new Map<
      string,
      { label: string; created: number; updated: number }
    >();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      weeklyMap.set(key, { label, created: 0, updated: 0 });
    }

    const monthlyMap = new Map<
      string,
      { label: string; created: number; updated: number }
    >();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });
      monthlyMap.set(key, { label, created: 0, updated: 0 });
    }

    for (const r of resumes) {
      if (r.createdAt) {
        const cDate = new Date(r.createdAt);
        const wKey = cDate.toISOString().slice(0, 10);
        const mKey = `${cDate.getFullYear()}-${String(cDate.getMonth() + 1).padStart(2, "0")}`;
        if (weeklyMap.has(wKey)) weeklyMap.get(wKey)!.created += 1;
        if (monthlyMap.has(mKey)) monthlyMap.get(mKey)!.created += 1;
      }
      if (r.updatedAt) {
        const uDate = new Date(r.updatedAt);
        const wKey = uDate.toISOString().slice(0, 10);
        const mKey = `${uDate.getFullYear()}-${String(uDate.getMonth() + 1).padStart(2, "0")}`;
        if (weeklyMap.has(wKey)) weeklyMap.get(wKey)!.updated += 1;
        if (monthlyMap.has(mKey)) monthlyMap.get(mKey)!.updated += 1;
      }
    }

    // Resume-wise ATS comparison & score history
    const resumeComparison = resumes.map((r) => {
      const id = r._id.toString();
      const rHistory = analyses
        .filter((a) => a.resume_id.toString() === id)
        .map((a) => ({
          _id: a._id.toString(),
          score: a.overallScore,
          targetJobRole: a.targetJobRole,
          date: a.createdAt,
        }));
      return {
        resumeId: id,
        title: r.title || "Untitled Resume",
        jobTitle: r.jobTitle || "",
        latestScore: resumeScoreMap.get(id) ?? null,
        history: rHistory,
      };
    });

    // Skills Intelligence
    const strongSkillsSet = new Set<string>();
    for (const r of resumes) {
      for (const s of r.skills || []) {
        if (s.trim()) strongSkillsSet.add(s.trim());
      }
    }

    const skillsToImproveSet = new Set<string>();
    const recommendedSkillsSet = new Set<string>();
    for (const a of analyses.slice(-5)) {
      for (const s of a.missingKeywords?.technicalSkills || []) {
        if (!strongSkillsSet.has(s)) skillsToImproveSet.add(s);
      }
      for (const s of a.recommendedSkills || []) {
        if (!strongSkillsSet.has(s)) recommendedSkillsSet.add(s);
      }
    }

    // Actionable Recommendations grounded in real resume data & ATS analyses
    const recommendations: {
      id: string;
      title: string;
      reason: string;
      priority: "High" | "Medium" | "Low";
      resumeId: string;
      resumeTitle: string;
      actionLabel: string;
      actionHref: string;
    }[] = [];

    for (const r of resumes) {
      const rId = r._id.toString();
      const rTitle = r.title || "Untitled Resume";
      const completion = calculateResumeCompletion(r);

      if (!r.summary || r.summary.trim().length < 20) {
        recommendations.push({
          id: `summary-${rId}`,
          title: "Add a targeted professional summary",
          reason:
            "Resumes with a focused 2–3 sentence summary improve initial recruiter and ATS keyword alignment.",
          priority: "High",
          resumeId: rId,
          resumeTitle: rTitle,
          actionLabel: "Generate with AI",
          actionHref: `/resume/ai-tools?resumeId=${rId}`,
        });
      }

      if (!r.projects?.length) {
        recommendations.push({
          id: `projects-${rId}`,
          title: "Add projects with repository or live links",
          reason:
            "Projects demonstrate practical architecture and technical depth beyond job titles.",
          priority: "Medium",
          resumeId: rId,
          resumeTitle: rTitle,
          actionLabel: "Add Projects",
          actionHref: `/resume/${rId}?step=4`,
        });
      } else if (
        r.projects.some((p: { githubUrl?: string; liveUrl?: string }) => !p.githubUrl && !p.liveUrl)
      ) {
        recommendations.push({
          id: `proj-links-${rId}`,
          title: "Include GitHub or live demo URLs on projects",
          reason:
            "Verifiable project links strengthen technical credibility during screening.",
          priority: "Low",
          resumeId: rId,
          resumeTitle: rTitle,
          actionLabel: "Update Links",
          actionHref: `/resume/${rId}?step=4`,
        });
      }

      if (!r.skills || r.skills.length < 5) {
        recommendations.push({
          id: `skills-${rId}`,
          title: "Expand your technical skills section",
          reason: `Currently ${r.skills?.length || 0} skills listed; adding role-relevant tools improves keyword match.`,
          priority: "High",
          resumeId: rId,
          resumeTitle: rTitle,
          actionLabel: "Edit Skills",
          actionHref: `/resume/${rId}?step=3`,
        });
      }

      if (completion >= 50 && !resumeScoreMap.has(rId)) {
        recommendations.push({
          id: `ats-${rId}`,
          title: "Run an ATS compatibility analysis",
          reason:
            "You haven't analyzed this resume yet. Benchmark it against your target role.",
          priority: "Medium",
          resumeId: rId,
          resumeTitle: rTitle,
          actionLabel: "Analyze ATS",
          actionHref: `/resume/ai-tools?resumeId=${rId}&tab=ats`,
        });
      }
    }

    // Only surface ATS suggestions generated for the current saved resume version.
    const currentAnalyses = analyses.filter((analysis) => {
      const resume = resumes.find(
        (item) => item._id.toString() === analysis.resume_id.toString()
      );
      return Boolean(
        resume?.updatedAt &&
          analysis.resumeUpdatedAt &&
          new Date(analysis.resumeUpdatedAt).getTime() >=
            new Date(resume.updatedAt).getTime()
      );
    });

    // Also include top suggestions from latest current ATS analyses.
    for (const a of [...currentAnalyses].reverse().slice(0, 3)) {
      const rObj = resumes.find(
        (r) => r._id.toString() === a.resume_id.toString()
      );
      if (!rObj) continue;
      for (const s of (a.actionableSuggestions || []).slice(0, 2)) {
        recommendations.push({
          id: `ats-sug-${a._id}-${recommendations.length}`,
          title: s.problem,
          reason: s.whyItMatters,
          priority: s.priority || "Medium",
          resumeId: rObj._id.toString(),
          resumeTitle: rObj.title || "Untitled Resume",
          actionLabel: "Improve Resume",
          actionHref: `/resume/${rObj._id.toString()}`,
        });
      }
    }

    // Recent Activity
    const recentActivity: {
      id: string;
      type: "created" | "updated" | "analyzed";
      title: string;
      subtitle: string;
      timestamp: Date;
      href: string;
    }[] = [];

    for (const r of resumes.slice(0, 5)) {
      const isNew =
        r.createdAt &&
        r.updatedAt &&
        Math.abs(
          new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime()
        ) < 5000;
      recentActivity.push({
        id: `res-${r._id}`,
        type: isNew ? "created" : "updated",
        title: r.title || "Untitled Resume",
        subtitle: isNew
          ? `Created for ${r.jobTitle || "General Role"}`
          : `Updated resume (${calculateResumeCompletion(r)}% complete)`,
        timestamp: r.updatedAt || r.createdAt || new Date(),
        href: `/resume/${r._id}`,
      });
    }

    for (const a of [...analyses].reverse().slice(0, 5)) {
      const rObj = resumes.find(
        (r) => r._id.toString() === a.resume_id.toString()
      );
      recentActivity.push({
        id: `ana-${a._id}`,
        type: "analyzed",
        title: rObj?.title || a.targetJobRole,
        subtitle: `ATS Score: ${a.overallScore}/100 (${a.targetJobRole})`,
        timestamp: a.createdAt || new Date(),
        href: `/resume/ai-tools?resumeId=${a.resume_id}&tab=ats`,
      });
    }

    recentActivity.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Dashboard overview fetched",
        data: {
          metrics: {
            totalResumes,
            averageAtsScore,
            bestAtsScore,
            lastUpdatedResume,
            targetJobRolesCount: targetRoles.length,
          },
          activitySeries: {
            weekly: Array.from(weeklyMap.values()),
            monthly: Array.from(monthlyMap.values()),
          },
          atsPerformance: {
            averageScore: averageAtsScore,
            resumeComparison,
          },
          targetRoles,
          skillsIntelligence: {
            strongSkills: Array.from(strongSkillsSet),
            skillsToImprove: Array.from(skillsToImproveSet),
            recommendedSkills: Array.from(recommendedSkillsSet),
          },
          recommendations: recommendations.slice(0, 6),
          recentActivity: recentActivity.slice(0, 8),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in dashboard overview:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to load dashboard overview" },
      { status: 500 }
    );
  }
}
