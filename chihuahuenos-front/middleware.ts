import { NextRequest, NextResponse } from "next/server";

interface JwtPayload {
  roles?: string[];
  userRoles?: string[];
  exp?: number;
}

function getTokenPayload(token: string): JwtPayload | null {
  try {
    const payload = token.split(".")[1];

    if (!payload) return null;

    const base64 = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const decoded = atob(base64);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const loginUrl = new URL("/login", request.url);
  const homeUrl = new URL("/", request.url);

  // No hay sesión
  if (!token) {
    return NextResponse.redirect(loginUrl);
  }

  const payload = getTokenPayload(token);

  // Token inválido o expirado
  if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) {
    return NextResponse.redirect(loginUrl);
  }

  // Obtener roles del usuario
  const roles = payload.roles ?? payload.userRoles ?? [];

  // Solamente Admin puede acceder
  if (!roles.includes("Admin")) {
    return NextResponse.redirect(homeUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
