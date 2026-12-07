import { db } from "@/src/prisma/db";
import { NextRequest, NextResponse } from "next/server";
import { handleGender } from "../../auth/[...nextauth]/route";
import { v2 as cloudinary, UploadApiResponse } from "cloudinary";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const id = String(formData.get("id"));
    const username = String(formData.get("username"));
    const name = String(formData.get("name"));
    const gender = handleGender(String(formData.get("gender")));
    const avatar_file = formData.get("avatar") as File;
    const cover_file = formData.get("cover") as File;

    const user = await db.orm.public.User.where({ id }).first();

    if (!user) return NextResponse.json({ message: "No user Found" });

    if (avatar_file && avatar_file.name) {
      const arrayBuffer = await avatar_file.arrayBuffer();
      const avatar = Buffer.from(arrayBuffer);

      const res = await new Promise<UploadApiResponse>((resolve, reject) => {
        const upload = cloudinary.uploader.upload_stream(
          { resource_type: "image", folder: "profile" },
          (error, result) => {
            if (error) return reject(error);
            if (!result) return reject(new Error("Upload failed!"));
            resolve(result);
          },
        );
        upload.end(avatar);
      });

      if (user.avatar_pub_id) {
        await cloudinary.uploader.destroy(user.avatar_pub_id, {
          invalidate: true,
          resource_type: "image",
        });
      }

      user.avatar = res.secure_url;
      user.avatar_pub_id = res.public_id;
    }

    if (cover_file && cover_file.name) {
      const arrayBuffer = await cover_file.arrayBuffer();
      const cover = Buffer.from(arrayBuffer);

      const res = await new Promise<UploadApiResponse>((resolve, reject) => {
        const upload = cloudinary.uploader.upload_stream(
          { resource_type: "image", folder: "profile" },
          (error, result) => {
            if (error) return reject(error);
            if (!result) return reject(new Error("Upload failed!"));
            resolve(result);
          },
        );
        upload.end(cover);
      });

      if (user.cover_pub_id) {
        await cloudinary.uploader.destroy(user.cover_pub_id, {
          invalidate: true,
          resource_type: "image",
        });
      }

      user.cover = res.secure_url;
      user.cover_pub_id = res.public_id;
    }

    if (user && name) user.name = name;
    if (user && username !== user.username) user.username = username;
    if (user && gender) user.gender = gender;

    const updated_user = await db.orm.public.User.where({ id }).update({
      name: user?.name,
      gender: user?.gender,
      username: user?.username,
      cover: user?.cover,
      cover_pub_id: user?.cover_pub_id,
      avatar: user?.avatar,
      avatar_pub_id: user?.avatar_pub_id,
    });

    return NextResponse.json({ ...updated_user, password: undefined });
  } catch (error) {
    console.error("UPLOAD ERROR", error);
    return NextResponse.json({ message: error instanceof Error ? error.message : (error || "Upload failed!"), success: false }, { status: 500 });
  }
}
