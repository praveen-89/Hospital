import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const roleHome = (role?: string) => {
  switch (role) {
    case "SUPERADMIN":
      return "/super-admin";
    case "DOCTOR":
      return "/doctor";
    case "PATIENT":
      return "/patient";
    default:
      return "/";
  }
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const userRole = (token?.role as string | undefined) ?? undefined;

  // If logged in and visiting login pages, send to role home
  if (token && pathname.startsWith("/auth/login")) {
    return NextResponse.redirect(new URL(roleHome(userRole), req.url));
  }

  // Redirect root to role home if logged in
  if (token && pathname === "/") {
    return NextResponse.redirect(new URL(roleHome(userRole), req.url));
  }

  // Protect role routes
  const protectedRoutes = [
    { prefix: "/super-admin", role: "SUPERADMIN" },
    { prefix: "/doctor", role: "DOCTOR" },
    { prefix: "/patient", role: "PATIENT" },
  ];

  for (const route of protectedRoutes) {
    if (pathname.startsWith(route.prefix)) {
      if (!token) {
        // Send to appropriate login
        const login = route.role === "SUPERADMIN" ? "/auth/login/admin" : route.role === "DOCTOR" ? "/auth/login/doctor" : "/auth/login/patient";
        return NextResponse.redirect(new URL(login, req.url));
      }
      if (userRole !== route.role) {
        return NextResponse.redirect(new URL(roleHome(userRole), req.url));
      }
      break;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/auth/login/:path*",
    "/super-admin/:path*",
    "/doctor/:path*",
    "/patient/:path*",
  ],
};
