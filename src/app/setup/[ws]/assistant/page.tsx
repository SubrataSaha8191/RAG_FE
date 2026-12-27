"use client";

import { RobotIcon } from "@phosphor-icons/react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { AssistantForm } from "@/components/assistant-form";
import { SetupPreview } from "@/components/setup-preview";
import { SetupFrame } from "@/components/steps";
import { LoadError, Loading } from "@/components/ui/feedback";
import { Panel } from "@/components/ui/page";
import type { Workspace } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

export default function SetupAssistant() {
  const { ws } = useParams<{ ws: string }>();
  const router = useRouter();
  const [name, setName] = useState("");
  const { data, error, reload } = useResource<Workspace>(`/workspaces/${ws}`);
  return (
    <SetupFrame
      current={2}
      icon={RobotIcon}
      title="Create your first assistant"
      description="It answers people from the content you give it, and shows where each answer came from."
      aside={<SetupPreview workspace={data?.name} assistant={name.trim()} />}
    >
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {data ? (
        <Panel>
          <AssistantForm workspace={data} onName={setName} onCreated={(a) => router.push(`/setup/${ws}/${a.id}/knowledge`)} />
        </Panel>
      ) : error ? null : (
        <Loading />
      )}
    </SetupFrame>
  );
}
