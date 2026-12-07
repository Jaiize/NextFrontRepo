import { db } from "@/src/prisma/db";
import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const user = await db.orm.public.User.where({ id }).first();

    if (!user)
      return NextResponse.json({ message: "User not found" }, { status: 401 });

    if (!user.avatar_pub_id)
      return NextResponse.json(
        { message: "No avatar stored" },
        { status: 401 },
      );

    await cloudinary.uploader.destroy(user.avatar_pub_id, {
      invalidate: true,
      resource_type: "image",
    });

    return NextResponse.json(
      { message: "Avatar deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("RESOURCE DELETE ERROR", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : error || "Attempt to delete avatar image failed!",
        success: false,
      },
      { status: 500 },
    );
  }
}
