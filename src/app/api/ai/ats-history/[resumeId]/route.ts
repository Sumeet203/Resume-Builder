import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import ATSAnalysisModel from "@/models/ATSAnalysis.model";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";

export async function GET(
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

    const resume = await ResumeModel.findOne({
      _id: resumeId,
      user_id: userId,
    }).select("_id updatedAt");

    if (!resume) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Resume not found" },
        { status: 404 }
      );
    }

    const history = await ATSAnalysisModel.find({
      resume_id: resumeId,
      user_id: userId,
    })
      .sort({ createdAt: -1 })
      .lean();

    const currentAnalysis = history.find(
      (analysis) =>
        analysis.resumeUpdatedAt &&
        resume.updatedAt &&
        new Date(analysis.resumeUpdatedAt).getTime() >=
          new Date(resume.updatedAt).getTime()
    ) || null;

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "ATS history fetched",
        data: { history, currentAnalysis },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching ATS history:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to fetch ATS history" },
      { status: 500 }
    );
  }
}
