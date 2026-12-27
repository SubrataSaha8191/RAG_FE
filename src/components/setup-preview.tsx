import { PixelAvatar } from "@/components/pixel";
import { Art } from "@/components/art";

function Row({ label, value, empty }: { label: string; value?: string; empty: string }) {
  return (
    <div className="flex items-center gap-4 rounded-md bg-white/10 p-4">
      {value ? (
        <PixelAvatar seed={value} className="size-12" />
      ) : (
        <span aria-hidden className="size-12 shrink-0 rounded-md bg-white/10" />
      )}
      <span className="min-w-0">
        <span className="block text-sm text-white/70">{label}</span>
        <span className={`block truncate text-lg font-semibold ${value ? "" : "text-white/50"}`}>{value || empty}</span>
      </span>
    </div>
  );
}

/** What is being set up, filling in as the user types. */
export function SetupPreview({ workspace, assistant }: { workspace?: string; assistant?: string }) {
  return (
    <section aria-label="Preview" className="overflow-hidden rounded-lg bg-night text-white">
      <Art animated seed="ragbot-preview" cols={8} rows={2} className="h-28 w-full" />
      <div className="grid gap-3 p-5">
        <Row label="Workspace" value={workspace} empty="Your business" />
        <Row label="Assistant" value={assistant} empty="Your assistant" />
        <p className="pt-2 text-sm text-white/70">Example of an answer</p>
        <p className="w-fit justify-self-end rounded-md bg-accent px-4 py-2.5 text-sm">How long do I have to return an item?</p>
        <div className="rounded-md bg-surface p-4 text-sm text-ink">
          <p>
            You can return unused items within 30 days of delivery.
            <span className="ml-1 rounded-sm bg-mark px-1 py-0.5 align-super font-mono text-xs font-semibold">1</span>
          </p>
          <p className="mt-3 rounded-md bg-tone p-3 text-muted">
            <span className="mr-2 rounded-sm bg-mark px-1.5 py-0.5 font-mono text-xs font-semibold text-ink">1</span>
            Returns policy, page 2
          </p>
        </div>
      </div>
    </section>
  );
}
