import { NextResponse, type NextRequest } from "next/server";

const BACKEND = (process.env.BACKEND_URL ?? "http://localhost:5000").replace(/\/+$/, "");

/** Which other sites may put the chat in a frame: the ones its owner listed, and nobody if that cannot be read. */
async function allowedFor(key: string, req: NextRequest): Promise<string[]> {
  try {
    const visitor = req.headers.get("x-forwarded-for");
    const res = await fetch(`${BACKEND}/api/v1/widget/${encodeURIComponent(key)}`, {
      cache: "no-store",
      headers: visitor ? { "x-forwarded-for": visitor } : {},
    });
    if (!res.ok) return [];
    return ((await res.json()) as { data: { domains: string[] } }).data.domains;
  } catch {
    return [];
  }
}

/** The browser enforces this, so a site that is not listed gets an empty frame. Our own pages are never framed by others. */
export async function proxy(req: NextRequest) {
  const key = /^\/embed\/([^/]+)$/.exec(req.nextUrl.pathname)?.[1];
  const others = key ? await allowedFor(key, req) : [];
  const res = NextResponse.next();
  res.headers.set("Content-Security-Policy", `frame-ancestors ${["'self'", ...others].join(" ")}`);
  return res;
}

// pages only: the API proxy and files are not framed
export const config = { matcher: "/((?!api|_next|.*\\..*).*)" };
