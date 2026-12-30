"use client";

import { ArrowSquareOutIcon, CheckIcon, CodeIcon, CopyIcon, EnvelopeSimpleIcon, FloppyDiskIcon, GlobeIcon, TextTIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LoadError, Loading, Notice } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/field";
import { Card, split } from "@/components/ui/page";
import { can } from "@/lib/access";
import { api, ApiError } from "@/lib/api";
import { useAssistant, useWorkspace } from "@/lib/scope";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";
import { WIDGET_COLORS, type WidgetColor, type WidgetSettings } from "@/lib/widget";

function Snippet({ publicKey }: { publicKey: string }) {
  const [copied, setCopied] = useState(false);
  const code = `<script src="${window.location.origin}/widget.js" data-assistant="${publicKey}" async></script>`;
  const Glyph = copied ? CheckIcon : CopyIcon;
  return (
    <>
      <p className="text-sm text-muted">Paste this before the closing &lt;/body&gt; tag of your site.</p>
      <code className="block break-all rounded-md bg-night p-3 font-mono text-xs leading-5 text-white">{code}</code>
      <Button
        onClick={async () => {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        <Glyph aria-hidden weight="duotone" className="size-4" />
        {copied ? "Copied" : "Copy the code"}
      </Button>
      <Button variant="secondary" onClick={() => window.open(`/embed/${publicKey}`, "ragbot-preview", "width=400,height=640")}>
        <ArrowSquareOutIcon aria-hidden weight="duotone" className="size-4" />
        Try it in a window
      </Button>
    </>
  );
}

function Form({ path, initial, onSaved }: { path: string; initial: WidgetSettings; onSaved: () => void }) {
  const [saved, setSaved] = useState(false);
  const save = useSubmit();
  const domainError = Object.entries(save.fields).find(([name]) => name.startsWith("domains"))?.[1];
  return (
    <form
      className="grid gap-4"
      onChange={() => setSaved(false)}
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const text = (name: string) => String(form.get(name) ?? "");
        const body = {
          enabled: form.has("enabled"),
          domains: text("domains").split(/[\s,]+/).filter(Boolean),
          title: text("title"),
          greeting: text("greeting"),
          color: text("color"),
          contact: text("contact").trim(),
        };
        save.submit(async () => {
          if (body.enabled && !body.domains.length) throw new ApiError("Add your website's address before switching the chat on.", 422);
          await api(path, { method: "PUT", body });
          setSaved(true);
          onSaved();
        });
      }}
    >
      {save.error ? <Notice>{save.error}</Notice> : null}
      <Textarea
        label="Websites that may show it"
        hint="One per line. www.example.com and example.com count as two."
        name="domains"
        rows={2}
        className="min-h-16"
        placeholder={"example.com\nwww.example.com"}
        defaultValue={initial.domains.join("\n")}
        error={domainError}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Title" icon={TextTIcon} name="title" required maxLength={40} placeholder="Ask us" defaultValue={initial.title} error={save.fields.title} />
        <Input label="Contact for a person" icon={EnvelopeSimpleIcon} name="contact" maxLength={200} placeholder="help@example.com" defaultValue={initial.contact} error={save.fields.contact} />
      </div>
      <Input label="First message" name="greeting" required maxLength={200} placeholder="Hello! What would you like to know?" defaultValue={initial.greeting} error={save.fields.greeting} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <fieldset className="flex items-center gap-2">
          <legend className="sr-only">Colour</legend>
          {(Object.keys(WIDGET_COLORS) as WidgetColor[]).map((name) => (
            <label key={name} className="relative cursor-pointer">
              <input type="radio" name="color" value={name} defaultChecked={name === initial.color} className="peer sr-only" />
              <span
                className="grid size-9 place-items-center rounded-md text-transparent peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
                style={{ background: WIDGET_COLORS[name].hex }}
              >
                <CheckIcon aria-hidden weight="bold" className="size-4" />
              </span>
              <span className="sr-only">{WIDGET_COLORS[name].label}</span>
            </label>
          ))}
        </fieldset>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
          <input type="checkbox" name="enabled" defaultChecked={initial.enabled} className="size-5 accent-[var(--color-accent)]" />
          Show it on these websites
        </label>
        <Button type="submit" busy={save.busy}>
          <FloppyDiskIcon aria-hidden weight="duotone" className="size-4" />
          {saved ? "Saved" : "Save"}
        </Button>
      </div>
    </form>
  );
}

export default function Publish() {
  const workspace = useWorkspace();
  const { assistant } = useAssistant();
  const path = `/workspaces/${workspace.id}/assistants/${assistant.id}/widget`;
  const { data, error, reload } = useResource<WidgetSettings>(path);
  if (!can.manageContent(workspace.role)) return <Notice tone="info">Your role cannot change the website chat.</Notice>;
  if (!data) return error ? <LoadError error={error} onRetry={reload} /> : <Loading />;
  return (
    <div className={split}>
      <Card icon={GlobeIcon} title="Website chat" description="How visitors see your assistant.">
        <Form path={path} initial={data} onSaved={reload} />
      </Card>
      <Card icon={CodeIcon} title="Add to your site">
        {data.publicKey && data.enabled ? (
          <Snippet publicKey={data.publicKey} />
        ) : (
          <p className="text-sm text-muted">Add your website, switch the chat on and save. The code to paste appears here.</p>
        )}
      </Card>
    </div>
  );
}
