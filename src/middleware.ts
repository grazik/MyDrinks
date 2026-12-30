// middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, AUTH_ROUTES } from "@/src/constants/auth";
import { FAVORITES_ROUTE } from "@/src/constants/favorite";
import { withReturnTo } from "@/lib/validation/returnTo";
import { parseAuthToken } from "@/lib/auth/jwt";
import { isStaff } from "@/lib/auth/roles";

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Protected pages — require a valid auth token
  if (
    pathname.startsWith("/orders") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith(FAVORITES_ROUTE)
  ) {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const signInUrl = new URL(
      withReturnTo(AUTH_ROUTES.signIn, `${pathname}${search}`),
      request.url,
    );

    if (!token) {
      return NextResponse.redirect(signInUrl);
    }

    let userDto;
    try {
      userDto = await parseAuthToken(token);
    } catch {
      return NextResponse.redirect(signInUrl);
    }

    if (pathname.startsWith("/dashboard") && !isStaff(userDto.role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/api/:path*",
    "/orders/:path*",
    "/dashboard/:path*",
    "/favorites/:path*",
  ],
};
