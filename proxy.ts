import withAuth from "next-auth/middleware";
import { NextResponse } from "next/server";

export { withAuth } from "next-auth/middleware";
export { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if(token && path.startsWith('/login')){
      return NextResponse.redirect(new URL('/account', req.url))
    }
    
    if(token && path.startsWith('/signup')){
      return NextResponse.redirect(new URL('/account', req.url))
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized({ token, req }) {
        const path = req.nextUrl.pathname;

        if(!token && path.startsWith("/login")){
          return true;
        }
        
        if(!token && path.startsWith("/signup")){
          return true;
        }
        
        return !!token;
      },
    },
    pages: {
      signIn: "/",
    },
  },
);

export const config = {
  matcher: ["/account:path*", "/login", "/signup"],
};


// Manual version just incase withAuth throws
/*
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";
export { NextResponse } from "next/server";

export default async function proxy(req: NextRequest){
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const path = req.nextUrl.pathname;


  if(token && path.startsWith('/login')){
    return NextResponse.redirect(new URL('/', req.url));
  }

  if(!token && path.startsWith('/account')){
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();


}

export const config = {
  matcher: ["/account:path*", "/login"],
};
*/