import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { checkRateLimit } from "@/lib/rate-limit";
import { analyzeResumeWithATS } from "@/lib/ai-service";
import { ApiResponse } from "@/types/api.types";

const Schema = z.object({
  resumeText: z.string().min(20),
  targetJobRole: z.string().optional().default("Software Engineer"),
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

    const rl = checkRateLimit(`ai:${userId}`);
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
        { success: false, message: "Missing or invalid resumeText" },
        { status: 400 }
      );
    }

    const analysis = await analyzeResumeWithATS(parsed.data);

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "ATS analysis completed",
        data: analysis,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in ats-score:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to analyze resume" },
      { status: 500 }
    );
  }
}
