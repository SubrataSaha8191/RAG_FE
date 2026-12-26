"use client";

import {
  ArrowSquareOutIcon,
  ChatCircleTextIcon,
  CircleNotchIcon,
  PaperPlaneRightIcon,
  QuestionIcon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { ApiError, stream } from "@/lib/api";
import type { Citation, Message } from "@/lib/types";

const safeLink = (url?: string | null) => (url && /^https?:\/\//i.test(url) ? url : null);

function Sources({ citations, id }: { citations: Citation[]; id: string }) {
  return (
    <ol className="mt-3 grid gap-2" aria-label="Sources">
      {citations.map((c) => (
        <li key={c.index} id={`${id}-${c.index}`} className="rounded-xl bg-tone p-3 text-sm target:bg-mark">
          <p className="font-medium">
            <span className="mr-2 rounded-sm bg-mark px-1.5 py-0.5 font-mono text-xs font-semibold">{c.index}</span>
            {c.title || "Untitled source"}
            {c.pageNumber ? <span className="font-normal text-muted">, page {c.pageNumber}</span> : null}
          </p>
          <p className="mt-1 line-clamp-3 text-muted">{c.snippet}</p>
          {safeLink(c.sourceUrl) ? (
            <a
              href={safeLink(c.sourceUrl)!}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-1 inline-flex items-center gap-1.5 text-accent hover:underline"
            >
              <ArrowSquareOutIcon aria-hidden className="size-4" />
              Open the page
            </a>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** Turns [1] in an answer into a link to that source. */
function Answer({ message }: { message: Message }) {
  const known = new Set(message.citations?.map((c) => c.index));
  return (
    <p className="whitespace-pre-wrap break-words leading-7">
      {message.content.split(/(\[\d+\])/g).map((part, i) => {
        const n = Number(/^\[(\d+)\]$/.exec(part)?.[1]);
        return known.has(n) ? (
          <a key={i} href={`#${message.id}-${n}`} aria-label={`Source ${n}`} className="mx-0.5 align-super text-xs">
            <span className="rounded-sm bg-mark px-1 py-0.5 font-mono font-semibold">{n}</span>
          </a>
        ) : (
          part
        );
      })}
    </p>
  );
}

function Bubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <li className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-xl bg-accent px-4 py-2.5 text-white">
        {message.content}
      </li>
    );
  }
  return (
    <li className="max-w-[92%] rise rounded-xl bg-surface px-4 py-3.5">
      {message.status === "insufficient_evidence" ? (
        <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-warn">
          <QuestionIcon aria-hidden weight="duotone" className="size-4" />
          Not covered by your content
        </p>
      ) : null}
      {message.content ? <Answer message={message} /> : <p className="flex items-center gap-2 text-muted">
          <CircleNotchIcon aria-hidden weight="bold" className="size-4 animate-spin text-accent" />
          Looking it up
        </p>}
      {message.citations?.length ? <Sources citations={message.citations} id={message.id} /> : null}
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
};

export function Chat({ base, conversationId, initial = [], readOnly, onConversation }: Props) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const conversation = useRef(conversationId);
  const abort = useRef<AbortController>(null);
  const log = useRef<HTMLUListElement>(null);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages]);

  async function send() {
    const message = draft.trim();
    if (!message || busy) return;
    const controller = new AbortController();
    abort.current = controller;
    const before = messages;
    const replyId = `reply-${before.length}`;
    let reply: Message = { id: replyId, role: "assistant", content: "" };
    const show = () => setMessages([...before, { id: `ask-${before.length}`, role: "user", content: message }, reply]);
    let done = false;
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
    <div className="flex h-full min-h-0 flex-col gap-3">
      <ul ref={log} aria-live="polite" aria-busy={busy} className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {messages.length === 0 ? (
          <li className="m-auto max-w-sm text-center text-sm text-muted">
            <span className="mx-auto mb-4 grid size-14 place-items-center rounded-xl bg-accent-soft text-accent">
              <ChatCircleTextIcon aria-hidden weight="duotone" className="size-7" />
            </span>
            Ask something your content should answer. Then ask something it should not.
          </li>
        ) : (
          messages.map((m) => <Bubble key={m.id} message={m} />)
        )}
      </ul>
      {error ? <Notice>{error}</Notice> : null}
      {readOnly ? (
        <Notice tone="info">This is a teammate&apos;s conversation. Start a new one to ask a question.</Notice>
      ) : (
        <form
          className="flex items-end gap-2 rounded-xl bg-field p-2 has-focus-visible:outline-2 has-focus-visible:outline-accent"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            aria-label="Your question"
            placeholder="Ask a question"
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
            className="field-sizing-content max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-base outline-none sm:text-sm"
          />
          <Button type="submit" busy={busy} disabled={!draft.trim()} aria-label="Send">
            <PaperPlaneRightIcon aria-hidden weight="fill" className="size-4" />
          </Button>
        </form>
      )}
    </div>
  );
}
