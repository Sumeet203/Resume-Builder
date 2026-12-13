import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    try {
        await connectDB();
        const userId = await getCurrentUser();
        const resumes = await ResumeModel.find({
            user_id: userId
        });
        if (!resumes) {
            return NextResponse.json<ApiResponse>({
                success: false,
                message: "No resume found."
            }, { status: 404 })
        };
        return NextResponse.json<ApiResponse>({
            success: true,
            message: "Resume get successfully",
            data: {
                resumes
            }
        }, { status: 200 });
    } catch (error) {
        console.log("error on getting reumses --> ", error);
        return NextResponse.json<ApiResponse>({
            success: false,
            message: "Error in gett all resumes"
        }, { status: 500 })
    }
}