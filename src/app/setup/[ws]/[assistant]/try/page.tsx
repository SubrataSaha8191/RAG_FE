"use client";

import { ChatCircleTextIcon, FlagCheckeredIcon } from "@phosphor-icons/react";
import { useParams } from "next/navigation";
import { Chat } from "@/components/chat";
import { SetupFrame } from "@/components/steps";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/ui/page";

export default function SetupTry() {
  const { ws, assistant } = useParams<{ ws: string; assistant: string }>();
  return (
    <SetupFrame current={4}>
      <PageHeader
        icon={ChatCircleTextIcon}
        title="Try it"
        action={
          <ButtonLink href={`/w/${ws}/a/${assistant}/knowledge`}>
            <FlagCheckeredIcon aria-hidden weight="duotone" className="size-4" />
            Finish setup
          </ButtonLink>
        }
      />
      <Panel className="h-[30rem]">
        <Chat base={`/workspaces/${ws}/assistants/${assistant}/conversations`} />
      </Panel>
    </SetupFrame>
  );
}
