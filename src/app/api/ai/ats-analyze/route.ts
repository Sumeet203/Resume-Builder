import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { checkRateLimit } from "@/lib/rate-limit";
import { analyzeResumeWithATS } from "@/lib/ai-service";
import { resumeToPlainText } from "@/lib/resume-helpers";
import ATSAnalysisModel from "@/models/ATSAnalysis.model";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";

const Schema = z.object({
  resumeId: z.string().optional(),
  resumeText: z.string().optional(),
  targetJobRole: z.string().min(1, "Target job role is required"),
  jobDescription: z.string().optional(),
});

export async function POST(req: NextRequest) {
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

    const rl = checkRateLimit(`ats:${userId}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message: `Rate limit exceeded. Try again in ${rl.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Target job role is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const { resumeId, targetJobRole, jobDescription } = parsed.data;
    let textToAnalyze = parsed.data.resumeText?.trim() || "";
    let ownedResume = null;

    if (resumeId) {
      ownedResume = await ResumeModel.findOne({
        _id: resumeId,
        user_id: userId,
      });
      if (!ownedResume) {
        return NextResponse.json<ApiResponse>(
          { success: false, message: "Resume not found" },
          { status: 404 }
        );
      }
      if (!textToAnalyze) {
        textToAnalyze = resumeToPlainText(ownedResume.toObject());
      }
    }

    if (textToAnalyze.length < 20) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message:
            "Resume has too little content to analyze. Please add personal info, skills, or experience first.",
        },
        { status: 400 }
      );
    }

    const analysis = await analyzeResumeWithATS({
      resumeText: textToAnalyze,
      targetJobRole,
      jobDescription,
    });

    if (ownedResume) {
      const savedAnalysis = await ATSAnalysisModel.create({
        resume_id: ownedResume._id,
        user_id: userId,
        targetJobRole,
        jobDescription: jobDescription || "",
        overallScore: analysis.overallScore,
        scoreCategory: analysis.scoreCategory,
        summary: analysis.summary,
        categoryScores: analysis.categoryScores,
        strengths: analysis.strengths,
        missingKeywords: analysis.missingKeywords,
        improvements: analysis.improvements,
        recommendedSkills: analysis.recommendedSkills,
        recommendedAdditions: analysis.recommendedAdditions,
        actionableSuggestions: analysis.actionableSuggestions,
        jobDescriptionMatch: analysis.jobDescriptionMatch || null,
      });

      ownedResume.latestAtsScore = analysis.overallScore;
      ownedResume.lastAnalyzedAt = new Date();
      if (!ownedResume.jobTitle) {
        ownedResume.jobTitle = targetJobRole;
      }
      await ownedResume.save();

      savedAnalysis.resumeUpdatedAt = ownedResume.updatedAt;
      await savedAnalysis.save();

      return NextResponse.json<ApiResponse>(
        {
          success: true,
          message: "ATS analysis completed and saved",
          data: savedAnalysis,
        },
        { status: 201 }
      );
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "ATS analysis completed",
        data: {
          ...analysis,
          targetJobRole,
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in ats-analyze:", error);
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to analyze resume",
      },
      { status: 500 }
    );
  }
}
