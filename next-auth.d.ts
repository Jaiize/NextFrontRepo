import NextAuth, { DefaultSession } from "next-auth"
import { JWT } from "next-auth/jwt"
import type { Gender } from "./lib/data/types"

declare module "next-auth" {
    interface Session {
        user: {
            id: string,
            username: string,
            isAdmin: boolean,
            gender: Gender,
            cover: string,
            createdAt: Date
        } & DefaultSession["user"]
    }

    interface User {
        isAdmin: boolean,
        username: string,
        gender: Gender,
        cover: string,
        createdAt: Date
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        isAdmin: boolean,
        username: string,
        gender: Gender,
        cover: string,
        createdAt: Date
    }
}