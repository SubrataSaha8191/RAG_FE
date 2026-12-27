"use client";

import {
  ArrowUpRightIcon,
  ChatCircleTextIcon,
  CheckSquareIcon,
  LightningIcon,
  PlusIcon,
  PowerIcon,
  RobotIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Art } from "@/components/art";
import { PixelAvatar } from "@/components/pixel";
import { ButtonLink } from "@/components/ui/button";
import { PageBanner } from "@/components/ui/banner";
import { Empty, LoadError, Loading, Tag } from "@/components/ui/feedback";
import { Pager } from "@/components/ui/pager";
import { can } from "@/lib/access";
import { useWorkspace } from "@/lib/scope";
import { useSession } from "@/lib/session";
import type { Assistant, Page } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

const ROLE = { OWNER: "an owner", ADMIN: "an admin", EDITOR: "an editor", VIEWER: "a viewer" };

export default function Assistants() {
  const workspace = useWorkspace();
  const { user } = useSession();
  const [page, setPage] = useState(1);
  const { data, error, reload } = useResource<Page<Assistant>>(`/workspaces/${workspace.id}/assistants?page=${page}`);
  const add = can.manageContent(workspace.role) ? (
    <ButtonLink href={`/w/${workspace.id}/new-assistant`} variant="secondary">
      <PlusIcon aria-hidden weight="bold" className="size-4" />
      New assistant
    </ButtonLink>
  ) : null;
  const total = data?.pagination?.total ?? data?.items.length ?? 0;
  // how many are off is only known when every assistant is on this page
  const off = (data?.pagination?.totalPages ?? 1) === 1 ? (data?.items.filter((a) => a.status !== "ACTIVE").length ?? 0) : 0;
  const summary = total
    ? `${workspace.name} has ${total} ${total === 1 ? "assistant" : "assistants"}${off ? `, ${off} switched off` : ""}. You are ${ROLE[workspace.role]} here.`
    : `The assistants of ${workspace.name}. Each one answers from its own content.`;

  return (
    <>
      <PageBanner
        seed={`${workspace.id}-welcome`}
        icon={RobotIcon}
        title={`Hello, ${user?.name.split(" ")[0] ?? ""}`}
        description={summary}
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
        <div>
          <ul className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {data.items.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/w/${workspace.id}/a/${a.id}/knowledge`}
                  className="group flex h-full flex-col rounded-lg bg-tone transition duration-300 hover:bg-field"
                >
                  <span className="relative block p-2">
                    <Art seed={a.id} cols={6} rows={2} className="h-28 w-full rounded-md" />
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
            {add ? (
              <li>
                <Link
                  href={`/w/${workspace.id}/new-assistant`}
                  className="group flex h-full min-h-64 flex-col items-center justify-center gap-4 rounded-lg bg-tone p-6 text-center transition duration-300 hover:bg-accent-soft"
                >
                  <span className="grid size-16 place-items-center rounded-md bg-night text-signal">
                    <PlusIcon aria-hidden weight="bold" className="size-7" />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold">New assistant</span>
                    <span className="mt-1 block text-sm text-muted">For another subject or another audience.</span>
                  </span>
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}
      <Pager page={data?.pagination} onPage={setPage} />
    </>
  );
}
