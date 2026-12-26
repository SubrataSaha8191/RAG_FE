"use client";

import {
  ArrowsClockwiseIcon,
  BooksIcon,
  CheckSquareIcon,
  GearSixIcon,
  PlusIcon,
  StackIcon,
  WarningOctagonIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { Empty, LoadError, Loading, Notice, StatusBadge } from "@/components/ui/feedback";
import { card, Stats } from "@/components/ui/page";
import { Pager } from "@/components/ui/pager";
import { can } from "@/lib/access";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useAssistant, useWorkspace } from "@/lib/scope";
import { isWorking, typeIcon, typeTone, typeTitle } from "@/lib/sources";
import type { Page, Source } from "@/lib/types";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";

const anyWorking = (page: Page<Source>) => page.items.some(isWorking);

export default function Knowledge() {
  const workspace = useWorkspace();
  const { assistant } = useAssistant();
  const [page, setPage] = useState(1);
  const base = `/workspaces/${workspace.id}/assistants/${assistant.id}/sources`;
  const { data, error, reload } = useResource<Page<Source>>(`${base}?page=${page}`, anyWorking);
  const action = useSubmit();
  const manage = can.manageContent(workspace.role);
  const add =
    manage && assistant.status === "ACTIVE" ? (
      <ButtonLink href={`/w/${workspace.id}/a/${assistant.id}/knowledge/add`}>
        <PlusIcon aria-hidden weight="bold" className="size-4" />
        Add content
      </ButtonLink>
    ) : null;

  if (!data) return error ? <LoadError error={error} onRetry={reload} /> : <Loading />;
  if (!data.items.length) {
    return (
      <Empty icon={BooksIcon} title="Nothing to answer from yet" action={add}>
        Upload a file, paste text or point to a web page.
      </Empty>
    );
  }
  // per-status figures are only shown when every source is on this page
  const count = (...statuses: Source["status"][]) =>
    (data.pagination?.totalPages ?? 1) === 1 ? data.items.filter((s) => statuses.includes(s.status)).length : "—";

  return (
    <div className="grid gap-4">
      <Stats
        items={[
          { label: "Sources", value: data.pagination?.total ?? data.items.length, icon: StackIcon },
          { label: "Ready", value: count("READY"), icon: CheckSquareIcon },
          { label: "Processing", value: count("QUEUED", "PROCESSING"), icon: GearSixIcon },
          { label: "Failed", value: count("FAILED"), icon: WarningOctagonIcon },
        ]}
      />
      <div className="flex justify-end">{add}</div>
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {action.error ? <Notice>{action.error}</Notice> : null}
      <div className={`${card} p-2`}>
        <div aria-hidden className="hidden grid-cols-[1fr_9rem_13rem] gap-x-4 px-3 py-2 text-sm text-muted sm:grid">
          <span>Source</span>
          <span>Status</span>
          <span className="text-right">{manage ? "Actions" : ""}</span>
        </div>
        <ul className="grid gap-1">
        {data.items.map((s) => {
          const Icon = typeIcon(s.type);
          return (
          <li key={s.id} className="rounded-xl bg-surface grid gap-x-4 gap-y-3 p-4 sm:grid-cols-[1fr_9rem_13rem] sm:items-center sm:px-3">
            <div className="flex min-w-0 items-start gap-3.5">
              <span className={`grid size-11 shrink-0 place-items-center rounded-lg ${typeTone(s.type)}`}>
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
    </div>
  );
}
