import type { NextRequest } from "next/server";

/**
 * Same-origin proxy to RAG_BE. The browser only ever talks to this app, so the refresh cookie stays first-party,
 * no CORS is involved and streamed answers are passed through as they arrive.
 */
const BACKEND = (process.env.BACKEND_URL ?? "http://localhost:5000").replace(/\/+$/, "");
const FORWARD = ["accept", "authorization", "content-type", "cookie", "x-forwarded-for", "x-request-id"];
const RETURN = ["cache-control", "content-type", "retry-after", "x-request-id"];

async function proxy(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  if (path.some((part) => part === "." || part === "..")) return new Response(null, { status: 404 });

  const headers = new Headers();
  for (const name of FORWARD) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const upstream = await fetch(`${BACKEND}/api/v1/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`, {
      method: req.method,
      headers,
      body: req.method === "GET" ? undefined : await req.arrayBuffer(),
      redirect: "manual",
      cache: "no-store",
      signal: req.signal,
    });
    const out = new Headers();
    for (const name of RETURN) {
      const value = upstream.headers.get(name);
      if (value) out.set(name, value);
    }
    for (const cookie of upstream.headers.getSetCookie()) out.append("set-cookie", cookie);
    return new Response(upstream.body, { status: upstream.status, headers: out });
  } catch {
    return Response.json(
      { success: false, message: "The server cannot be reached", error: { code: "BACKEND_UNREACHABLE" } },
      { status: 502 },
    );
  }
}

export { proxy as DELETE, proxy as GET, proxy as PATCH, proxy as POST, proxy as PUT };
