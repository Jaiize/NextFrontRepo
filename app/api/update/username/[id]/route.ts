import { db } from "@/src/prisma/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }>}) {

    try {
        const { id } = await params;

        const { searchParams } = new URL(req.url);
        const username = searchParams.get("username") || "";

        const user = await db.orm.public.User.where({ username }).first();

        if(!user) return NextResponse.json({ message: "Username is available", success: true });

        if(user && (user.username === username && user.id === id)){
            // return NextResponse.json({ message: "This is your current username", success: true });
            return NextResponse.json({ message: "", success: true });
        } else if (user && user.id !== id){
            return NextResponse.json({ message: "This username is taken already", success: false });
        }

        return NextResponse.json({ message: "Please try again!", success: false });

    } catch (error) {
        console.error("An error occurred:", error instanceof Error ? error.message : error)
        return NextResponse.json({ message: "Error please try again!" }, { status: 500 });
        
    }
    
}