import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { calculateResumeCompletion } from "@/lib/resume-helpers";
import ATSAnalysisModel from "@/models/ATSAnalysis.model";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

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
    });

    if (!resume) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message: "Resume not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Resume fetched successfully",
        data: resume,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in GET resume:", error);
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        message: "Something went wrong",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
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
    const body = await req.json();

    const existing = await ResumeModel.findOne({
      _id: resumeId,
      user_id: userId,
    });

    if (!existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Resume not found" },
        { status: 404 }
      );
    }

    // Prevent overwriting protected ownership/public fields via generic PATCH
    const disallowedKeys = ["_id", "user_id", "createdAt", "updatedAt"];
    const sanitizedUpdates: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(body)) {
      if (!disallowedKeys.includes(key)) {
        sanitizedUpdates[key] = val;
      }
    }

    const merged = {
      ...existing.toObject(),
      ...sanitizedUpdates,
    };
    sanitizedUpdates.completionPercentage = calculateResumeCompletion(merged);

    const updatedResume = await ResumeModel.findOneAndUpdate(
      {
        _id: resumeId,
        user_id: userId,
      },
      {
        $set: sanitizedUpdates,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Resume updated successfully",
        data: updatedResume,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in PATCH resume:", error);
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        message: "Failed to update resume",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const deleted = await ResumeModel.findOneAndDelete({
      _id: resumeId,
      user_id: userId,
    });

    if (!deleted) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Resume not found" },
        { status: 404 }
      );
    }

    await ATSAnalysisModel.deleteMany({
      resume_id: resumeId,
      user_id: userId,
    });

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Resume deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in DELETE resume:", error);
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        message: "Failed to delete resume",
      },
      { status: 500 }
    );
  }
}
