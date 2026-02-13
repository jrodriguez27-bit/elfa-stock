import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret-change-me");
const COOKIE_NAME = "elfa-token";

// Routes that require authentication
const PROTECTED_API = ["/api/fabrics", "/api/orders", "/api/users", "/api/waitlist", "/api/upload"];
// Routes that are always public
const PUBLIC_API = ["/api/auth/login", "/api/auth/register", "/api/auth/logout"];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Skip non-API routes (the SPA handles its own auth state)
  if (!pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Allow public auth endpoints
  if (PUBLIC_API.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow /api/auth/me — it returns null if no session
  if (pathname === "/api/auth/me") {
    return NextResponse.next();
  }

  // Check auth for protected API routes
  if (PROTECTED_API.some((p) => pathname.startsWith(p))) {
    const token = request.cookies.get(COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      await jwtVerify(token, secret);
      return NextResponse.next();
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
