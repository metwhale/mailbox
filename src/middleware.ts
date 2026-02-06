import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for API routes and static files
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/setup") ||
    pathname === "/login" ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Check installation status via cookie
  const isInstalled = request.cookies.get("system_installed")?.value === "true";
  
  // If not installed, redirect to setup
  if (!isInstalled) {
    return NextResponse.redirect(new URL("/setup", request.url));
  }

  // Check authentication
  const sessionToken = request.cookies.get("session_token")?.value;
  
  if (!sessionToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - setup routes
     * - login
     */
    "/((?!api|_next/static|_next/image|favicon.ico|setup|login).*)",
  ],
};
