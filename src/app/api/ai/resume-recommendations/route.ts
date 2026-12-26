import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateResumeRecommendations } from "@/lib/ai-service";
import { resumeToPlainText } from "@/lib/resume-helpers";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";

const Schema = z.object({
  resumeId: z.string().optional(),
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

    const rl = checkRateLimit(`ai-rec:${userId}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message: `Rate limit exceeded. Try again in ${rl.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    await connectDB();
    const body = await req.json().catch(() => ({}));
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Invalid request" },
        { status: 400 }
      );
    }

    const query = parsed.data.resumeId
      ? { _id: parsed.data.resumeId, user_id: userId }
      : { user_id: userId };

    const resume = await ResumeModel.findOne(query)
      .sort({ updatedAt: -1 })
      .lean();

    if (!resume) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "No resume found to analyze" },
        { status: 404 }
      );
    }

    const resumeId = resume._id.toString();
    const resumeTitle = resume.title || "Untitled Resume";
    const targetJobRole = resume.jobTitle || resume.title || "Software Engineer";
    const resumeText = resumeToPlainText(resume);

    const items = await generateResumeRecommendations({
      resumeTitle,
      targetJobRole,
      resumeText,
    });

    const recommendations = items.map((item, idx) => ({
      id: `ai-rec-${resumeId}-${idx}`,
      title: item.title,
      reason: item.reason,
      priority: item.priority,
      resumeId,
      resumeTitle,
      actionLabel: item.actionLabel,
      actionHref: `/resume/${resumeId}?step=${item.step}`,
    }));

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "AI recommendations generated",
        data: { recommendations, resumeId, resumeTitle },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in resume-recommendations:", error);
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate AI recommendations",
      },
      { status: 500 }
    );
  }
}
