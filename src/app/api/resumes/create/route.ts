import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import ResumeModel from "@/models/Resume.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req:NextRequest){
    try{
        await connectDB();
        const userId = await getCurrentUser();
        const newResume = await ResumeModel.create({
            user_id : userId,
            title : "",
            summary:"",
            personalInfo : {},
            workExperience : [],
            projects : [],
            education : [],
            certifications : [],
            skills : []
        });
        return NextResponse.json({
            message : "Resume created successfully",
            data : newResume
        },{status : 201})
    }catch(error){
        console.log("Error creating resume",error);
        return NextResponse.json({
            success : false,
            message : "Something went wrong"
        },{status : 500})
    }
}