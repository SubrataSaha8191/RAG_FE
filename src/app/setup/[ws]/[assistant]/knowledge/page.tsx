"use client";

import { ArrowRightIcon, BooksIcon } from "@phosphor-icons/react";
import { useParams } from "next/navigation";
import { AddSource } from "@/components/add-source";
import { SetupPreview } from "@/components/setup-preview";
import { SetupFrame } from "@/components/steps";
import { ButtonLink } from "@/components/ui/button";
import type { Assistant, Workspace } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

export default function SetupKnowledge() {
  const { ws, assistant } = useParams<{ ws: string; assistant: string }>();
  const next = `/setup/${ws}/${assistant}/try`;
  const workspace = useResource<Workspace>(`/workspaces/${ws}`);
  const made = useResource<Assistant>(`/workspaces/${ws}/assistants/${assistant}`);
  return (
    <SetupFrame
      current={3}
      icon={BooksIcon}
      title="Give it something to know"
      description="One source is enough to try it. Add more any time."
      aside={<SetupPreview workspace={workspace.data?.name} assistant={made.data?.name} />}
    >
      <AddSource
        base={`/workspaces/${ws}/assistants/${assistant}/sources`}
        done={(source) => (
          <ButtonLink href={next} variant={source.status === "READY" ? "primary" : "quiet"}>
            {source.status === "READY" ? "Continue" : "Continue without waiting"}
            <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
          </ButtonLink>
        )}
      />
      <p className="text-right">
        <ButtonLink href={next} variant="quiet">
          Skip for now
        </ButtonLink>
      </p>
    </SetupFrame>
  );
}
