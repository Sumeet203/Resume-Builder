import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import { calculateResumeCompletion } from "@/lib/resume-helpers";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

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

    await connectDB();

    const body = await req.json().catch(() => ({}));
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const jobTitle =
      typeof body?.jobTitle === "string" ? body.jobTitle.trim() : "";
    const experienceLevel =
      typeof body?.experienceLevel === "string" && body.experienceLevel.trim()
        ? body.experienceLevel.trim()
        : "Mid Level";
    const templateId =
      typeof body?.templateId === "string" && body.templateId.trim()
        ? body.templateId.trim()
        : "classic";

    const initialData = {
      user_id: userId,
      title: title || jobTitle || "Untitled Resume",
      jobTitle,
      experienceLevel,
      templateId,
      summary: "",
      personalInfo: {},
      workExperience: [],
      projects: [],
      education: [],
      certifications: [],
      skills: [],
      softSkills: [],
    };

    const completionPercentage = calculateResumeCompletion({});

    const newResume = await ResumeModel.create({
      ...initialData,
      completionPercentage,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Resume created successfully",
        data: newResume,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating resume:", error);
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        message: "Failed to create resume",
      },
      { status: 500 }
    );
  }
}
