"use client";

import { RobotIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AssistantForm } from "@/components/assistant-form";
import { SetupPreview } from "@/components/setup-preview";
import { PageBanner } from "@/components/ui/banner";
import { Panel, split } from "@/components/ui/page";
import { useWorkspace } from "@/lib/scope";

export default function NewAssistant() {
  const workspace = useWorkspace();
  const router = useRouter();
  const [name, setName] = useState("");
  return (
    <div>
      <PageBanner
        seed={`${workspace.id}-new`}
        icon={RobotIcon}
        title="New assistant"
        description="Name it, then choose what it may do."
        back={{ href: `/w/${workspace.id}`, label: "Assistants" }}
      />
      <div className={split}>
      <Panel>
        <AssistantForm
          workspace={workspace}
          onName={setName}
          onCreated={(a) => router.push(`/w/${workspace.id}/a/${a.id}/knowledge/add`)}
        />
      </Panel>
      <SetupPreview workspace={workspace.name} assistant={name.trim()} />
      </div>
    </div>
  );
}
