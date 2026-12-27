"use client";

import { ArrowRightIcon, BuildingsIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Input } from "@/components/ui/field";
import { PanelFooter } from "@/components/ui/page";
import { api } from "@/lib/api";
import type { Workspace } from "@/lib/types";
import { useSubmit } from "@/lib/use-submit";

export function WorkspaceForm({
  onCreated,
  onName,
}: {
  onCreated: (w: Workspace) => void;
  onName?: (name: string) => void;
}) {
  const { busy, error, fields, submit } = useSubmit();
  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const name = new FormData(e.currentTarget).get("name");
        submit(async () => onCreated(await api<Workspace>("/workspaces", { method: "POST", body: { name } })));
      }}
    >
      {error ? <Notice>{error}</Notice> : null}
      <Input
        label="Business or team name"
        icon={BuildingsIcon}
        name="name"
        placeholder="Acme Traders"
        autoFocus
        onChange={(e) => onName?.(e.target.value)}
        required
        maxLength={100}
        error={fields.name}
        hint="Your assistants, their content and your teammates live inside a workspace."
      />
      <PanelFooter className="justify-end">
        <Button type="submit" busy={busy}>
          Create workspace
          <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
        </Button>
      </PanelFooter>
    </form>
  );
}
