import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ resumeId: string }> }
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

    const source = await ResumeModel.findOne({
      _id: resumeId,
      user_id: userId,
    }).lean();

    if (!source) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Resume not found" },
        { status: 404 }
      );
    }

    const cloneData: Record<string, unknown> = { ...source };
    delete cloneData._id;
    delete cloneData.createdAt;
    delete cloneData.updatedAt;
    delete cloneData.publicSlug;
    delete cloneData.publishedAt;
    delete cloneData.lastAccessedAt;
    delete cloneData.lastAnalyzedAt;
    delete cloneData.latestAtsScore;

    const copy = await ResumeModel.create({
      ...cloneData,
      user_id: userId,
      title: `${source.title || "Untitled Resume"} (Copy)`,
      isPublic: false,
      publishedAt: null,
      lastAccessedAt: null,
      lastAnalyzedAt: null,
      latestAtsScore: null,
    });

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Resume duplicated successfully",
        data: copy,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error duplicating resume:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to duplicate resume" },
      { status: 500 }
    );
  }
}
