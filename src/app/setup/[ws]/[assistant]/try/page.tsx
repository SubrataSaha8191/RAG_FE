"use client";

import { ChatCircleTextIcon, FlagCheckeredIcon, QuestionIcon, QuotesIcon, TargetIcon } from "@phosphor-icons/react";
import { useParams } from "next/navigation";
import { Chat } from "@/components/chat";
import { SetupFrame } from "@/components/steps";
import { ButtonLink } from "@/components/ui/button";

const CHECKS = [
  [TargetIcon, "Ask what your content answers", "The reply should match what you wrote.", "bg-signal text-night"],
  [QuotesIcon, "Open the numbered source", "It shows the passage the answer came from.", "bg-sun text-night"],
  [QuestionIcon, "Ask something unrelated", "It should say your content does not cover it.", "bg-cobalt text-white"],
] as const;

export default function SetupTry() {
  const { ws, assistant } = useParams<{ ws: string; assistant: string }>();
  return (
    <SetupFrame
      current={4}
      icon={ChatCircleTextIcon}
      title="Try it"
      description="Ask a question the way a visitor would."
      action={
        <ButtonLink href={`/w/${ws}/a/${assistant}/knowledge`}>
          <FlagCheckeredIcon aria-hidden weight="duotone" className="size-4" />
          Finish setup
        </ButtonLink>
      }
      aside={
        <ul className="grid gap-3">
          {CHECKS.map(([Glyph, title, detail, tone]) => (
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
      }
    >
      <div className="h-[calc(100dvh-17rem)] min-h-72 rounded-lg bg-surface p-4 shadow-[0_0_0_1px_rgb(8_38_29/0.12),0_12px_34px_-14px_rgb(8_38_29/0.28)]">
        <Chat base={`/workspaces/${ws}/assistants/${assistant}/conversations`} />
      </div>
    </SetupFrame>
  );
}
