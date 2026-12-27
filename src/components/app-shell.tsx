"use client";

import {
  CaretRightIcon,
  GearSixIcon,
  ListIcon,
  PlusIcon,
  RobotIcon,
  SignOutIcon,
  UsersThreeIcon,
  XIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Art } from "@/components/art";
import { Brand } from "@/components/brand";
import { PixelAvatar } from "@/components/pixel";
import { Dropdown } from "@/components/ui/dropdown";
import { can } from "@/lib/access";
import { useSession } from "@/lib/session";
import type { Page, Workspace } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

const item = "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition";

export function AppShell({ workspace, children }: { workspace: Workspace; children: React.ReactNode }) {
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const { data } = useResource<Page<Workspace>>("/workspaces");
  const root = `/w/${workspace.id}`;

  const links = [
    { href: root, label: "Assistants", icon: RobotIcon, active: path === root || /\/(a|new-assistant)(\/|$)/.test(path) },
    ...(can.manageWorkspace(workspace.role)
      ? [
          { href: `${root}/members`, label: "Team", icon: UsersThreeIcon, active: path === `${root}/members` },
          { href: `${root}/settings`, label: "Workspace settings", icon: GearSixIcon, active: path === `${root}/settings` },
        ]
      : []),
  ];
  const section = links.find((l) => l.active)?.label ?? "Assistants";

  return (
    <div data-fit className="flex min-h-dvh flex-col bg-night lg:grid lg:grid-cols-[16rem_1fr]">
      <header className="flex items-center justify-between px-4 py-3 text-white lg:hidden">
        <Brand />
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="nav" className="rounded-md bg-white/10 p-2">
          {open ? <XIcon aria-hidden className="size-5" /> : <ListIcon aria-hidden className="size-5" />}
          <span className="sr-only">Menu</span>
        </button>
      </header>

      <div id="nav" className={`${open ? "flex" : "hidden"} flex-col px-3 pb-3 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh`}>
        <div className="hidden h-16 items-center px-3 lg:flex">
          <Brand />
        </div>
        <div className="grid gap-1.5 py-2">
          <span aria-hidden className="text-xs text-white/70">
            Workspace
          </span>
          <Dropdown
            dark
            aria-label="Workspace"
            value={workspace.id}
            options={[
              ...(data?.items ?? [workspace]).map((w) => ({
                value: w.id,
                label: w.name,
                media: <PixelAvatar seed={w.id} className="size-6" />,
              })),
              { value: "new", label: "New workspace", media: <PlusIcon aria-hidden weight="bold" className="size-5 shrink-0" /> },
            ]}
            onChange={(id) => {
              setOpen(false);
              router.push(id === "new" ? "/setup/workspace" : `/w/${id}`);
            }}
          />
        </div>

        <nav aria-label="Main" className="grid gap-1 py-2">
          {links.map(({ href, label, icon: Glyph, active }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`${item} ${
                active ? "bg-signal font-medium text-night" : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Glyph aria-hidden weight="duotone" className="size-5" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-3">
          <Art seed={workspace.id} cols={4} rows={2} className="hidden w-full rounded-md lg:block [@media(max-height:700px)]:!hidden" />
          <div className="flex items-center gap-3 p-4">
            <PixelAvatar seed={user?.id ?? ""} className="size-9" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="truncate text-xs text-white/70">{user?.email}</p>
            </div>
          </div>
          <button type="button" onClick={signOut} className={`${item} w-full text-white/75 hover:bg-white/10 hover:text-white`}>
            <SignOutIcon aria-hidden weight="duotone" className="size-5" />
            Sign out
          </button>
        </div>
      </div>

      <div className="min-w-0 flex-1 bg-surface lg:my-3 lg:mr-6 lg:rounded-lg">
        <div className="hidden h-11 items-center gap-2 px-8 text-sm text-muted lg:flex">
          <PixelAvatar seed={workspace.id} className="size-5" />
          <span className="truncate">{workspace.name}</span>
          <CaretRightIcon aria-hidden className="size-3" />
          <span className="font-medium text-ink">{section}</span>
        </div>
        <main className="stagger mx-auto w-full max-w-[100rem] px-4 py-4 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
