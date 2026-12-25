import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { checkRateLimit } from "@/lib/rate-limit";
import { improveResumeContent } from "@/lib/ai-service";
import { ApiResponse } from "@/types/api.types";

const Schema = z.object({
  content: z.string().min(5),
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
        { success: false, message: "Content must be at least 5 characters" },
        { status: 400 }
      );
    }

    const improvedContent = await improveResumeContent(parsed.data.content);

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Content improved successfully",
        data: { improvedContent },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in improve-content:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to improve content" },
      { status: 500 }
    );
  }
}
