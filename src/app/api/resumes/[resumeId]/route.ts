import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import ResumeModel from "@/models/Resume.model";
import { ApiResponse } from "@/types/api.types";
import { NextResponse, NextRequest } from "next/server";

export async function GET(req : NextRequest, {params}:{params: Promise<{resumeId : string}>}){
    try {
        await connectDB();
        const user = await getCurrentUser();
        const {resumeId} = await params;
        const resume = await ResumeModel.findOne({
            _id : resumeId,
            // user_id : user.userId
        });
        if(!resume){
            return NextResponse.json<ApiResponse>({
                success : false,
                message : "Resume not found"
            },{
                status : 404
            })
        };
        return NextResponse.json<ApiResponse>({
            success : true,
            message : "Resume fetched successfully",
            data : resume
        },{
            status : 200
        });
    } catch (error) {
        console.log("error in get resume api");
        return NextResponse.json<ApiResponse>({
            success : false,
            message : "Something went wrong"
        },
    {status : 500})
    }
}

export async function PATCH(req : NextRequest, {params}:{params : Promise<{resumeId : string}>}){
    try {
        await connectDB();
        const user = await getCurrentUser();
        const {resumeId} = await params;
        const body = await req.json();
        const updatedresume = await ResumeModel.findByIdAndUpdate(
            {
                _id : resumeId,
                user_id : user._id
            },
            {
                $set : body,
            },
            {
                new : true,
                runValidators : true
            }
        );
        if(!updatedresume){
            return NextResponse.json<ApiResponse>(
                {success : false,
                message : "Update Resume failed to"},
                {status : 400}
            )
        }
        return NextResponse.json<ApiResponse>({
            success : true,
            message : "Resume updated successfully",
            data : updatedresume
        },{
            status : 200
        });
    } catch (error) {
        console.log("error in updated resume api");
        return NextResponse.json<ApiResponse>({
            success : false,
            message : "Something went wrong"
        },
    {status : 500})
    }
}