"use client";

import { BooksIcon, ChatCircleTextIcon, QuestionIcon, SlidersHorizontalIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { PixelAvatar } from "@/components/pixel";
import { LoadError, Loading, Notice } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page";
import { AssistantContext, useWorkspace } from "@/lib/scope";
import type { Assistant } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

const TABS = [
  ["knowledge", "Knowledge", BooksIcon],
  ["chat", "Test chat", ChatCircleTextIcon],
  ["unanswered", "Unanswered", QuestionIcon],
  ["settings", "Settings", SlidersHorizontalIcon],
] as const;

export default function AssistantLayout({ children }: { children: React.ReactNode }) {
  const { assistant: id } = useParams<{ assistant: string }>();
  const workspace = useWorkspace();
  const path = usePathname();
  const { data, error, reload } = useResource<Assistant>(`/workspaces/${workspace.id}/assistants/${id}`);
  const root = `/w/${workspace.id}/a/${id}`;

  if (!data) return error ? <LoadError error={error} onRetry={reload} /> : <Loading />;
  return (
    <AssistantContext value={{ assistant: data, reload }}>
      <PageHeader
        media={<PixelAvatar seed={data.id} className="size-14" />}
        title={data.name}
        description={data.mode === "AGENTIC_RAG" ? "Answers and takes actions" : "Answers questions"}
        back={{ href: `/w/${workspace.id}`, label: "Assistants" }}
      />
      <nav aria-label="Assistant" className="mb-6 grid grid-cols-4 gap-1 rounded-xl bg-tone p-1 sm:inline-grid">
        {TABS.map(([slug, label, Glyph]) => {
          const active = path.startsWith(`${root}/${slug}`);
          return (
            <Link
              key={slug}
              href={`${root}/${slug}`}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 flex-col items-center justify-center gap-1 whitespace-nowrap rounded-lg px-1 py-2 text-xs sm:text-sm sm:flex-row sm:gap-2 sm:px-6 ${
                active ? "bg-accent-soft font-medium text-accent-strong" : "text-muted hover:bg-field hover:text-ink"
              }`}
            >
              <Glyph aria-hidden weight="duotone" className="size-5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
      {data.status === "DISABLED" ? (
        <div className="mb-4">
          <Notice tone="warn">This assistant is switched off. It cannot take questions or new content.</Notice>
        </div>
      ) : null}
      {children}
    </AssistantContext>
  );
}
