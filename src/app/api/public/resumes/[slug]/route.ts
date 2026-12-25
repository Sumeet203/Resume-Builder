import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await params;

    const resume = await ResumeModel.findOne({
      publicSlug: slug,
      isPublic: true,
    });

    if (!resume) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message: "Shared resume not found or access has been revoked.",
        },
        { status: 404 }
      );
    }

    resume.lastAccessedAt = new Date();
    await resume.save();

    // Return only public-safe resume fields (never expose _id, user_id, or internal metadata)
    const publicPayload = {
      title: resume.title,
      jobTitle: resume.jobTitle,
      experienceLevel: resume.experienceLevel,
      templateId: resume.templateId,
      summary: resume.summary,
      personalInfo: {
        fullname: resume.personalInfo?.fullname || "",
        email: resume.personalInfo?.email || "",
        mobile: resume.personalInfo?.mobile || "",
        location: resume.personalInfo?.location || "",
        github: resume.personalInfo?.github || "",
        linkedIn: resume.personalInfo?.linkedIn || "",
        portfolio: resume.personalInfo?.portfolio || "",
      },
      education: (resume.education || []).map((e: {
        institute?: string;
        degree?: string;
        fieldOfStudy?: string;
        startDate?: string;
        endDate?: string;
        grade?: string;
      }) => ({
        institute: e.institute || "",
        degree: e.degree || "",
        fieldOfStudy: e.fieldOfStudy || "",
        startDate: e.startDate || "",
        endDate: e.endDate || "",
        grade: e.grade || "",
      })),
      skills: resume.skills || [],
      softSkills: resume.softSkills || [],
      projects: (resume.projects || []).map((p: {
        title?: string;
        description?: string;
        techStack?: string[];
        githubUrl?: string;
        liveUrl?: string;
      }) => ({
        title: p.title || "",
        description: p.description || "",
        techStack: p.techStack || [],
        githubUrl: p.githubUrl || "",
        liveUrl: p.liveUrl || "",
      })),
      workExperience: (resume.workExperience || []).map((w: {
        company?: string;
        position?: string;
        employmentType?: string;
        startDate?: string;
        endDate?: string;
        description?: string;
        responsibilities?: string;
        achievements?: string;
      }) => ({
        company: w.company || "",
        position: w.position || "",
        employmentType: w.employmentType || "",
        startDate: w.startDate || "",
        endDate: w.endDate || "",
        description: w.description || "",
        responsibilities: w.responsibilities || "",
        achievements: w.achievements || "",
      })),
      certifications: resume.certifications || [],
      publishedAt: resume.publishedAt,
    };

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Public resume fetched",
        data: publicPayload,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching public resume:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to load shared resume" },
      { status: 500 }
    );
  }
}
