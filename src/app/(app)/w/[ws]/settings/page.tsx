"use client";

import {
  ArrowRightIcon,
  BuildingsIcon,
  FloppyDiskIcon,
  GearSixIcon,
  InfoIcon,
  LightningIcon,
  ShieldCheckIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { PageBanner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Input } from "@/components/ui/field";
import { Card, PanelFooter, split } from "@/components/ui/page";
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
    <>
      <PageBanner seed={`${workspace.id}-settings`} icon={GearSixIcon} title="Workspace settings" description={`How ${workspace.name} appears to your team.`} />
      <div className={split}>
      <Card icon={BuildingsIcon} title="General" description="The name your team sees.">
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
          <Input label="Workspace name" icon={BuildingsIcon} name="name" placeholder="Acme Traders" defaultValue={workspace.name} required maxLength={100} error={fields.name} />
          <PanelFooter className="justify-end">
            <Button type="submit" busy={busy}>
              <FloppyDiskIcon aria-hidden weight="duotone" className="size-4" />
              Save changes
            </Button>
          </PanelFooter>
        </form>
      </Card>
      <Card icon={InfoIcon} title="About this workspace">
        <dl className="grid gap-1">
          {(
            [
              [ShieldCheckIcon, "Your role", workspace.role === "OWNER" ? "Owner" : "Admin"],
              [LightningIcon, "Agent actions", workspace.serviceMode === "AGENTIC_RAG" ? "Switched on" : "Not switched on"],
            ] as const
          ).map(([Glyph, term, value]) => (
            <div key={term} className="flex items-center gap-3 rounded-md bg-surface p-4">
              <Glyph aria-hidden weight="duotone" className="size-5 shrink-0 text-accent" />
              <dt className="flex-1 text-sm text-muted">{term}</dt>
              <dd className="text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <Link href={`/w/${workspace.id}/members`} className="flex items-center gap-3 rounded-md bg-night p-4 text-sm font-medium text-white hover:bg-accent-strong">
          <UsersThreeIcon aria-hidden weight="duotone" className="size-5 text-signal" />
          <span className="flex-1">Manage the team</span>
          <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
        </Link>
      </Card>
      </div>
    </>
  );
}
