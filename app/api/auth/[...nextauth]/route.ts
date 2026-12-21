import NextAuth, { AuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/src/prisma/db";
import * as bcrypt from "bcrypt";
import { or } from "@prisma/orm-postgres/orm-client";
import { Gender } from "@/lib/data/types";

export const handleGender = (value: string): Gender => {
  if(value === "male") return "male";
  if(value === "female") return "female";
  if(value === "other") return "other";
  return "prefer_not_to_say";
}

export const authOptions: AuthOptions = {
  providers: [
    Credentials({
      id: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        
        if (!credentials?.email || !credentials?.password) return null;

        const user = await db.orm.public.User.where((u) =>
          or(u.email.eq(credentials.email), u.username.eq(credentials.email)),
        ).first();

        if (!user) return null;

        const isValid: boolean = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isValid) return null;


        return {
          id: user.id.toString(),
          name: user.name,
          email: user.email,
          isAdmin: user.isAdmin,
          username: user.username,
          image: user.avatar,
          gender: handleGender(user.gender),
          cover: user.cover!,
          createdAt: user.createdAt
        };
      },
    }),
    Credentials({
      id: "regcred",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        name: { label: "Full Name", type: "text" },
        username: { label: "Username", type: "text" },
        gender: { label: "Gender", type: "text" },
      },
      async authorize(credentials, req) {

        if (!credentials ) return null;

        const user = await db.orm.public.User.where((u) =>
          or(u.email.eq(credentials.email), u.username.eq(credentials.username)),
        ).first();

        if (user) return null;

        const hashed_pass = await bcrypt.hash(credentials.password, 10);


        const stored_user = await db.orm.public.User.create({
          name: credentials.name,
          username: credentials.username,
          password: hashed_pass,
          isAdmin: false,
          email: credentials.email,
          gender: handleGender(credentials.gender),
        });


        if (!stored_user) return null

        return {
          id: stored_user.id.toString(),
          name: stored_user.name,
          email: stored_user.email,
          isAdmin: stored_user.isAdmin,
          username: stored_user.username,
          image: stored_user.avatar,
          gender: handleGender(stored_user.gender),
          cover: stored_user.cover!,
          createdAt: stored_user.createdAt
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.isAdmin = user.isAdmin;
        token.username = user.username;
        token.gender = user.gender;
        token.createdAt = user.createdAt;
        token.picture = user.image;
        token.cover = user.cover;
      }

      // if update({...}) is being called with arguments or [values: => session] passed to it
      if(trigger === "update"){
        if(session?.name) token.name = session.name;
        if(session?.username) token.username = session.username;
        if(session?.gender) token.gender = session.gender;
        if(session?.avatar !== undefined) token.picture = session.avatar;
        if(session?.cover !== undefined) token.cover = session.cover;
      }

      return token;
    },
    async session({ session, token }) {
      session.user.isAdmin = token.isAdmin;
      session.user.username = token.username;
      session.user.id = token.sub!;
      session.user.gender = token.gender;
      session.user.image = token.picture ?? null;
      session.user.cover = token.cover ?? null;
      session.user.createdAt = token.createdAt;

      return session;
    },
  },
};

const handler = NextAuth(authOptions);

// export const { handlers } = handler
export { handler as GET, handler as POST };
