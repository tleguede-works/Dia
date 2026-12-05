import { NextResponse, type NextRequest } from "next/server";

// ADR-02 : tout hôte différent de NEXT_PUBLIC_APP_HOST est réécrit vers
// app/sites/[site]/…, sans lecture en base. Le layout résout l'agence en cache.
export function proxy(request: NextRequest) {
  const appHost = process.env.NEXT_PUBLIC_APP_HOST ?? "app.localhost:3000";
  const host = (request.headers.get("host") ?? "").toLowerCase();

  if (host === appHost.toLowerCase()) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/sites/${encodeURIComponent(host)}${request.nextUrl.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/|api/|favicon.ico|demo/|fonts/|.*\\.[a-zA-Z0-9]+$).*)"],
};
