"use client";

import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowSquareOutIcon,
  ArrowUpIcon,
  BriefcaseIcon,
  CheckIcon,
  CircleNotchIcon,
  ClockIcon,
  CopyIcon,
  PhoneIcon,
  QuestionIcon,
  QuotesIcon,
  XIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnswerText } from "@/components/answer-text";
import { Art } from "@/components/art";
import { PixelAvatar } from "@/components/pixel";
import { Notice } from "@/components/ui/feedback";
import { ApiError, stream } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Citation, Message } from "@/lib/types";

const LIMIT = 2000;
const STARTERS = [
  [BriefcaseIcon, "What services do you offer?", "bg-signal text-night"],
  [PhoneIcon, "How can I contact you?", "bg-sun text-night"],
  [ClockIcon, "What are your opening hours?", "bg-cobalt text-white"],
] as const;

const safeLink = (url?: string | null) => (url && /^https?:\/\//i.test(url) ? url : null);
const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/** Sources as small tiles; one opens at a time to show the passage that was used. */
function Sources({ citations, open, onOpen }: { citations: Citation[]; open: number | null; onOpen: (n: number | null) => void }) {
  const shown = citations.find((c) => c.index === open);
  const link = safeLink(shown?.sourceUrl);
  return (
    <div className="mt-4 grid gap-2">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <QuotesIcon aria-hidden weight="fill" className="size-4 text-accent" />
        {citations.length === 1 ? "1 source" : `${citations.length} sources`}
      </p>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {citations.map((c) => (
          <button
            key={c.index}
            type="button"
            aria-expanded={c.index === open}
            onClick={() => onOpen(c.index === open ? null : c.index)}
            className={`flex min-w-0 items-start gap-2.5 rounded-md p-3 text-left transition ${
              c.index === open ? "bg-accent-soft" : "bg-paper-deep hover:bg-accent-soft"
            }`}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-[5px] bg-mark font-mono text-xs font-semibold text-ink">{c.index}</span>
            <span className="min-w-0">
              <span className="line-clamp-2 text-sm font-medium leading-5">{c.title || "Untitled source"}</span>
              <span className={`block truncate text-xs ${"text-muted"}`}>
                {safeLink(c.sourceUrl) ? host(c.sourceUrl!) : c.pageNumber ? `Page ${c.pageNumber}` : "Your content"}
              </span>
            </span>
          </button>
        ))}
      </div>
      {shown ? (
        <div ref={(el) => el?.scrollIntoView({ block: "nearest" })} key={shown.index} className="rise rounded-md bg-paper-deep p-4 text-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="font-semibold">
              {shown.title || "Untitled source"}
              {shown.pageNumber ? <span className="font-normal text-white/70">, page {shown.pageNumber}</span> : null}
            </p>
            <button type="button" onClick={() => onOpen(null)} aria-label="Close source" className="rounded-md p-1 hover:bg-surface">
              <XIcon aria-hidden className="size-4" />
            </button>
          </div>
          <p className="mt-2 leading-6 text-muted">{shown.snippet}</p>
          {link ? (
            <a href={link} target="_blank" rel="noreferrer noopener" className="mt-3 inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
              <ArrowSquareOutIcon aria-hidden className="size-4" />
              Open the page
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const Glyph = copied ? CheckIcon : CopyIcon;
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text.replace(/\s*\[[\d\s,]+\]/g, ""));
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="mt-3 inline-flex items-center gap-1.5 rounded-md py-1 pr-2 text-xs font-medium text-muted hover:text-accent"
    >
      <Glyph aria-hidden weight="duotone" className="size-4" />
      {copied ? "Copied" : "Copy answer"}
    </button>
  );
}

function Bubble({ message, assistant, person, gapHref }: { message: Message; assistant: string; person: string; gapHref?: string }) {
  const [source, setSource] = useState<number | null>(null);
  if (message.role === "user") {
    return (
      <li className="flex items-end justify-end gap-3">
        <p className="max-w-[80%] whitespace-pre-wrap break-words rounded-lg rounded-br-md bg-accent px-4 py-3 text-white">{message.content}</p>
        <PixelAvatar seed={person} className="size-9 max-sm:hidden" />
      </li>
    );
  }
  const missing = message.status === "insufficient_evidence";
  return (
    <li className="flex items-start gap-3">
      <PixelAvatar seed={assistant} className="size-9 max-sm:hidden" />
      <div className={`min-w-0 max-w-[52rem] flex-1 ${missing ? "rounded-md bg-[#fdf3dc] p-4 sm:p-5" : "pt-1"}`}>
        {missing ? (
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-warn">
            <QuestionIcon aria-hidden weight="duotone" className="size-5" />
            Not covered by your content
          </p>
        ) : null}
        {message.content ? (
          <AnswerText text={message.content} known={new Set(message.citations?.map((c) => c.index))} onCite={setSource} />
        ) : (
          <div className="grid gap-2.5" role="status">
            <p className="flex items-center gap-2 text-sm text-muted">
              <CircleNotchIcon aria-hidden weight="bold" className="size-4 animate-spin text-accent" />
              Reading your content
            </p>
            <span aria-hidden className="h-3 w-4/5 rounded bg-paper-deep" />
            <span aria-hidden className="h-3 w-3/5 rounded bg-paper-deep" />
          </div>
        )}
        {missing && gapHref ? (
          <Link href={gapHref} className="mt-3 inline-flex items-center gap-2 rounded-md bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-paper-deep">
            See unanswered questions
            <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
          </Link>
        ) : null}
        {!missing && message.citations?.length ? <Sources citations={message.citations} open={source} onOpen={setSource} /> : null}
        {!missing && message.status === "answered" ? <CopyButton text={message.content} /> : null}
      </div>
    </li>
  );
}

type Props = {
  /** `/workspaces/{ws}/assistants/{id}/conversations` */
  base: string;
  conversationId?: string;
  initial?: Message[];
  readOnly?: boolean;
  onConversation?: (id: string) => void;
  /** where an uncovered question can be followed up */
  gapHref?: string;
};

export function Chat({ base, conversationId, initial = [], readOnly, onConversation, gapHref }: Props) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [away, setAway] = useState(false);
  const { user } = useSession();
  const conversation = useRef(conversationId);
  const abort = useRef<AbortController>(null);
  const log = useRef<HTMLUListElement>(null);
  /** follow new text only while the reader is already at the bottom */
  const follow = useRef(true);
  const assistant = base.split("/assistants/")[1]?.split("/")[0] ?? base;

  const toBottom = () => log.current?.scrollTo({ top: log.current.scrollHeight });

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    if (follow.current) toBottom();
  }, [messages]);

  async function send(text = draft) {
    const message = text.trim();
    if (!message || busy) return;
    const controller = new AbortController();
    abort.current = controller;
    const before = messages;
    const replyId = `reply-${before.length}`;
    let reply: Message = { id: replyId, role: "assistant", content: "" };
    const show = () => setMessages([...before, { id: `ask-${before.length}`, role: "user", content: message }, reply]);
    let done = false;
    follow.current = true;
    setDraft("");
    setError("");
    setBusy(true);
    show();
    try {
      await stream(
        `${base}/messages/stream`,
        { message, ...(conversation.current ? { conversationId: conversation.current } : {}) },
        ({ event, data }) => {
          if (event === "token") reply = { ...reply, content: reply.content + String(data.text ?? "") };
          else if (event === "final") {
            done = true;
            reply = {
              ...reply,
              content: String(data.answer),
              status: data.status as Message["status"],
              citations: data.citations as Citation[],
            };
            conversation.current = String(data.conversationId);
            onConversation?.(conversation.current);
          } else if (event === "error") throw new ApiError(String(data.message), 502);
          else return;
          show();
        },
        controller.signal,
      );
      if (!done) throw new ApiError("The answer was cut off. Ask again.", 502);
    } catch (err) {
      if (controller.signal.aborted) return;
      setMessages(before);
      setDraft(message);
      setError(err instanceof ApiError ? err.message : "The answer could not be received. Ask again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 pb-1">
      <div className="relative min-h-0 flex-1">
        <ul
          ref={log}
          aria-live="polite"
          aria-busy={busy}
          onScroll={(e) => {
            const el = e.currentTarget;
            follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
            setAway(!follow.current);
          }}
          className="flex h-full flex-col gap-5 overflow-y-auto pr-2"
        >
          {messages.length === 0 ? (
            <li className="m-auto grid w-full max-w-2xl justify-items-center gap-4 text-center">
              <Art animated seed={assistant} cols={6} rows={1} className="h-14 w-72 max-w-full rounded-md" />
              <div>
                <p className="text-2xl font-semibold">Ask it something</p>
                <p className="mt-1 text-sm text-muted">Every answer shows which part of your content it came from.</p>
              </div>
              {readOnly ? null : (
                <div className="grid w-full gap-2 sm:grid-cols-3">
                  {STARTERS.map(([Glyph, question, tone]) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => send(question)}
                      className="flex items-center gap-3 rounded-md bg-paper-deep p-3 text-left text-sm font-medium transition hover:bg-accent-soft sm:flex-col sm:items-start"
                    >
                      <span className={`grid size-9 shrink-0 place-items-center rounded-md ${tone}`}>
                        <Glyph aria-hidden weight="duotone" className="size-5" />
                      </span>
                      {question}
                    </button>
                  ))}
                </div>
              )}
            </li>
          ) : (
            messages.map((m) => <Bubble key={m.id} message={m} assistant={assistant} person={user?.id ?? ""} gapHref={gapHref} />)
          )}
        </ul>
        {away && messages.length ? (
          <button
            type="button"
            onClick={() => {
              follow.current = true;
              toBottom();
            }}
            className="rise absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-md bg-ink px-3 py-2 text-xs font-medium text-white"
          >
            <ArrowDownIcon aria-hidden weight="bold" className="size-3.5" />
            Latest
          </button>
        ) : null}
      </div>
      {error ? <Notice>{error}</Notice> : null}
      {readOnly ? (
        <Notice tone="info">This is a teammate&apos;s conversation. Start a new one to ask a question.</Notice>
      ) : (
        <form
          className="rounded-md border border-accent bg-[#dcf8bd] p-2 pl-4 text-black shadow-[0_2px_18px_-2px_rgb(8_38_29/0.22)] focus-within:border-night"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div className="flex items-end gap-3">
            <textarea
              aria-label="Your question"
              placeholder="Ask what a visitor would ask"
              rows={1}
              maxLength={LIMIT}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base text-black outline-none placeholder:text-black/60"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              aria-label="Send"
              className="grid size-11 shrink-0 place-items-center rounded-md bg-accent text-white transition enabled:hover:bg-accent-strong disabled:bg-surface disabled:text-muted"
            >
              {busy ? (
                <CircleNotchIcon aria-hidden weight="bold" className="size-5 animate-spin" />
              ) : (
                <ArrowUpIcon aria-hidden weight="bold" className="size-5" />
              )}
            </button>
          </div>
          <p className="flex justify-between gap-3 pr-1 text-xs text-black/70">
            <span className="max-sm:sr-only">Enter to send, Shift + Enter for a new line</span>
            {draft.length > LIMIT - 200 ? <span className="font-mono">{LIMIT - draft.length} left</span> : null}
          </p>
        </form>
      )}
    </div>
  );
}
