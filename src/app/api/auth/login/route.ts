import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { LoginBody } from "@/types/user.types";
import UserModel from "@/models/User.model";
import { ApiResponse } from "@/types/api.types";
import { generateToken } from "@/lib/jwt";
export async function POST(req:NextRequest){
    try{
        await connectDB();
        let body:LoginBody = await req.json();
        let {email,password} = body;
        if(!email || !password){
            return NextResponse.json<ApiResponse>({
                success : false,
                message : "All fields are required"
            },{
                status : 400
            })
        };
        let isExisted = await UserModel.findOne({email});
        if(!isExisted){
            return NextResponse.json<ApiResponse>({
                success : false,
                message : "Invalied credentials",
            },
        {
            status : 401
        })
        };
        let matchPass = isExisted.comparePassword(password);
        if(!matchPass){
             return NextResponse.json<ApiResponse>({
                success : false,
                message : "Invalied credentials",
            },
        {
            status : 401
        })
        };
        let token = generateToken({userId : isExisted._id.toString()});
         let response = NextResponse.json<ApiResponse>({
                    success : true,
                    message : "User logged in Successfully",
                    data : {
                        user : {
                            _id : isExisted._id,
                            name : isExisted.name,
                            email : isExisted.email
                        }
                    }
                },{
                    status : 201
                });
                response.cookies.set('token',token,{
                    httpOnly : true,
                    sameSite : 'lax',
                    path: '/',
                    maxAge : 7 * 24 * 60 * 60
                });
                return response; 

    }catch(error){
        return NextResponse.json<ApiResponse>({
            success : false,
            message : "Error occured while logging in user",
            error : {
                error
            }
        },{
            status : 500
        })
    }
}
