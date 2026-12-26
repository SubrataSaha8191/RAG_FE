"use client";

import {
  ArrowUpRightIcon,
  ChatCircleTextIcon,
  CheckSquareIcon,
  LightningIcon,
  PlusIcon,
  PowerIcon,
  RobotIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Art } from "@/components/art";
import { PixelAvatar } from "@/components/pixel";
import { ButtonLink } from "@/components/ui/button";
import { Empty, LoadError, Loading, Tag } from "@/components/ui/feedback";
import { PageHeader, Stats } from "@/components/ui/page";
import { Pager } from "@/components/ui/pager";
import { can } from "@/lib/access";
import { useWorkspace } from "@/lib/scope";
import type { Assistant, Page } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

const ROLE = { OWNER: "Owner", ADMIN: "Admin", EDITOR: "Editor", VIEWER: "Viewer" };

export default function Assistants() {
  const workspace = useWorkspace();
  const [page, setPage] = useState(1);
  const { data, error, reload } = useResource<Page<Assistant>>(`/workspaces/${workspace.id}/assistants?page=${page}`);
  const add = can.manageContent(workspace.role) ? (
    <ButtonLink href={`/w/${workspace.id}/new-assistant`}>
      <PlusIcon aria-hidden weight="bold" className="size-4" />
      New assistant
    </ButtonLink>
  ) : null;
  // "switched on" is only counted when every assistant is on this page
  const complete = data && (data.pagination?.totalPages ?? 1) === 1;

  return (
    <>
      <PageHeader
        icon={RobotIcon}
        title="Assistants"
        description="Each one answers from its own content."
        action={data?.items.length ? add : null}
      />
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {!data && !error ? <Loading /> : null}
      {data && !data.items.length ? (
        <Empty icon={RobotIcon} title="No assistants yet" action={add}>
          An assistant answers questions from the content you give it.
        </Empty>
      ) : null}
      {data?.items.length ? (
        <div className="grid gap-6">
          <Stats
            items={[
              { label: "Assistants", value: data.pagination?.total ?? data.items.length, icon: RobotIcon },
              {
                label: "Switched on",
                value: complete ? data.items.filter((a) => a.status === "ACTIVE").length : "—",
                icon: PowerIcon,
              },
              { label: "Agent actions", value: workspace.serviceMode === "AGENTIC_RAG" ? "On" : "Off", icon: LightningIcon },
              { label: "Your role", value: ROLE[workspace.role], icon: ShieldCheckIcon },
            ]}
          />
          <ul className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/w/${workspace.id}/a/${a.id}/knowledge`}
                  className="group flex h-full flex-col rounded-2xl bg-tone transition duration-300 hover:-translate-y-1 hover:bg-field"
                >
                  <span className="relative block p-2">
                    <Art seed={a.id} cols={6} rows={2} className="h-28 w-full rounded-xl" />
                  </span>
                  <span className="flex items-center justify-between px-5 pt-2">
                    <PixelAvatar seed={a.id} className="size-14" />
                    <ArrowUpRightIcon aria-hidden weight="bold" className="size-5 text-muted group-hover:text-accent" />
                  </span>
                  <span className="block flex-1 p-5">
                    <span className="block truncate text-lg font-semibold">{a.name}</span>
                    <span className="mt-1 flex items-center gap-2 text-sm text-muted">
                      {a.mode === "AGENTIC_RAG" ? (
                        <LightningIcon aria-hidden weight="duotone" className="size-4" />
                      ) : (
                        <ChatCircleTextIcon aria-hidden weight="duotone" className="size-4" />
                      )}
                      {a.mode === "AGENTIC_RAG" ? "Answers and takes actions" : "Answers questions"}
                    </span>
                  </span>
                  <span className="flex items-center justify-between px-5 pb-4">
                    {a.status === "ACTIVE" ? (
                      <Tag icon={CheckSquareIcon} tone="bg-accent-soft text-accent-strong">
                        Switched on
                      </Tag>
                    ) : (
                      <Tag icon={PowerIcon} tone="bg-warn-soft text-warn">
                        Switched off
                      </Tag>
                    )}
                    <span className="text-sm font-medium group-hover:text-accent">Open</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <Pager page={data?.pagination} onPage={setPage} />
    </>
  );
}
