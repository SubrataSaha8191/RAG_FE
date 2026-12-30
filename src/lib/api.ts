import type { User } from "./types";

/** Every failure the UI shows comes through here, with a message a person can act on. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

type Envelope<T> = {
  success: boolean;
  message: string;
  data: T;
  error?: { code: string; details?: { path: string; message: string }[] };
};
export type Session = { user: User; accessToken: string };

// Kept in memory only: a script injected into the page cannot read it from storage.
let accessToken: string | null = null;
let onSignedOut: () => void = () => {};
export const setSignedOutHandler = (handler: () => void) => {
  onSignedOut = handler;
};
export const setSession = (session: Session | null) => {
  accessToken = session?.accessToken ?? null;
};

async function toError(res: Response): Promise<ApiError> {
  const body = (await res.json().catch(() => null)) as Envelope<unknown> | null;
  if (res.status === 429) return new ApiError("Too many requests. Wait a few minutes and try again.", 429);
  const fields: Record<string, string> = {};
  // only validation errors carry a list; upstream failures carry an object
  const details = body?.error?.details;
  if (Array.isArray(details)) for (const d of details) fields[d.path.replace(/^body\./, "")] = d.message;
  return new ApiError(body?.message ?? "Something went wrong. Try again.", res.status, fields);
}

let refreshing: Promise<Session | null> | null = null;

/**
 * The backend treats a refresh token used twice as stolen and signs out every device, so refreshes must never
 * overlap: one promise per tab, and a browser lock across tabs.
 */
export function refreshSession(): Promise<Session | null> {
  refreshing ??= (async () => {
    const run = async () => {
      const res = await fetch("/api/v1/auth/refresh", { method: "POST" });
      if (res.status === 401) return null;
      if (!res.ok) throw await toError(res);
      const session = ((await res.json()) as Envelope<Session>).data;
      setSession(session);
      return session;
    };
    return navigator.locks ? navigator.locks.request("ragbot-refresh", run) : run();
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

type Options = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; signal?: AbortSignal };

async function send(path: string, { method = "GET", body, signal }: Options): Promise<Response> {
  const run = () =>
    fetch(`/api/v1${path}`, {
      method,
      signal,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  let res = await run();
  // login and register answer 401 for wrong credentials; that is not an expired session
  if (res.status === 401 && !/^\/auth\/(login|register)$/.test(path)) {
    if (await refreshSession()) res = await run();
    if (res.status === 401) {
      setSession(null);
      onSignedOut();
    }
  }
  if (!res.ok) throw await toError(res);
  return res;
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const res = await send(path, options);
  return ((await res.json()) as Envelope<T>).data;
}

export type StreamEvent = { event: string; data: Record<string, unknown> };

/** POSTs a question and calls `onEvent` for each server-sent event of the answer. */
export async function stream(path: string, body: unknown, onEvent: (e: StreamEvent) => void, signal?: AbortSignal) {
  await readEvents(await send(path, { method: "POST", body, signal }), onEvent);
}

/** Reads a server-sent event response to its end. */
export async function readEvents(res: Response, onEvent: (e: StreamEvent) => void) {
  if (!res.body) throw new ApiError("The answer could not be read.", 502);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;
    let end: number;
    while ((end = buffer.indexOf("\n\n")) !== -1) {
      const frame = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      const event = /^event: (.*)$/m.exec(frame)?.[1];
      const data = /^data: (.*)$/m.exec(frame)?.[1];
      if (event && data) onEvent({ event, data: JSON.parse(data) as StreamEvent["data"] });
    }
  }
}
