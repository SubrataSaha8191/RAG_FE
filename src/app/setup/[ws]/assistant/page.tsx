"use client";

import { RobotIcon } from "@phosphor-icons/react";
import { useParams, useRouter } from "next/navigation";
import { AssistantForm } from "@/components/assistant-form";
import { SetupFrame } from "@/components/steps";
import { LoadError, Loading } from "@/components/ui/feedback";
import { PageHeader, Panel } from "@/components/ui/page";
import type { Workspace } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

export default function SetupAssistant() {
  const { ws } = useParams<{ ws: string }>();
  const router = useRouter();
  const { data, error, reload } = useResource<Workspace>(`/workspaces/${ws}`);
  return (
    <SetupFrame current={2}>
      <PageHeader icon={RobotIcon} title="Create your first assistant" />
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {data ? (
        <Panel>
          <AssistantForm workspace={data} onCreated={(a) => router.push(`/setup/${ws}/${a.id}/knowledge`)} />
        </Panel>
      ) : error ? null : (
        <Loading />
      )}
    </SetupFrame>
  );
}
