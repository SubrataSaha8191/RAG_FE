"use client";

import { ChatTeardropTextIcon, DotsThreeVerticalIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { useId, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Conversation } from "@/lib/types";

const item = "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium";

/** One saved chat in the side list; the person who started it also gets a menu to rename or delete it. */
export function ConversationItem({
  url,
  conversation: c,
  current,
  own,
  onOpen,
  onRenamed,
  onDeleted,
}: {
  url: string;
  conversation: Conversation;
  current: boolean;
  own: boolean;
  onOpen: () => void;
  onRenamed: () => void;
  onDeleted: () => void;
}) {
  const menuId = useId();
  const menu = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState("");

  async function rename() {
    const title = draft?.trim();
    setDraft(undefined);
    if (!title || title === c.title) return;
    setError("");
    try {
      await api(url, { method: "PATCH", body: { title } });
      onRenamed();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  /** The list scrolls and would cut a menu off, so it opens in the top layer beside its button. */
  function place(button: HTMLElement) {
    const at = button.getBoundingClientRect();
    const el = menu.current!;
    el.style.left = `${Math.max(8, at.right - 160)}px`;
    el.style.top = at.bottom + 100 > window.innerHeight ? `${at.top - 92}px` : `${at.bottom + 4}px`;
  }

  return (
    <li className="w-56 shrink-0 md:w-full">
      {draft === undefined ? (
        <div
          className={`group flex items-start rounded-md ${current ? "bg-white/15" : "text-white/80 hover:bg-white/10"}`}
        >
          <button
            type="button"
            onClick={onOpen}
            aria-current={current ? "true" : undefined}
            className="flex min-w-0 flex-1 items-start gap-3 rounded-md p-3 text-left text-sm"
          >
            <ChatTeardropTextIcon
              aria-hidden
              weight={current ? "fill" : "duotone"}
              className={`mt-0.5 size-5 shrink-0 ${current ? "text-signal" : ""}`}
            />
            <span className="min-w-0">
              <span className="line-clamp-1 font-medium [overflow-wrap:anywhere] md:line-clamp-2">{c.title}</span>
              <span className="block font-mono text-xs text-white/60">{formatDate(c.updatedAt)}</span>
            </span>
          </button>
          {own ? (
            <button
              type="button"
              popoverTarget={menuId}
              onClick={(e) => place(e.currentTarget)}
              aria-label={`Options for ${c.title}`}
              className="mr-1 mt-2 grid size-8 shrink-0 place-items-center rounded-md text-white/70 hover:bg-white/15 hover:text-white"
            >
              <DotsThreeVerticalIcon aria-hidden weight="bold" className="size-4" />
            </button>
          ) : null}
        </div>
      ) : (
        <input
          autoFocus
          aria-label="Chat name"
          value={draft}
          maxLength={80}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={rename}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") setDraft(undefined);
          }}
          className="min-h-11 w-full rounded-md bg-surface px-3 text-sm text-ink focus:outline-2 focus:outline-signal"
        />
      )}
      {error ? (
        <p role="alert" className="px-3 py-1 text-xs text-sun">
          {error}
        </p>
      ) : null}
      {own ? (
        <>
          <div
            ref={menu}
            id={menuId}
            popover="auto"
            className="fixed inset-auto m-0 w-40 rounded-md bg-surface p-1 text-ink shadow-[0_0_0_1px_rgb(8_38_29/0.12),0_12px_34px_-10px_rgb(8_38_29/0.45)]"
          >
            <button
              type="button"
              className={`${item} hover:bg-tone`}
              onClick={() => {
                menu.current?.hidePopover();
                setDraft(c.title);
              }}
            >
              <PencilSimpleIcon aria-hidden weight="duotone" className="size-4" />
              Rename
            </button>
            <button
              type="button"
              className={`${item} text-danger hover:bg-danger-soft`}
              onClick={() => {
                menu.current?.hidePopover();
                dialog.current?.showModal();
              }}
            >
              <TrashIcon aria-hidden weight="duotone" className="size-4" />
              Delete
            </button>
          </div>
          <ConfirmDialog
            ref={dialog}
            label="Delete chat"
            title="Delete this chat?"
            consequence={`"${c.title}" and all its messages are removed. This cannot be undone.`}
            onConfirm={async () => {
              await api(url, { method: "DELETE" });
              onDeleted();
            }}
          />
        </>
      ) : null}
    </li>
  );
}
