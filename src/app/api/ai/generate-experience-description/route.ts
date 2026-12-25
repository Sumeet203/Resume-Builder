import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateExperienceDescription } from "@/lib/ai-service";
import { ApiResponse } from "@/types/api.types";

const Schema = z.object({
  jobRole: z.string().min(1),
  experienceLevel: z.string().default("Mid Level"),
  techStack: z.array(z.string()).optional().default([]),
  yearsOfExperience: z.number().optional(),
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
        { success: false, message: "Missing or invalid required fields" },
        { status: 400 }
      );
    }

    const workExperienceDescription = await generateExperienceDescription(
      parsed.data
    );

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Work experience description generated successfully",
        data: { workExperienceDescription },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in generate-experience-description:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to generate experience description" },
      { status: 500 }
    );
  }
}
