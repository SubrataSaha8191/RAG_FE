"use client";

import { BuildingsIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SetupPreview } from "@/components/setup-preview";
import { SetupFrame } from "@/components/steps";
import { Panel } from "@/components/ui/page";
import { WorkspaceForm } from "@/components/workspace-form";

export default function SetupWorkspace() {
  const router = useRouter();
  const [name, setName] = useState("");
  return (
    <SetupFrame
      current={1}
      icon={BuildingsIcon}
      title="Name your workspace"
      description="One workspace for each business or team. You can rename it later."
      aside={<SetupPreview workspace={name.trim()} />}
    >
      <Panel>
        <WorkspaceForm onName={setName} onCreated={(w) => router.push(`/setup/${w.id}/assistant`)} />
      </Panel>
    </SetupFrame>
  );
}
