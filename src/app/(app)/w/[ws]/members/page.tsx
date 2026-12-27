"use client";

import {
  CrownSimpleIcon,
  EnvelopeSimpleIcon,
  EyeIcon,
  PencilSimpleIcon,
  ShieldCheckIcon,
  UserPlusIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { PixelAvatar } from "@/components/pixel";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { PageBanner } from "@/components/ui/banner";
import { Dropdown } from "@/components/ui/dropdown";
import { LoadError, Loading, Notice } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/field";
import { Card, PanelFooter, split } from "@/components/ui/page";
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

/** What each role may do, as the backend enforces it. */
const ABILITIES = [
  [CrownSimpleIcon, "Owner", "Everything, including other owners.", "bg-night text-signal"],
  [ShieldCheckIcon, "Admin", "Team, workspace settings, assistants and content.", "bg-cobalt text-white"],
  [PencilSimpleIcon, "Editor", "Assistants and content.", "bg-sun text-night"],
  [EyeIcon, "Viewer", "Reads and tests, changes nothing.", "bg-signal text-night"],
] as const;

const COLUMNS = "sm:grid-cols-[minmax(0,1fr)_11rem_8rem] sm:items-center";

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
      <PageBanner
        seed={`${workspace.id}-team`}
        icon={UsersThreeIcon}
        title="Team"
        description={`Who can work in ${workspace.name}.`}
        action={adding ? null : <Button variant="secondary" onClick={() => setAdding(true)}>
            <UserPlusIcon aria-hidden weight="bold" className="size-4" />
            Add teammate
          </Button>}
      />
      <div className={split}>
      <div className="grid min-w-0 gap-5">
      {adding ? (
        <Card icon={UserPlusIcon} title="Add a teammate" description="They need a RAGBOT account first.">
          <form
            className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]"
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
            <Input label="Email" icon={EnvelopeSimpleIcon} name="email" type="email" placeholder="teammate@company.com" required autoFocus error={form.fields.email} />
            <Select label="Role" icon={ShieldCheckIcon} name="role" defaultValue="EDITOR" options={roles.map(([value, label]) => ({ value, label }))} />
            <PanelFooter className="justify-end sm:col-span-2">
              <Button variant="secondary" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button type="submit" busy={form.busy}>
                Add
              </Button>
            </PanelFooter>
          </form>
        </Card>
      ) : null}
      {change.error ? <Notice>{change.error}</Notice> : null}
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {!data && !error ? <Loading /> : null}
      {data ? (
        <Card icon={UsersThreeIcon} title="Members" description={`${data.pagination?.total ?? data.items.length} in this workspace`}>
          <div>
          <div aria-hidden className={`hidden gap-4 px-4 pb-2 text-sm text-muted sm:grid ${COLUMNS}`}>
            <span>Member</span>
            <span>Role</span>
            <span className="text-right">Actions</span>
          </div>
        <ul className="grid gap-1">
          {data.items.map((m) => {
            const locked = m.role === "OWNER" && !owner;
            return (
              <li key={m.userId} className={`grid gap-3 rounded-md bg-surface p-4 sm:gap-4 ${COLUMNS}`}>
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
                <Dropdown
                  aria-label={`Role of ${m.name}`}
                  value={m.role}
                  disabled={locked || change.busy}
                  options={(locked ? ROLES : roles).map(([value, label]) => ({ value, label }))}
                  onChange={(role) =>
                    change.submit(async () => {
                      await api(`${path}/${m.userId}`, { method: "PATCH", body: { role } });
                      // changing your own role changes what this page may show
                      if (m.userId === user?.id) window.location.reload();
                      else reload();
                    })
                  }
                />
                <div className="flex justify-end">
                  {locked || m.userId === user?.id ? (
                    <span className="hidden text-sm text-muted sm:inline">{m.userId === user?.id ? "You" : "Owner only"}</span>
                  ) : (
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
          </div>
        </Card>
      ) : null}
      </div>
      <Card icon={ShieldCheckIcon} title="Roles">
        <ul className="grid gap-1">
          {ABILITIES.map(([Glyph, name, text, tone]) => (
            <li key={name} className="flex items-start gap-3 rounded-md bg-surface p-3">
              <span className={`grid size-10 shrink-0 place-items-center rounded-md ${tone}`}>
                <Glyph aria-hidden weight="duotone" className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{name}</span>
                <span className="block text-sm text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      </div>
    </>
  );
}
