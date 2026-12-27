"use client";

import {
  ArrowsClockwiseIcon,
  BooksIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { Empty, LoadError, Loading, Notice, StatusBadge } from "@/components/ui/feedback";
import { card, Card, split } from "@/components/ui/page";
import { Pager } from "@/components/ui/pager";
import { can } from "@/lib/access";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useAssistant, useWorkspace } from "@/lib/scope";
import { isWorking, SOURCE_TYPES, typeIcon, typeTone, typeTitle } from "@/lib/sources";
import type { Page, Source } from "@/lib/types";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";

const anyWorking = (page: Page<Source>) => page.items.some(isWorking);

/** Starts adding content with the kind already chosen. */
function AddByType({ root }: { root: string }) {
  return (
    <aside className={`${card} p-3`}>
      <h2 className="px-2 pb-2 font-semibold">Add by type</h2>
      <ul className="grid gap-1">
        {SOURCE_TYPES.map((t) => (
          <li key={t.type}>
            <Link href={`${root}/knowledge/add?type=${t.type}`} className="group flex items-center gap-3 rounded-md bg-surface p-2 hover:bg-field">
              <span className={`grid size-9 shrink-0 place-items-center rounded-md ${typeTone(t.type)}`}>
                <t.icon aria-hidden weight="duotone" className="size-5" />
              </span>
              <span className="min-w-0 flex-1 text-sm font-medium">{t.title}</span>
              <PlusIcon aria-hidden weight="bold" className="size-4 text-muted group-hover:text-accent" />
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default function Knowledge() {
  const workspace = useWorkspace();
  const { assistant } = useAssistant();
  const [page, setPage] = useState(1);
  const base = `/workspaces/${workspace.id}/assistants/${assistant.id}/sources`;
  const { data, error, reload } = useResource<Page<Source>>(`${base}?page=${page}`, anyWorking);
  const action = useSubmit();
  const manage = can.manageContent(workspace.role);
  const root = `/w/${workspace.id}/a/${assistant.id}`;
  const canAdd = manage && assistant.status === "ACTIVE";
  const side = canAdd ? <AddByType root={root} /> : null;
  const add =
    canAdd ? (
      <ButtonLink href={`${root}/knowledge/add`}>
        <PlusIcon aria-hidden weight="bold" className="size-4" />
        Add content
      </ButtonLink>
    ) : null;

  if (!data) return error ? <LoadError error={error} onRetry={reload} /> : <Loading />;
  if (!data.items.length) {
    return (
      <div className={split}>
        <Empty icon={BooksIcon} title="Nothing to answer from yet" action={add}>
          Upload a file, paste text or point to a web page.
        </Empty>
        {side}
      </div>
    );
  }
  const total = data.pagination?.total ?? data.items.length;
  // the breakdown is only known when every source is on this page
  const states = (data.pagination?.totalPages ?? 1) === 1
    ? ([["ready", ["READY"]], ["processing", ["QUEUED", "PROCESSING"]], ["failed", ["FAILED"]]] as const)
        .map(([word, list]) => [word, data.items.filter((s) => (list as readonly string[]).includes(s.status)).length] as const)
        .filter(([, n]) => n)
        .map(([word, n]) => `${n} ${word}`)
    : [];
  const summary = `${total} ${total === 1 ? "source" : "sources"}${states.length ? `: ${states.join(", ")}` : ""}`;

  return (
    <div className="grid gap-5">
      <div className={split}>
      <Card icon={BooksIcon} title="Your content" description={summary} action={add}>
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {action.error ? <Notice>{action.error}</Notice> : null}
      <div>
        <div aria-hidden className="hidden grid-cols-[1fr_9rem_13rem] gap-x-4 px-3 pb-2 text-sm text-muted sm:grid">
          <span>Source</span>
          <span>Status</span>
          <span className="text-right">{manage ? "Actions" : ""}</span>
        </div>
        <ul className="grid gap-1">
        {data.items.map((s) => {
          const Icon = typeIcon(s.type);
          return (
          <li key={s.id} className="rounded-md bg-surface grid gap-x-4 gap-y-3 p-4 sm:grid-cols-[1fr_9rem_13rem] sm:items-center sm:px-3">
            <div className="flex min-w-0 items-start gap-3.5">
              <span className={`grid size-11 shrink-0 place-items-center rounded-md ${typeTone(s.type)}`}>
                <Icon aria-hidden weight="duotone" className="size-6" />
              </span>
              <div className="min-w-0">
              <p className="truncate font-medium">{s.name}</p>
              <p className="text-sm text-muted">
                {typeTitle(s.type)}, added {formatDate(s.createdAt)}
              </p>
              {s.status === "FAILED" && s.error ? <p className="mt-1 text-sm text-danger">{s.error}</p> : null}
              </div>
            </div>
            <div className="pl-[3.375rem] sm:pl-0">
              <StatusBadge status={s.status} />
            </div>
            {manage ? (
              <div className="flex justify-end gap-1">
                {s.status === "FAILED" || s.status === "READY" ? (
                  <Button
                    variant="quiet"
                    disabled={action.busy || assistant.status !== "ACTIVE"}
                    onClick={() =>
                      action.submit(async () => {
                        await api(`${base}/${s.id}/sync`, { method: "POST" });
                        reload();
                      })
                    }
                  >
                    <ArrowsClockwiseIcon aria-hidden weight="bold" className="size-4" />
                    {s.status === "READY" ? "Re-read" : "Retry"}
                  </Button>
                ) : null}
                {isWorking(s) ? null : (
                  <ConfirmButton
                    label="Delete"
                    title={`Delete “${s.name}”?`}
                    consequence="The assistant stops answering from it straight away. This cannot be undone."
                    onConfirm={async () => {
                      await api(`${base}/${s.id}`, { method: "DELETE" });
                      if (data.items.length === 1 && page > 1) setPage(page - 1);
                      else reload();
                    }}
                  />
                )}
              </div>
            ) : null}
          </li>
          );
        })}
        </ul>
      </div>
      <Pager page={data.pagination} onPage={setPage} />
      </Card>
      {side}
      </div>
    </div>
  );
}
