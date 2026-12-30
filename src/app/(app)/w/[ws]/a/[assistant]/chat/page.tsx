"use client";

import { ChatsIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Chat } from "@/components/chat";
import { ConversationItem } from "@/components/conversation-item";
import { LoadError, Loading, Notice } from "@/components/ui/feedback";
import { useAssistant, useWorkspace } from "@/lib/scope";
import { useSession } from "@/lib/session";
import type { Conversation, Message, Page } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

type Detail = Conversation & { messages: Message[] };

function Saved({ base, id, gapHref }: { base: string; id: string; gapHref: string }) {
  const { user } = useSession();
  const { data, error, reload } = useResource<Detail>(`${base}/${id}/messages`);
  if (!data) return error ? <LoadError error={error} onRetry={reload} /> : <Loading />;
  return <Chat base={base} conversationId={id} initial={data.messages} readOnly={data.userId !== user?.id} gapHref={gapHref} />;
}

export default function TestChat() {
  const workspace = useWorkspace();
  const { assistant } = useAssistant();
  const { user } = useSession();
  const base = `/workspaces/${workspace.id}/assistants/${assistant.id}/conversations`;
  const gapHref = `/w/${workspace.id}/a/${assistant.id}/unanswered`;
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
    // the whole window fills what is left of the screen
    <div className="flex h-[calc(100dvh-17.25rem)] min-h-96 flex-col xl:h-[calc(100dvh-14.5rem)] overflow-hidden rounded-lg bg-surface shadow-[0_0_0_1px_rgb(8_38_29/0.12),0_12px_34px_-14px_rgb(8_38_29/0.28)] md:grid md:grid-cols-[18rem_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
      <aside className="flex min-h-0 min-w-0 flex-col gap-3 bg-night p-3 text-white">
        <button
          type="button"
          onClick={() => open()}
          className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-signal text-sm font-semibold text-night transition hover:brightness-95"
        >
          <PlusIcon aria-hidden weight="bold" className="size-4" />
          New chat
        </button>
        <p className="hidden items-center gap-2 px-1 text-xs text-white/70 md:flex">
          <ChatsIcon aria-hidden weight="duotone" className="size-4" />
          Conversations
        </p>
        {list.error ? <LoadError error={list.error} onRetry={list.reload} /> : null}
        {list.data?.items.length === 0 ? <p className="hidden px-1 text-sm text-white/60 md:block">Your test chats will be listed here.</p> : null}
        <ul className="flex min-h-0 gap-1 overflow-x-auto md:flex-col md:overflow-y-auto">
          {list.data?.items.map((c) => (
            <ConversationItem
              key={c.id}
              url={`${base}/${c.id}`}
              conversation={c}
              current={c.id === current}
              own={c.userId === user?.id}
              onOpen={() => open(c.id)}
              onRenamed={list.reload}
              onDeleted={() => {
                if (c.id === current) open();
                list.reload();
              }}
            />
          ))}
        </ul>
      </aside>
      <div className="min-h-0 min-w-0 flex-1 p-3 sm:p-4">
        {opened.id ? (
          <Saved key={opened.key} base={base} id={opened.id} gapHref={gapHref} />
        ) : (
          <Chat
            key={opened.key}
            base={base}
            gapHref={gapHref}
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
