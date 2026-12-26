"use client";

import { RobotIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { AssistantForm } from "@/components/assistant-form";
import { PageHeader, Panel } from "@/components/ui/page";
import { useWorkspace } from "@/lib/scope";

export default function NewAssistant() {
  const workspace = useWorkspace();
  const router = useRouter();
  return (
    <div className="max-w-2xl">
      <PageHeader icon={RobotIcon} title="New assistant" back={{ href: `/w/${workspace.id}`, label: "Assistants" }} />
      <Panel>
        <AssistantForm
          workspace={workspace}
          onCreated={(a) => router.push(`/w/${workspace.id}/a/${a.id}/knowledge/add`)}
        />
      </Panel>
    </div>
  );
}
