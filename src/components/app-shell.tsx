"use client";

import {
  CaretRightIcon,
  GearSixIcon,
  ListIcon,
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
import { can } from "@/lib/access";
import { useSession } from "@/lib/session";
import type { Page, Workspace } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

const item = "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition";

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
    <div className="flex min-h-dvh flex-col bg-night lg:grid lg:grid-cols-[16rem_1fr]">
      <header className="flex items-center justify-between px-4 py-3 text-white lg:hidden">
        <Brand />
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="nav" className="rounded-lg bg-white/10 p-2">
          {open ? <XIcon aria-hidden className="size-5" /> : <ListIcon aria-hidden className="size-5" />}
          <span className="sr-only">Menu</span>
        </button>
      </header>

      <div id="nav" className={`${open ? "flex" : "hidden"} flex-col px-3 pb-3 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh`}>
        <div className="hidden h-16 items-center px-3 lg:flex">
          <Brand />
        </div>
        <label className="grid gap-1.5 py-2 text-xs text-white/70">
          Workspace
          <span className="flex items-center gap-2 rounded-lg bg-white/10 pl-1.5">
            <PixelAvatar seed={workspace.id} className="size-6" />
            <select
              className="min-h-11 w-full min-w-0 rounded-lg bg-transparent text-sm font-medium text-white *:text-ink"
              value={workspace.id}
              onChange={(e) => {
                setOpen(false);
                router.push(e.target.value === "new" ? "/setup/workspace" : `/w/${e.target.value}`);
              }}
            >
              {(data?.items ?? [workspace]).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
              <option value="new">New workspace…</option>
            </select>
          </span>
        </label>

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
          <Art seed={workspace.id} cols={4} rows={2} className="hidden w-full rounded-xl lg:block" />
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

      <div className="min-w-0 flex-1 bg-surface lg:my-3 lg:mr-3 lg:rounded-2xl">
        <div className="hidden h-14 items-center gap-2 px-8 text-sm text-muted lg:flex">
          <PixelAvatar seed={workspace.id} className="size-5" />
          <span className="truncate">{workspace.name}</span>
          <CaretRightIcon aria-hidden className="size-3" />
          <span className="font-medium text-ink">{section}</span>
        </div>
        <main className="stagger mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
