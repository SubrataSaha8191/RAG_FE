"use client";

import { ChatsIcon, ChatTeardropTextIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Chat } from "@/components/chat";
import { Button } from "@/components/ui/button";
import { LoadError, Loading, Notice } from "@/components/ui/feedback";
import { formatDate } from "@/lib/format";
import { useAssistant, useWorkspace } from "@/lib/scope";
import { useSession } from "@/lib/session";
import type { Conversation, Message, Page } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

type Detail = Conversation & { messages: Message[] };

function Saved({ base, id }: { base: string; id: string }) {
  const { user } = useSession();
  const { data, error, reload } = useResource<Detail>(`${base}/${id}/messages`);
  if (!data) return error ? <LoadError error={error} onRetry={reload} /> : <Loading />;
  return <Chat base={base} conversationId={id} initial={data.messages} readOnly={data.userId !== user?.id} />;
}

export default function TestChat() {
  const workspace = useWorkspace();
  const { assistant } = useAssistant();
  const base = `/workspaces/${workspace.id}/assistants/${assistant.id}/conversations`;
  const list = useResource<Page<Conversation>>(`${base}?limit=50`);
  // `opened` changes only on a user's choice, so a new chat is not remounted when its first answer gets an id
  const [opened, setOpened] = useState<{ id?: string; key: number }>({ key: 0 });
  const [current, setCurrent] = useState<string>();
  const open = (id?: string) => {
    setOpened((o) => ({ id, key: o.key + 1 }));
    setCurrent(id);
  };

  if (assistant.status !== "ACTIVE") return <Notice tone="info">Switch the assistant on to test it.</Notice>;
  return (
    <div className="grid gap-3 md:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col rounded-2xl bg-tone p-2">
        <div className="flex items-center justify-between gap-2 p-1 pb-2">
          <p className="flex items-center gap-2 text-sm font-medium">
            <ChatsIcon aria-hidden weight="duotone" className="size-5 text-accent" />
            Conversations
          </p>
          <Button variant="secondary" onClick={() => open()}>
            <PlusIcon aria-hidden weight="bold" className="size-4" />
            New chat
          </Button>
        </div>
        {list.error ? <LoadError error={list.error} onRetry={list.reload} /> : null}
        <ul className="flex gap-1 overflow-x-auto md:max-h-[55dvh] md:flex-col md:overflow-y-auto">
          {list.data?.items.map((c) => (
            <li key={c.id} className="shrink-0 md:shrink">
              <button
                type="button"
                onClick={() => open(c.id)}
                aria-current={c.id === current ? "true" : undefined}
                className={`flex w-52 items-start gap-2.5 rounded-lg px-3 py-3 text-left text-sm md:w-full ${
                  c.id === current ? "bg-accent-soft font-medium" : "hover:bg-field"
                }`}
              >
                <ChatTeardropTextIcon aria-hidden weight="duotone" className="size-5 shrink-0 text-muted" />
                <span className="min-w-0">
                  <span className="block truncate">{c.title}</span>
                  <span className="block font-mono text-xs font-normal text-muted">{formatDate(c.updatedAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <div className="h-[65dvh] min-h-96 rounded-2xl bg-tone p-4">
        {opened.id ? (
          <Saved key={opened.key} base={base} id={opened.id} />
        ) : (
          <Chat
            key={opened.key}
            base={base}
            onConversation={(id) => {
              setCurrent(id);
              list.reload();
            }}
          />
        )}
      </div>
    </div>
  );
}
