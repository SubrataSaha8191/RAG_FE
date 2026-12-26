"use client";

import { BuildingsIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { SetupFrame } from "@/components/steps";
import { PageHeader, Panel } from "@/components/ui/page";
import { WorkspaceForm } from "@/components/workspace-form";

export default function SetupWorkspace() {
  const router = useRouter();
  return (
    <SetupFrame current={1}>
      <PageHeader icon={BuildingsIcon} title="Name your workspace" />
      <Panel>
        <WorkspaceForm onCreated={(w) => router.push(`/setup/${w.id}/assistant`)} />
      </Panel>
    </SetupFrame>
  );
}
