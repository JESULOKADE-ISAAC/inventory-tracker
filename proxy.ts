import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

// Reachable without logging in.
const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/health"];

// Only admins may reach these. Add more prefixes as we build admin pages.
// Admin-only pages. Write actions on /api/products are checked inside each
// API route, because staff may read that API but only admins may change it.
const ADMIN_PATTERNS = [
  /^\/users(\/.*)?$/,
  /^\/api\/users(\/.*)?$/,
  /^\/products\/new$/,
  /^\/products\/\d+\/edit$/,
];

function isAdminPath(pathname: string): boolean {
  return ADMIN_PATTERNS.some((pattern) => pattern.test(pathname));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Home page: send people where they belong.
  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(session ? "/dashboard" : "/login", request.url)
    );
  }

  if (PUBLIC_PATHS.includes(pathname)) {
    // Already logged in? No need to see the login page again.
    if (session && pathname === "/login") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Everything else needs a valid session.
  if (!session) {
    if (isApi) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Admin-only areas.
  if (isAdminPath(pathname) && session.role !== "admin") {
    if (isApi) {
      return NextResponse.json({ error: "Admins only." }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Skip static files and images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};