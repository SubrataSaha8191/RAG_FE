"use client";

import { EnvelopeSimpleIcon, ShieldCheckIcon, UserPlusIcon, UsersThreeIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { PixelAvatar } from "@/components/pixel";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { LoadError, Loading, Notice } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/field";
import { card, PageHeader, Panel, PanelFooter } from "@/components/ui/page";
import { can } from "@/lib/access";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/scope";
import { useSession } from "@/lib/session";
import type { Member, Page, Role } from "@/lib/types";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";

const ROLES: [Role, string][] = [
  ["OWNER", "Owner"],
  ["ADMIN", "Admin"],
  ["EDITOR", "Editor"],
  ["VIEWER", "Viewer"],
];

export default function Team() {
  const workspace = useWorkspace();
  const { user } = useSession();
  const path = `/workspaces/${workspace.id}/members`;
  const { data, error, reload } = useResource<Page<Member>>(path);
  const [adding, setAdding] = useState(false);
  const form = useSubmit();
  const change = useSubmit();
  const owner = workspace.role === "OWNER";
  const roles = ROLES.filter(([value]) => owner || value !== "OWNER");

  if (!can.manageWorkspace(workspace.role)) return <Notice tone="info">Only owners and admins can see the team.</Notice>;
  return (
    <>
      <PageHeader
        icon={UsersThreeIcon}
        title="Team"
        description="Editors manage assistants and content. Viewers can read and test."
        action={adding ? null : <Button onClick={() => setAdding(true)}>
            <UserPlusIcon aria-hidden weight="bold" className="size-4" />
            Add teammate
          </Button>}
      />
      {adding ? (
        <Panel className="mb-4">
          <form
            className="grid gap-4 sm:grid-cols-[1fr_10rem]"
            onSubmit={(e) => {
              e.preventDefault();
              const body = Object.fromEntries(new FormData(e.currentTarget));
              form.submit(async () => {
                await api(path, { method: "POST", body });
                setAdding(false);
                reload();
              });
            }}
          >
            {form.error ? (
              <div className="sm:col-span-2">
                <Notice>{form.error}</Notice>
              </div>
            ) : null}
            <Input label="Email" icon={EnvelopeSimpleIcon} name="email" type="email" required autoFocus hint="They need a RAGBOT account first." error={form.fields.email} />
            <Select label="Role" icon={ShieldCheckIcon} name="role" defaultValue="EDITOR">
              {roles.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <PanelFooter className="justify-end sm:col-span-2">
              <Button variant="secondary" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button type="submit" busy={form.busy}>
                Add
              </Button>
            </PanelFooter>
          </form>
        </Panel>
      ) : null}
      {change.error ? (
        <div className="mb-4">
          <Notice>{change.error}</Notice>
        </div>
      ) : null}
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {!data && !error ? <Loading /> : null}
      {data ? (
        <ul className={`${card} grid gap-1 p-2`}>
          {data.items.map((m) => {
            const locked = m.role === "OWNER" && !owner;
            return (
              <li key={m.userId} className="rounded-xl bg-surface grid gap-3 p-4 sm:grid-cols-[1fr_9rem_6rem] sm:items-center sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <PixelAvatar seed={m.userId} className="size-11" />
                  <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {m.name}
                    {m.userId === user?.id ? <span className="font-normal text-muted"> (you)</span> : null}
                  </p>
                  <p className="truncate text-sm text-muted">{m.email}</p>
                  </div>
                </div>
                <select
                  aria-label={`Role of ${m.name}`}
                  className="min-h-10 rounded-lg bg-field px-2 text-sm hover:bg-accent-soft disabled:opacity-60"
                  value={m.role}
                  disabled={locked || change.busy}
                  onChange={(e) => {
                    const role = e.target.value;
                    change.submit(async () => {
                      await api(`${path}/${m.userId}`, { method: "PATCH", body: { role } });
                      // changing your own role changes what this page may show
                      if (m.userId === user?.id) window.location.reload();
                      else reload();
                    });
                  }}
                >
                  {(locked ? ROLES : roles).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end">
                  {locked || m.userId === user?.id ? null : (
                    <ConfirmButton
                      label="Remove"
                      title={`Remove ${m.name}?`}
                      consequence="They lose access to this workspace at once. You can add them again later."
                      onConfirm={async () => {
                        await api(`${path}/${m.userId}`, { method: "DELETE" });
                        reload();
                      }}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </>
  );
}
