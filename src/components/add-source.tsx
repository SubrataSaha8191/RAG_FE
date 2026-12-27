"use client";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  FileArrowUpIcon,
  LinkIcon,
  PlusIcon,
  TextTIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import { createElement, useState } from "react";
import { Button } from "@/components/ui/button";
import { LoadError, Notice, StatusBadge } from "@/components/ui/feedback";
import { Choice, Input, Textarea } from "@/components/ui/field";
import { Panel, PanelFooter } from "@/components/ui/page";
import { api } from "@/lib/api";
import { ACCEPT, isWorking, SOURCE_TYPES, typeIcon, typeTone, uploadFile } from "@/lib/sources";
import type { Source, SourceType } from "@/lib/types";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";

function SourceIcon({ type }: { type: SourceType }) {
  return (
    <span className={`grid size-10 shrink-0 place-items-center rounded-md ${typeTone(type)}`}>
      {createElement(typeIcon(type), { "aria-hidden": true, weight: "duotone", className: "size-5" })}
    </span>
  );
}

function Progress({
  path,
  initial,
  children,
}: {
  path: string;
  initial: Source;
  children: (source: Source) => React.ReactNode;
}) {
  const { data = initial, error, reload } = useResource<Source>(path, isWorking);
  const working = isWorking(data);
  return (
    <Panel className="grid gap-4">
      <div className="flex items-center justify-between gap-3" aria-live="polite">
        <p className="flex min-w-0 items-center gap-3 font-medium">
          <SourceIcon type={data.type} />
          <span className="truncate">{data.name}</span>
        </p>
        <StatusBadge status={data.status} />
      </div>
      <p className="text-sm text-muted">
        {working
          ? "Reading and indexing your content. You can leave this page; it carries on."
          : data.status === "READY"
            ? "Your assistant can now answer from this."
            : data.error || "This could not be processed."}
      </p>
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      <PanelFooter className="justify-end">{children(data)}</PanelFooter>
    </Panel>
  );
}

/** Choose a kind of content, provide it, then watch it being processed. With a title, it starts at pasted text. */
export function AddSource({
  base,
  title,
  initialType,
  done,
}: {
  base: string;
  title?: string;
  /** skips the first question when the kind was already chosen */
  initialType?: SourceType;
  done: (source: Source) => React.ReactNode;
}) {
  const [step, setStep] = useState<"type" | "details">(title || initialType ? "details" : "type");
  const [type, setType] = useState<SourceType>(title ? "raw_text" : (initialType ?? "file"));
  const [added, setAdded] = useState<Source | null>(null);
  const { busy, error, fields, submit } = useSubmit();

  if (added) {
    return (
      <Progress path={`${base}/${added.id}`} initial={added}>
        {(source) => (
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setAdded(null);
                setStep("type");
              }}
            >
              <PlusIcon aria-hidden weight="bold" className="size-4" />
              Add another
            </Button>
            {done(source)}
          </>
        )}
      </Progress>
    );
  }

  const web = type !== "file" && type !== "raw_text";
  return (
    <Panel>
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (step === "type") return setStep("details");
          const form = new FormData(e.currentTarget);
          submit(async () => {
            if (type === "file") return setAdded(await uploadFile(base, form.get("file") as File));
            const body = Object.fromEntries([...form].filter(([, v]) => v !== ""));
            setAdded(await api<Source>(base, { method: "POST", body: { type, ...body } }));
          });
        }}
      >
        {error ? <Notice>{error}</Notice> : null}
        {step === "type" ? (
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-3 text-sm font-semibold">Where is the content?</legend>
            {SOURCE_TYPES.map((t) => (
              <Choice
                key={t.type}
                icon={t.icon}
                name="kind"
                title={t.title}
                detail={t.detail}
                checked={type === t.type}
                onChange={() => setType(t.type)}
              />
            ))}
          </fieldset>
        ) : null}
        {step === "details" && type === "file" ? (
          <Input label="File" icon={FileArrowUpIcon} name="file" type="file" accept={ACCEPT} required hint="Up to 20 MB." className="py-2" />
        ) : null}
        {step === "details" && type === "raw_text" ? (
          <>
            <Input label="Title" icon={TextTIcon} name="name" placeholder="Returns policy" required maxLength={300} defaultValue={title?.slice(0, 300)} error={fields.name} hint="Shown as the source of an answer." />
            <Textarea label="Text" name="text" placeholder="Paste or write what the assistant should answer from." required maxLength={500000} error={fields.text} />
          </>
        ) : null}
        {step === "details" && web ? (
          <>
            <Input
              label={type === "sitemap" ? "Sitemap address" : "Web address"}
              name="url"
              icon={LinkIcon}
              type="url"
              required
              placeholder={type === "sitemap" ? "https://yourcompany.com/sitemap.xml" : "https://yourcompany.com/help"}
              error={fields.url}
            />
            <Input label="Title (optional)" icon={TextTIcon} name="name" placeholder="Help centre" maxLength={300} error={fields.name} />
          </>
        ) : null}
        <PanelFooter>
          {step === "details" ? (
            <Button variant="secondary" onClick={() => setStep("type")} disabled={busy}>
              <ArrowLeftIcon aria-hidden weight="bold" className="size-4" />
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" busy={busy}>
            {step === "type" ? "Continue" : busy ? "Sending" : type === "file" ? "Upload" : "Add"}
            {step === "type" ? (
              <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
            ) : type === "file" ? (
              <UploadSimpleIcon aria-hidden weight="bold" className="size-4" />
            ) : (
              <PlusIcon aria-hidden weight="bold" className="size-4" />
            )}
          </Button>
        </PanelFooter>
      </form>
    </Panel>
  );
}
