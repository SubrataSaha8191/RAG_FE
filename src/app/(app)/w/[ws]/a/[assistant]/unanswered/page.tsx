"use client";

import {
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  CheckIcon,
  PlusIcon,
  ProhibitIcon,
  QuestionIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Empty, LoadError, Loading, Notice } from "@/components/ui/feedback";
import { Card } from "@/components/ui/page";
import { Pager } from "@/components/ui/pager";
import { can } from "@/lib/access";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useAssistant, useWorkspace } from "@/lib/scope";
import type { Page, Question, QuestionStatus } from "@/lib/types";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";

const VIEWS = [
  ["OPEN", "To answer", QuestionIcon, "No questions waiting", "When your assistant cannot answer a question from its content, it appears here."],
  ["RESOLVED", "Answered", CheckCircleIcon, "Nothing marked as answered", "Questions you have added content for are kept here."],
  ["DISMISSED", "Dismissed", ProhibitIcon, "Nothing dismissed", "Questions your assistant does not need to answer are kept here."],
] as const;

/** The assistant reports a repeat on the 10th, 50th and 250th time, so the figure is a floor. */
const asked = (times: number) => (times > 1 ? `Asked ${times}+ times, last` : "Last asked");

export default function Unanswered() {
  const workspace = useWorkspace();
  const { assistant } = useAssistant();
  const [status, setStatus] = useState<QuestionStatus>("OPEN");
  const [page, setPage] = useState(1);
  const base = `/workspaces/${workspace.id}/assistants/${assistant.id}/unanswered`;
  const { data, error, reload } = useResource<Page<Question>>(`${base}?status=${status}&page=${page}`);
  const action = useSubmit();
  const manage = can.manageContent(workspace.role);
  const [, , icon, emptyTitle, emptyText] = VIEWS.find(([value]) => value === status)!;

  const move = (id: string, to: QuestionStatus) =>
    action.submit(async () => {
      await api(`${base}/${id}`, { method: "PATCH", body: { status: to } });
      if (data?.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
    });

  const addAnswer = (q: Question) =>
    `/w/${workspace.id}/a/${assistant.id}/knowledge/add?${new URLSearchParams({ gap: q.id, question: q.question })}`;

  return (
    <Card
      icon={QuestionIcon}
      title="Unanswered questions"
      description="What people asked that your content did not cover."
      action={
      <div role="group" aria-label="Show" className="flex flex-wrap gap-1">
        {VIEWS.map(([value, label]) => (
          <Button
            key={value}
            variant={value === status ? "primary" : "secondary"}
            aria-pressed={value === status}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      }
    >
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {action.error ? <Notice>{action.error}</Notice> : null}
      {!data ? (
        error ? null : <Loading />
      ) : !data.items.length ? (
        <div className="*:rounded-md *:bg-surface">
          <Empty icon={icon} title={emptyTitle}>
            {emptyText}
          </Empty>
        </div>
      ) : (
          <ul className="grid gap-1">
            {data.items.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface p-4">
                <div className="flex min-w-0 flex-1 basis-72 items-start gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-md bg-sun text-night">
                    <QuestionIcon aria-hidden weight="duotone" className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium [overflow-wrap:anywhere]">{q.question}</p>
                    <p className="text-sm text-muted">
                      {asked(q.occurrences)} {formatDate(q.lastSeenAt)}
                    </p>
                  </div>
                </div>
                {manage ? (
                  <div className="flex flex-wrap justify-end gap-1">
                    {status === "OPEN" ? (
                      <>
                        {assistant.status === "ACTIVE" ? (
                          <ButtonLink href={addAnswer(q)}>
                            <PlusIcon aria-hidden weight="bold" className="size-4" />
                            Add the answer
                          </ButtonLink>
                        ) : null}
                        <Button variant="quiet" disabled={action.busy} onClick={() => move(q.id, "RESOLVED")}>
                          <CheckIcon aria-hidden weight="bold" className="size-4" />
                          Mark answered
                        </Button>
                        <Button variant="quiet" disabled={action.busy} onClick={() => move(q.id, "DISMISSED")}>
                          <ProhibitIcon aria-hidden weight="bold" className="size-4" />
                          Dismiss
                        </Button>
                      </>
                    ) : (
                      <Button variant="quiet" disabled={action.busy} onClick={() => move(q.id, "OPEN")}>
                        <ArrowCounterClockwiseIcon aria-hidden weight="bold" className="size-4" />
                        Move back
                      </Button>
                    )}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
      )}
      <Pager page={data?.pagination} onPage={setPage} />
    </Card>
  );
}
