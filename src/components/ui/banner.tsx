import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { Art } from "@/components/art";

/** The band every workspace page starts with, so titles and actions are always in the same place. */
export function PageBanner({
  seed,
  title,
  description,
  icon: Glyph,
  media,
  action,
  back,
  compact,
}: {
  seed: string;
  title: string;
  description: React.ReactNode;
  icon?: Icon;
  media?: React.ReactNode;
  action?: React.ReactNode;
  back?: { href: string; label: string };
  /** one short row, for screens whose content needs the height */
  compact?: boolean;
}) {
  return (
    <header className={`relative mb-4 flex overflow-hidden ${compact ? "" : "min-h-32"} rounded-lg bg-night text-white`}>
      <div className={`flex min-w-0 flex-1 flex-col justify-center gap-2 ${compact ? "px-4 py-3" : "p-5 sm:px-7"}`}>
        {back && !compact ? (
          <Link href={back.href} className="inline-flex w-fit items-center gap-1.5 text-sm text-white/75 hover:text-white">
            <ArrowLeftIcon aria-hidden weight="bold" className="size-3.5" />
            {back.label}
          </Link>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            {media ??
              (Glyph ? (
                <span className="grid size-16 shrink-0 place-items-center rounded-md bg-white/10 text-signal">
                  <Glyph aria-hidden weight="duotone" className="size-8" />
                </span>
              ) : null)}
            <div className="min-w-0">
              <h1 className={`font-semibold [overflow-wrap:anywhere] ${compact ? "text-2xl" : "text-3xl sm:text-4xl"}`}>{title}</h1>
              <div className={`text-sm text-white/75 ${compact ? "mt-0.5" : "mt-1.5"}`}>{description}</div>
            </div>
          </div>
          {action}
        </div>
      </div>
      <div aria-hidden className="relative hidden w-1/4 shrink-0 md:block">
        <Art seed={seed} cols={compact ? 6 : 5} rows={compact ? 1 : 3} className="absolute inset-0 size-full" />
      </div>
    </header>
  );
}
