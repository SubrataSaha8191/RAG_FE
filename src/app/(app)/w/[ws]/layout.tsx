"use client";

import { useParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ButtonLink } from "@/components/ui/button";
import { LoadError, Loading } from "@/components/ui/feedback";
import { WorkspaceContext } from "@/lib/scope";
import type { Workspace } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const { ws } = useParams<{ ws: string }>();
  const { data, error, reload } = useResource<Workspace>(`/workspaces/${ws}`);

  if (!data) {
    return (
      <main className="mx-auto grid max-w-lg gap-4 px-4 py-16">
        {error ? <LoadError error={error} onRetry={reload} /> : <Loading />}
        {error ? (
          <ButtonLink href="/workspaces" variant="secondary">
            Back to your workspaces
          </ButtonLink>
        ) : null}
      </main>
    );
  }
  return (
    <WorkspaceContext value={data}>
      <AppShell key={data.id} workspace={data}>
        {children}
      </AppShell>
    </WorkspaceContext>
  );
}
