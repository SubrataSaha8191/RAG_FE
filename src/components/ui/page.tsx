import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";

/** A tonal block: surfaces separate things here, not borders. */
export const card = "rounded-lg bg-tone";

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
              <span className="grid size-14 shrink-0 place-items-center rounded-md bg-night text-signal">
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

/** Every dashboard page with something beside its main content uses these two columns. */
export const split = "grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]";

/** A panel that says what it is, inside itself. */
export function Card({
  title,
  description,
  icon: Glyph,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  icon: Icon;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`${card} flex min-w-0 flex-col gap-5 p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-md bg-night text-signal">
            <Glyph aria-hidden weight="duotone" className="size-6" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">{title}</h2>
            {description ? <p className="text-sm text-muted">{description}</p> : null}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
