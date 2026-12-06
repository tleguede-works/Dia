import { NextResponse, type NextRequest } from "next/server";

// ADR-02 : tout hôte différent de NEXT_PUBLIC_APP_HOST est réécrit vers
// app/sites/[site]/…, sans lecture en base. Le layout résout l'agence en cache.
const MAINTENANCE_PATH = "/systeme/maintenance";
const SERVICE_UNAVAILABLE = 503;

export function proxy(request: NextRequest) {
  // E-04 : en maintenance, tout est réécrit vers la page de maintenance, pour tous les hôtes.
  if (process.env.MAINTENANCE_MODE === "1" && !request.nextUrl.pathname.startsWith("/systeme/")) {
    const url = request.nextUrl.clone();
    url.pathname = MAINTENANCE_PATH;
    return NextResponse.rewrite(url, { status: SERVICE_UNAVAILABLE });
  }

  const appHost = process.env.NEXT_PUBLIC_APP_HOST ?? "app.localhost:3000";
  const host = (request.headers.get("host") ?? "").toLowerCase();

  if (host === appHost.toLowerCase() || request.nextUrl.pathname.startsWith("/systeme/")) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/sites/${encodeURIComponent(host)}${request.nextUrl.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/|api/|favicon.ico|demo/|fonts/|.*\\.[a-zA-Z0-9]+$).*)"],
};
