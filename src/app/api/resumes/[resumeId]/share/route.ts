import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { slugifyText } from "@/lib/resume-helpers";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";

async function handleShareToggle(
  req: NextRequest,
  params: Promise<{ resumeId: string }>
) {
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
    const { resumeId } = await params;
    const body = await req.json().catch(() => ({}));
    const enable = typeof body?.isPublic === "boolean" ? body.isPublic : true;

    const resume = await ResumeModel.findOne({
      _id: resumeId,
      user_id: userId,
    });

    if (!resume) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Resume not found" },
        { status: 404 }
      );
    }

    let publicSlug = resume.publicSlug;
    if (enable && !publicSlug) {
      const baseName =
        slugifyText(
          `${resume.personalInfo?.fullname || ""} ${resume.jobTitle || resume.title || "resume"}`
        ) || "resume";
      const suffix = crypto.randomBytes(3).toString("hex");
      publicSlug = `${baseName}-${suffix}`;
    }

    resume.isPublic = enable;
    if (publicSlug) {
      resume.publicSlug = publicSlug;
    }
    resume.publishedAt = enable ? resume.publishedAt || new Date() : null;
    await resume.save();

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: enable ? "Public sharing enabled" : "Public sharing disabled",
        data: {
          isPublic: resume.isPublic,
          publicSlug: resume.publicSlug,
          publishedAt: resume.publishedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating share settings:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to update sharing settings" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ resumeId: string }> }
) {
  return handleShareToggle(req, context.params);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ resumeId: string }> }
) {
  return handleShareToggle(req, context.params);
}
