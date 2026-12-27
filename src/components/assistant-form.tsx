"use client";

import { ArrowLeftIcon, ArrowRightIcon, ChatCircleTextIcon, LightningIcon, RobotIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Choice, Input } from "@/components/ui/field";
import { PanelFooter } from "@/components/ui/page";
import { api } from "@/lib/api";
import type { Assistant, Mode, Workspace } from "@/lib/types";
import { useSubmit } from "@/lib/use-submit";

/** Two questions, one at a time: what it is called, then what it may do. */
export function AssistantForm({
  workspace,
  onCreated,
  onName,
}: {
  workspace: Workspace;
  onCreated: (a: Assistant) => void;
  onName?: (name: string) => void;
}) {
  const [name, setName] = useState("");
  const [mode, setMode] = useState<Mode>("RAG_ONLY");
  const [step, setStep] = useState<"name" | "mode">("name");
  const { busy, error, fields, submit } = useSubmit();
  const agents = workspace.serviceMode === "AGENTIC_RAG";

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (step === "name") return setStep("mode");
        submit(async () => {
          const path = `/workspaces/${workspace.id}/assistants`;
          onCreated(await api<Assistant>(path, { method: "POST", body: { name: name.trim(), mode } }));
        });
      }}
    >
      {error ? <Notice>{error}</Notice> : null}
      {step === "name" ? (
        <Input
          label="Assistant name"
          icon={RobotIcon}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            onName?.(e.target.value);
          }}
          placeholder="Support"
          required
          pattern=".*\S.*"
          maxLength={100}
          autoFocus
          error={fields.name}
          hint="Visitors see this name, for example Support or Admissions help."
        />
      ) : (
        <fieldset className="grid gap-3">
          <legend className="mb-3 text-sm font-semibold">What should {name.trim()} be able to do?</legend>
          <Choice
            name="mode"
            title="Answer questions"
            icon={ChatCircleTextIcon}
            detail="Replies from your content, with the source of each answer."
            checked={mode === "RAG_ONLY"}
            onChange={() => setMode("RAG_ONLY")}
          />
          <Choice
            name="mode"
            title="Answer and take actions"
            icon={LightningIcon}
            detail={agents ? "Can also carry out approved tasks as an agent." : "Not switched on for this workspace yet."}
            disabled={!agents}
            checked={mode === "AGENTIC_RAG"}
            onChange={() => setMode("AGENTIC_RAG")}
          />
        </fieldset>
      )}
      <PanelFooter>
        {step === "mode" ? (
          <Button variant="secondary" onClick={() => setStep("name")}>
            <ArrowLeftIcon aria-hidden weight="bold" className="size-4" />
            Back
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" busy={busy}>
          {step === "name" ? "Continue" : "Create assistant"}
          <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
        </Button>
      </PanelFooter>
    </form>
  );
}
