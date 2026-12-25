import {connectDB} from '@/lib/mongodb'
import {NextRequest,NextResponse} from 'next/server'
import {RegisterBody} from '../../../../types/user.types'
import { ApiResponse } from '@/types/api.types';
import UserModel from '@/models/User.model';
import { generateToken } from '@/lib/jwt';
export async function POST(req:NextRequest){
    try{
        await connectDB();
        let body:RegisterBody = await req.json();
        let {name,email,mobile,password} = body;
        if(!name || !email || !password){
            return NextResponse.json<ApiResponse>({
                success : false,
                message : "All fields are required"
            },{
                status : 400
            })
        };
        let IsExisted = await UserModel.findOne({email});
        if(IsExisted){
            return NextResponse.json<ApiResponse>({
                success : false,
                message : "User lready exist"
            },{
                status : 409
            })
        };
        let newUser = await UserModel.create({name,email,password,mobile});
        let token = generateToken({userId : newUser._id.toString()});
        let response = NextResponse.json<ApiResponse>({
            success : true,
            message : "User registered Successfully",
            data : {
                user : {
                    _id : newUser._id,
                    name : newUser.name,
                    email : newUser.email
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
        console.log("error in register",error);
        return NextResponse.json<ApiResponse>({
            success : false,
            message : "Error occurred while registering user",
            error:{
                error
            }
        },{
            status : 500
        });
    }
}
