"use client";

import { AddSource } from "@/components/add-source";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { can } from "@/lib/access";
import { useAssistant, useWorkspace } from "@/lib/scope";

export default function AddContent() {
  const workspace = useWorkspace();
  const { assistant } = useAssistant();
  const back = `/w/${workspace.id}/a/${assistant.id}/knowledge`;

  if (!can.manageContent(workspace.role)) return <Notice tone="info">Your role can view content, not add it.</Notice>;
  if (assistant.status !== "ACTIVE") return null;
  return (
    <div className="max-w-2xl">
      <AddSource
        base={`/workspaces/${workspace.id}/assistants/${assistant.id}/sources`}
        done={() => <ButtonLink href={back}>Done</ButtonLink>}
      />
      <p className="mt-4">
        <ButtonLink href={back} variant="quiet">
          Back to all content
        </ButtonLink>
      </p>
    </div>
  );
}
