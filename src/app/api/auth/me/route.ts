import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDB } from "@/lib/mongodb";
import UserModel from "@/models/User.model";

export async function GET() {
  try {
    const userId = await getCurrentUser();
    await connectDB();
    const user = await UserModel.findById(userId).select("_id name email");

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          data: { authenticated: false, user: null },
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          authenticated: true,
          user: {
            _id: user._id.toString(),
            name: user.name,
            email: user.email,
          },
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        data: { authenticated: false, user: null },
      },
      { status: 200 }
    );
  }
}
