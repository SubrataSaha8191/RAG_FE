"use client";

import { ArrowRightIcon, BuildingsIcon, PlusIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Brand } from "@/components/brand";
import { PixelAvatar } from "@/components/pixel";
import { LoadError, Loading } from "@/components/ui/feedback";
import { ButtonLink } from "@/components/ui/button";
import { card, PageHeader } from "@/components/ui/page";
import type { Page, Workspace } from "@/lib/types";
import { useResource } from "@/lib/use-resource";

export default function Workspaces() {
  const { data, error, reload } = useResource<Page<Workspace>>("/workspaces");
  const router = useRouter();
  const items = data?.items;

  useEffect(() => {
    if (items?.length === 0) router.replace("/setup/workspace");
    else if (items?.length === 1) router.replace(`/w/${items[0].id}`);
  }, [items, router]);

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <Brand />
      <div className="mt-8">
        {error ? <LoadError error={error} onRetry={reload} /> : null}
        {items && items.length > 1 ? (
          <>
            <PageHeader
              icon={BuildingsIcon}
              title="Choose a workspace"
              action={
                <ButtonLink href="/setup/workspace" variant="secondary">
                  <PlusIcon aria-hidden weight="bold" className="size-4" />
                  New workspace
                </ButtonLink>
              }
            />
            <ul className="grid gap-2">
              {items.map((w) => (
                <li key={w.id}>
                  <Link href={`/w/${w.id}`} className={`${card} flex items-center gap-4 p-4 font-medium transition hover:bg-field`}>
                    <PixelAvatar seed={w.id} />
                    <span className="min-w-0 flex-1 truncate">{w.name}</span>
                    <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : error ? null : (
          <Loading />
        )}
      </div>
    </main>
  );
}
