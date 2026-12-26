import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";

/** A tonal block: surfaces separate things here, not borders. */
export const card = "rounded-2xl bg-tone";

export function PageHeader({
  title,
  description,
  action,
  back,
  icon: Glyph,
  media,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  back?: { href: string; label: string };
  icon?: Icon;
  media?: React.ReactNode;
}) {
  return (
    <header className="mb-6">
      {back ? (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeftIcon aria-hidden weight="bold" className="size-3.5" />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          {media ??
            (Glyph ? (
              <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-night text-signal">
                <Glyph aria-hidden weight="duotone" className="size-7" />
              </span>
            ) : null)}
          <div className="min-w-0">
            <h1 className="truncate text-3xl font-semibold leading-9">{title}</h1>
            {description ? <p className="mt-1 max-w-xl text-sm text-muted">{description}</p> : null}
          </div>
        </div>
        {action}
      </div>
    </header>
  );
}

export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`${card} p-5 sm:p-6 ${className}`}>{children}</section>;
}

/** The action row at the bottom of a Panel. */
export function PanelFooter({ children, className = "justify-between" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`-mx-5 -mb-5 flex flex-wrap items-center gap-3 px-5 pb-5 sm:-mx-6 sm:-mb-6 sm:px-6 ${className}`}
    >
      {children}
    </div>
  );
}

/** Settings layout: what the section is on the left, its controls on the right. */
export function Section({
  title,
  description,
  icon: Glyph,
  children,
}: {
  title: string;
  description: string;
  icon: Icon;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-4 py-4 first:pt-0 lg:grid-cols-[16rem_minmax(0,36rem)] lg:gap-10">
      <div>
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Glyph aria-hidden weight="duotone" className="size-5 text-accent" />
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div>{children}</div>
    </div>
  );
}

/** A band of real figures. */
const STAT_TONES = ["bg-night text-white", "bg-signal text-night", "bg-sun text-night", "bg-cobalt text-white"];

export function Stats({ items }: { items: { label: string; value: React.ReactNode; icon: Icon }[] }) {
  return (
    <dl className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ label, value, icon: Glyph }, i) => (
        <div key={label} className={`flex items-start justify-between gap-3 rounded-2xl p-4 ${STAT_TONES[i % 4]}`}>
          <div className="min-w-0">
            <dt className="text-sm">{label}</dt>
            <dd className="mt-1 truncate text-2xl font-semibold sm:text-3xl">{value}</dd>
          </div>
          <Glyph aria-hidden weight="duotone" className="size-7 shrink-0" />
        </div>
      ))}
    </dl>
  );
}
