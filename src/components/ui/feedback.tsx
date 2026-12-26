import {
  CheckSquareIcon,
  CircleNotchIcon,
  ClockIcon,
  CloudArrowUpIcon,
  GearSixIcon,
  InfoIcon,
  TrashIcon,
  WarningIcon,
  WarningOctagonIcon,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import type { ApiError } from "@/lib/api";
import type { SourceStatus } from "@/lib/types";
import { Button } from "./button";

export function Notice({ tone = "danger", children }: { tone?: "danger" | "warn" | "info"; children: React.ReactNode }) {
  const [style, Glyph] = {
    danger: ["bg-danger-soft text-danger", WarningOctagonIcon] as const,
    warn: ["bg-warn-soft text-warn", WarningIcon] as const,
    info: ["bg-accent-soft text-accent-strong", InfoIcon] as const,
  }[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm ${style}`}>
      <Glyph aria-hidden weight="duotone" className="size-5 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function LoadError({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <Notice>
      <span className="flex flex-wrap items-center justify-between gap-3">
        {error.message}
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </span>
    </Notice>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 rounded-xl bg-tone p-5 text-sm text-muted">
      <CircleNotchIcon aria-hidden weight="bold" className="size-5 animate-spin text-accent" />
      {label}
    </div>
  );
}

export function Empty({
  title,
  icon: Glyph,
  children,
  action,
}: {
  title: string;
  icon: Icon;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-tone px-6 py-16 text-center">
      <span className="bob mx-auto grid size-16 place-items-center rounded-xl bg-night text-signal">
        <Glyph aria-hidden weight="duotone" className="size-8" />
      </span>
      <h2 className="mt-5 text-xl font-semibold">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

const STATUS: Record<SourceStatus, [string, string, Icon]> = {
  PENDING_UPLOAD: ["Not uploaded", "bg-warn-soft text-warn", CloudArrowUpIcon],
  QUEUED: ["Waiting", "bg-field text-muted", ClockIcon],
  PROCESSING: ["Processing", "bg-sun text-night", GearSixIcon],
  READY: ["Ready", "bg-signal text-night", CheckSquareIcon],
  FAILED: ["Failed", "bg-danger-soft text-danger", WarningOctagonIcon],
  DELETING: ["Deleting", "bg-field text-muted", TrashIcon],
};

export function Tag({ tone, icon: Glyph, children }: { tone: string; icon: Icon; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${tone}`}>
      <Glyph aria-hidden weight="duotone" className="size-4" />
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: SourceStatus }) {
  const [label, tone, icon] = STATUS[status];
  return (
    <Tag tone={tone} icon={icon}>
      {label}
    </Tag>
  );
}
