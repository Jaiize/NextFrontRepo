import { db } from "@/src/prisma/db";
import { console } from "inspector";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { name, username, id, gender } = await req.json();

    const user = await db.orm.public.User.where({ id }).first();

    if (user && name) user.name = name;
    if (user && (username !== user.username)) user.username = username;
    if (user && gender) user.gender = gender;

    const updated_user = await db.orm.public.User.where({ id }).update({ name: user?.name, gender: user?.gender, username: user?.username});

    return NextResponse.json({ ...updated_user, password: undefined })
    
} catch (error) {
    console.log(error)
    return NextResponse.json({ error, success: false })
  }
}
