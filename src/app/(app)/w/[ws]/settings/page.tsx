"use client";

import { BuildingsIcon, FloppyDiskIcon, GearSixIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Input } from "@/components/ui/field";
import { PageHeader, Panel, PanelFooter, Section } from "@/components/ui/page";
import { can } from "@/lib/access";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/scope";
import { useSubmit } from "@/lib/use-submit";

export default function WorkspaceSettings() {
  const workspace = useWorkspace();
  const { busy, error, fields, submit } = useSubmit();
  const [saved, setSaved] = useState(false);
  if (!can.manageWorkspace(workspace.role)) return <Notice tone="info">Only owners and admins can change these.</Notice>;

  return (
    <div>
      <PageHeader icon={GearSixIcon} title="Workspace settings" />
      <Section icon={BuildingsIcon} title="General" description="How this workspace appears to your team.">
      <Panel>
        <form
          className="grid gap-5"
          onChange={() => setSaved(false)}
          onSubmit={(e) => {
            e.preventDefault();
            const name = new FormData(e.currentTarget).get("name");
            submit(async () => {
              await api(`/workspaces/${workspace.id}`, { method: "PATCH", body: { name } });
              setSaved(true);
              window.location.reload();
            });
          }}
        >
          {error ? <Notice>{error}</Notice> : null}
          {saved ? <Notice tone="info">Saved.</Notice> : null}
          <Input label="Workspace name" icon={BuildingsIcon} name="name" defaultValue={workspace.name} required maxLength={100} error={fields.name} />
          <PanelFooter className="justify-end">
            <Button type="submit" busy={busy}>
              <FloppyDiskIcon aria-hidden weight="duotone" className="size-4" />
              Save changes
            </Button>
          </PanelFooter>
        </form>
      </Panel>
      </Section>
    </div>
  );
}
