"use client";

import { ArrowSquareOutIcon, ArrowUpIcon, CircleNotchIcon, EnvelopeSimpleIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { AnswerText } from "@/components/answer-text";
import { readEvents } from "@/lib/api";
import { WIDGET_COLORS, type WidgetConfig } from "@/lib/widget";

type Citation = { index: number; title?: string; sourceUrl?: string };
type Turn = { role: "user" | "assistant"; content: string; status?: string; citations?: Citation[] };
type Saved = { conversationId?: string; turns: Turn[] };

/** A random v4 id; `crypto.randomUUID` is missing on plain http. */
function newId() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
}

// a browser may refuse storage inside another site's frame; the chat then simply forgets on reload
function read<T>(store: () => Storage, name: string): T | null {
  try {
    return JSON.parse(store().getItem(name) ?? "null") as T | null;
  } catch {
    return null;
  }
}
function write(store: () => Storage, name: string, value: unknown) {
  try {
    store().setItem(name, JSON.stringify(value));
  } catch {}
}

const safeLink = (url?: string) => (url && /^https?:\/\//i.test(url) ? url : null);

export function WidgetChat({ publicKey }: { publicKey: string }) {
  const url = `/api/v1/widget/${encodeURIComponent(publicKey)}`;
  const store = `ragbot:${publicKey}`;
  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [gone, setGone] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const conversation = useRef<string>(undefined);
  const visitor = useRef("");
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(url)
      .then(async (res) => {
        if (!res.ok) return setGone(true);
        const { data } = (await res.json()) as { data: WidgetConfig };
        visitor.current = read<string>(() => localStorage, "ragbot:visitor") ?? newId();
        write(() => localStorage, "ragbot:visitor", visitor.current);
        const saved = read<Saved>(() => sessionStorage, store);
        conversation.current = saved?.conversationId;
        setTurns(saved?.turns ?? []);
        setConfig(data);
        window.parent.postMessage({ ragbot: "ready", color: WIDGET_COLORS[data.color].hex }, "*");
      })
      .catch(() => setGone(true));
  }, [url, store]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [turns]);

  async function send() {
    const message = draft.trim();
    if (!message || busy) return;
    const before = turns;
    const asked: Turn = { role: "user", content: message };
    let reply: Turn = { role: "assistant", content: "" };
    setDraft("");
    setError("");
    setBusy(true);
    setTurns([...before, asked, reply]);
    const post = () =>
      fetch(`${url}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, visitorId: visitor.current, conversationId: conversation.current }),
      });
    try {
      let res = await post();
      // the saved conversation is gone: start a new one
      if (res.status === 404 && conversation.current) {
        conversation.current = undefined;
        res = await post();
      }
      if (!res.ok) throw new Error(res.status === 429 ? ((await res.json()) as { message: string }).message : "");
      let done = false;
      await readEvents(res, ({ event, data }) => {
        if (event === "token") reply = { ...reply, content: reply.content + String(data.text ?? "") };
        else if (event === "final") {
          done = true;
          conversation.current = String(data.conversationId);
          reply = { role: "assistant", content: String(data.answer), status: String(data.status), citations: data.citations as Citation[] };
          write(() => sessionStorage, store, { conversationId: conversation.current, turns: [...before, asked, reply] });
        } else return;
        setTurns([...before, asked, reply]);
      });
      if (!done) throw new Error("");
    } catch (err) {
      setTurns(before);
      setDraft(message);
      setError((err as Error).message || "That did not work. Please ask again.");
    } finally {
      setBusy(false);
    }
  }

  if (gone) return <p className="grid h-dvh place-items-center bg-surface p-6 text-center text-sm text-muted">This chat is not available.</p>;
  if (!config) return <div className="h-dvh bg-surface" />;

  const color = WIDGET_COLORS[config.color].hex;
  const contact = config.contact && (config.contact.startsWith("https://") ? config.contact : `mailto:${config.contact}`);
  const person = contact ? (
    <a href={contact} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-2">
      <EnvelopeSimpleIcon aria-hidden weight="duotone" className="size-4" />
      Contact a person
    </a>
  ) : null;

  return (
    <div className="flex h-dvh flex-col bg-surface text-ink">
      <header className="flex items-center justify-between gap-3 px-4 py-3 text-white" style={{ background: color }}>
        <h1 className="min-w-0 truncate text-lg font-semibold">{config.title}</h1>
        <button
          type="button"
          onClick={() => window.parent.postMessage({ ragbot: "close" }, "*")}
          aria-label="Close chat"
          className="grid size-9 shrink-0 place-items-center rounded-md hover:bg-white/20"
        >
          <XIcon aria-hidden weight="bold" className="size-4" />
        </button>
      </header>
      <div ref={log} aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 text-sm">
        <p className="w-fit max-w-[85%] rounded-lg rounded-bl-md bg-paper-deep px-4 py-3">{config.greeting}</p>
        {turns.map((t, i) =>
          t.role === "user" ? (
            <p key={i} className="max-w-[85%] self-end whitespace-pre-wrap break-words rounded-lg rounded-br-md px-4 py-3 text-white" style={{ background: color }}>
              {t.content}
            </p>
          ) : (
            <div key={i} className="max-w-[95%]">
              {t.content ? (
                <AnswerText
                  text={t.content}
                  known={new Set(t.citations?.map((c) => c.index))}
                  onCite={(n) => {
                    const link = safeLink(t.citations?.find((c) => c.index === n)?.sourceUrl);
                    if (link) window.open(link, "_blank", "noopener,noreferrer");
                  }}
                />
              ) : (
                <p role="status" className="flex items-center gap-2 text-muted">
                  <CircleNotchIcon aria-hidden weight="bold" className="size-4 animate-spin" />
                  Looking that up
                </p>
              )}
              {t.status === "insufficient_evidence" ? <div className="mt-2">{person}</div> : null}
              {t.status === "answered" && t.citations?.some((c) => safeLink(c.sourceUrl)) ? (
                <ul className="mt-2 grid gap-1">
                  {t.citations.filter((c) => safeLink(c.sourceUrl)).map((c) => (
                    <li key={c.index}>
                      <a href={c.sourceUrl} target="_blank" rel="noreferrer noopener" className="flex items-center gap-1.5 text-xs text-muted hover:text-ink">
                        <ArrowSquareOutIcon aria-hidden className="size-3.5 shrink-0" />
                        <span className="truncate">{c.title || c.sourceUrl}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ),
        )}
      </div>
      {error ? (
        <p role="alert" className="mx-3 mb-2 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <form
        className="mx-3 flex items-end gap-2 rounded-md bg-field p-1.5 pl-3 focus-within:outline-2 focus-within:outline-ink/40"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          aria-label="Your question"
          placeholder="Type your question"
          rows={1}
          maxLength={2000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          className="field-sizing-content max-h-28 min-h-10 flex-1 resize-none bg-transparent py-2 text-base outline-none"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          aria-label="Send"
          className="grid size-10 shrink-0 place-items-center rounded-md text-white disabled:opacity-40"
          style={{ background: color }}
        >
          <ArrowUpIcon aria-hidden weight="bold" className="size-4" />
        </button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-muted">
        <span>AI answers. Check important details.</span>
        {turns.length ? person : null}
      </div>
    </div>
  );
}
