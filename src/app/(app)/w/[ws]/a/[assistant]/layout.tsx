"use client";

import { CheckSquareIcon, PowerIcon } from "@phosphor-icons/react";
import { useParams, usePathname } from "next/navigation";
import { AssistantHeader } from "@/components/assistant-header";
import { PixelAvatar } from "@/components/pixel";
import { LoadError, Loading, Notice, Tag } from "@/components/ui/feedback";
import { AssistantContext, useWorkspace } from "@/lib/scope";
import type { Assistant, Page, Question } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

export default function AssistantLayout({ children }: { children: React.ReactNode }) {
  const { assistant: id } = useParams<{ assistant: string }>();
  const workspace = useWorkspace();
  const path = usePathname();
  const { data, error, reload } = useResource<Assistant>(`/workspaces/${workspace.id}/assistants/${id}`);
  const root = `/w/${workspace.id}/a/${id}`;

  const open = useResource<Page<Question>>(`/workspaces/${workspace.id}/assistants/${id}/unanswered?limit=1`);
  const waiting = open.data?.pagination?.total;
  if (!data) return error ? <LoadError error={error} onRetry={reload} /> : <Loading />;
  const compact = path.startsWith(`${root}/chat`);
  return (
    <AssistantContext value={{ assistant: data, reload }}>
      <AssistantHeader
        root={root}
        path={path}
        waiting={waiting}
        compact={compact}
        media={<PixelAvatar seed={data.id} className="size-12 shrink-0" />}
        back={{ href: `/w/${workspace.id}`, label: "Assistants" }}
        title={data.name}
        description={
          <span className="flex flex-wrap items-center gap-3">
            {data.mode === "AGENTIC_RAG" ? "Answers and takes actions" : "Answers questions"}
            {data.status === "ACTIVE" ? (
              <Tag icon={CheckSquareIcon} tone="bg-signal text-night">
                Switched on
              </Tag>
            ) : (
              <Tag icon={PowerIcon} tone="bg-sun text-night">
                Switched off
              </Tag>
            )}
          </span>
        }
      />
      {data.status === "DISABLED" ? (
        <div className="mb-4">
          <Notice tone="warn">This assistant is switched off. It cannot take questions or new content.</Notice>
        </div>
      ) : null}
      {children}
    </AssistantContext>
  );
}
