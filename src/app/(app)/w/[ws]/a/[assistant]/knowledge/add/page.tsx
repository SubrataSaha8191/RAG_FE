"use client";

import { CheckIcon, ListChecksIcon, TextAlignLeftIcon, WarningIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { use } from "react";
import { AddSource } from "@/components/add-source";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { can } from "@/lib/access";
import { api } from "@/lib/api";
import { SOURCE_TYPES } from "@/lib/sources";
import { split } from "@/components/ui/page";
import { useAssistant, useWorkspace } from "@/lib/scope";
import { useSubmit } from "@/lib/use-submit";

const TIPS = [
  [TextAlignLeftIcon, "Say it in full", "“Returns are accepted for 30 days” works better than “30 days”.", "bg-signal text-night"],
  [ListChecksIcon, "One subject per source", "Separate returns, delivery and pricing, so each answer cites the right one.", "bg-sun text-night"],
  [WarningIcon, "Only what may be shared", "Anyone who can ask the assistant can be told what is in here.", "bg-coral text-night"],
] as const;

export default function AddContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const workspace = useWorkspace();
  const { assistant } = useAssistant();
  const router = useRouter();
  const action = useSubmit();
  // set when this was opened from an unanswered question
  const { gap, question, type } = use(searchParams);
  const chosen = SOURCE_TYPES.find((s) => s.type === type)?.type;
  const answering = typeof gap === "string" && typeof question === "string" ? { gap, question } : null;
  const root = `/w/${workspace.id}/a/${assistant.id}`;
  const back = `${root}/${answering ? "unanswered" : "knowledge"}`;

  if (!can.manageContent(workspace.role)) return <Notice tone="info">Your role can view content, not add it.</Notice>;
  if (assistant.status !== "ACTIVE") return null;
  return (
    <div className={split}>
    <div className="grid min-w-0 gap-4">
      {answering ? <Notice tone="info">Add content that answers: “{answering.question}”</Notice> : null}
      {action.error ? <Notice>{action.error}</Notice> : null}
      <AddSource
        base={`/workspaces/${workspace.id}/assistants/${assistant.id}/sources`}
        title={answering?.question}
        initialType={chosen}
        done={(source) =>
          answering && source.status === "READY" ? (
            <Button
              busy={action.busy}
              onClick={() =>
                action.submit(async () => {
                  await api(`/workspaces/${workspace.id}/assistants/${assistant.id}/unanswered/${answering.gap}`, {
                    method: "PATCH",
                    body: { status: "RESOLVED" },
                  });
                  router.push(back);
                })
              }
            >
              <CheckIcon aria-hidden weight="bold" className="size-4" />
              Mark question answered
            </Button>
          ) : (
            <ButtonLink href={back}>Done</ButtonLink>
          )
        }
      />
      <p>
        <ButtonLink href={back} variant="quiet">
          {answering ? "Back to questions" : "Back to all content"}
        </ButtonLink>
      </p>
    </div>
    <ul className="grid gap-3">
      {TIPS.map(([Glyph, title, detail, tone]) => (
        <li key={title} className="flex items-start gap-4 rounded-lg bg-tone p-5">
          <span className={`grid size-12 shrink-0 place-items-center rounded-md ${tone}`}>
            <Glyph aria-hidden weight="duotone" className="size-6" />
          </span>
          <span>
            <span className="block font-semibold">{title}</span>
            <span className="mt-0.5 block text-sm text-muted">{detail}</span>
          </span>
        </li>
      ))}
    </ul>
    </div>
  );
}
