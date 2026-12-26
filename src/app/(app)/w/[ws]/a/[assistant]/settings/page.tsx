"use client";

import { FloppyDiskIcon, IdentificationCardIcon, LightningIcon, PowerIcon, RobotIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/field";
import { Panel, PanelFooter, Section } from "@/components/ui/page";
import { can } from "@/lib/access";
import { api } from "@/lib/api";
import { useAssistant, useWorkspace } from "@/lib/scope";
import { useSubmit } from "@/lib/use-submit";

export default function AssistantSettings() {
  const workspace = useWorkspace();
  const { assistant, reload } = useAssistant();
  const [saved, setSaved] = useState(false);
  const save = useSubmit();
  const toggle = useSubmit();
  const path = `/workspaces/${workspace.id}/assistants/${assistant.id}`;
  const on = assistant.status === "ACTIVE";
  if (!can.manageContent(workspace.role)) return <Notice tone="info">Your role cannot change this assistant.</Notice>;

  return (
    <div>
      <Section icon={IdentificationCardIcon} title="Identity and abilities" description="What it is called and what it may do.">
      <Panel>
        <form
          className="grid gap-5"
          onChange={() => setSaved(false)}
          onSubmit={(e) => {
            e.preventDefault();
            const body = Object.fromEntries(new FormData(e.currentTarget));
            save.submit(async () => {
              await api(path, { method: "PATCH", body });
              setSaved(true);
              reload();
            });
          }}
        >
          {save.error ? <Notice>{save.error}</Notice> : null}
          {saved ? <Notice tone="info">Saved.</Notice> : null}
          <Input label="Assistant name" icon={RobotIcon} name="name" defaultValue={assistant.name} required maxLength={100} error={save.fields.name} />
          <Select
            label="What it can do"
            icon={LightningIcon}
            name="mode"
            defaultValue={assistant.mode}
            hint={workspace.serviceMode === "AGENTIC_RAG" ? undefined : "Actions are not switched on for this workspace yet."}
          >
            <option value="RAG_ONLY">Answer questions</option>
            <option value="AGENTIC_RAG" disabled={workspace.serviceMode !== "AGENTIC_RAG"}>
              Answer and take actions
            </option>
          </Select>
          <PanelFooter className="justify-end">
            <Button type="submit" busy={save.busy}>
              <FloppyDiskIcon aria-hidden weight="duotone" className="size-4" />
              Save changes
            </Button>
          </PanelFooter>
        </form>
      </Panel>
      </Section>
      <Section icon={PowerIcon} title="Availability" description="Pause the assistant without losing anything.">
      <Panel className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold">{on ? "Switched on" : "Switched off"}</h2>
          <p className="text-sm text-muted">
            {on ? "Switching it off stops questions and new content. Nothing is deleted." : "Switch it on to use it again."}
          </p>
        </div>
        <Button
          variant={on ? "secondary" : "primary"}
          busy={toggle.busy}
          onClick={() =>
            toggle.submit(async () => {
              await api(path, { method: "PATCH", body: { status: on ? "DISABLED" : "ACTIVE" } });
              reload();
            })
          }
        >
          <PowerIcon aria-hidden weight="bold" className="size-4" />
          {on ? "Switch off" : "Switch on"}
        </Button>
        {toggle.error ? <Notice>{toggle.error}</Notice> : null}
      </Panel>
      </Section>
    </div>
  );
}
