"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";
import { ButtonLink } from "@/components/ui/button";
import { useSession } from "@/lib/session";

/** Signed-in visitors are offered their dashboard instead of sign-up. */
export function AccountLinks({ large = false }: { large?: boolean }) {
  const { status } = useSession();
  const size = large ? "min-h-12 px-6 text-base" : "";
  if (status === "signed-in") {
    return (
      <ButtonLink href="/workspaces" className={size}>
        Open dashboard
        <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
      </ButtonLink>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <ButtonLink href="/register" className={size}>
        Create an account
        <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
      </ButtonLink>
      <ButtonLink href="/login" variant="secondary" className={size}>
        Sign in
      </ButtonLink>
    </span>
  );
}
