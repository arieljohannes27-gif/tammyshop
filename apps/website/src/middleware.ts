import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { extractAccessToken, SESSION_COOKIE_NAME, verifySessionToken } from "@mitchellscab/identity";

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/drivers",
  "/safety",
  "/about",
  "/food",
  "/parcel",
  "/business",
  "/support",
  "/leadership",
  "/impact",
  "/coverage",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api");
  const isPublicAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/manifest") ||
    pathname.startsWith("/uploads") ||
    pathname.startsWith("/stories") ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/mock") ||
    pathname.includes(".");

  if (isPublicAsset) return NextResponse.next();

  const token = extractAccessToken({
    authorization: request.headers.get("authorization"),
    cookieValue: request.cookies.get(SESSION_COOKIE_NAME)?.value,
  });

  let authenticated = false;
  let role: string | null = null;
  if (token) {
    const payload = await verifySessionToken(token);
    if (payload) {
      authenticated = true;
      role = String(payload.role || "");
    }
  }

  const isPublic =
    PUBLIC_PATHS.includes(pathname) ||
    pathname.startsWith("/safety/") ||
    pathname.startsWith("/legal/") ||
    pathname.startsWith("/share/") ||
    pathname.startsWith("/api/v1/share/") ||
    pathname.startsWith("/api/auth/") ||
    pathname.startsWith("/api/webhooks/") ||
    pathname.startsWith("/api/v1/health") ||
    pathname.startsWith("/api/v1/flags") ||
    pathname.startsWith("/api/v1/communities");

  if (!authenticated && !isPublic && !pathname.startsWith("/api/auth")) {
    if (isApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (authenticated && (pathname === "/login" || pathname === "/register")) {
    // Cookie sessions only — Bearer clients should not hit marketing login redirects
    const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
    if (hasCookie) {
      const url = request.nextUrl.clone();
      url.pathname =
        role === "DRIVER"
          ? "/driver"
          : role === "ADMIN" || role === "SUPER_ADMIN"
            ? "/admin"
            : role === "DISPATCHER"
              ? "/ops"
              : "/customer";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.json).*)"],
};
