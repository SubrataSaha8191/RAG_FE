"use client";

import { CheckIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { use } from "react";
import { AddSource } from "@/components/add-source";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { can } from "@/lib/access";
import { api } from "@/lib/api";
import { useAssistant, useWorkspace } from "@/lib/scope";
import { useSubmit } from "@/lib/use-submit";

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
  const { gap, question } = use(searchParams);
  const answering = typeof gap === "string" && typeof question === "string" ? { gap, question } : null;
  const root = `/w/${workspace.id}/a/${assistant.id}`;
  const back = `${root}/${answering ? "unanswered" : "knowledge"}`;

  if (!can.manageContent(workspace.role)) return <Notice tone="info">Your role can view content, not add it.</Notice>;
  if (assistant.status !== "ACTIVE") return null;
  return (
    <div className="grid max-w-2xl gap-4">
      {answering ? <Notice tone="info">Add content that answers: “{answering.question}”</Notice> : null}
      {action.error ? <Notice>{action.error}</Notice> : null}
      <AddSource
        base={`/workspaces/${workspace.id}/assistants/${assistant.id}/sources`}
        title={answering?.question}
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
  );
}
