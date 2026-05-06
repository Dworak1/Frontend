import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME ?? "tmn_jwt";
const PROTECTED_SEGMENTS = ["/post", "/bookmarks", "/notifications", "/profile", "/settings"];

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PROTECTED_SEGMENTS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const hasSession = req.cookies.has(SESSION_COOKIE);
    if (!hasSession) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
