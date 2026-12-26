import {
  FileArrowUpIcon,
  FileTextIcon,
  GlobeHemisphereWestIcon,
  TextAaIcon,
  TreeStructureIcon,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { api, ApiError } from "./api";
import type { Source, SourceType } from "./types";

export const SOURCE_TYPES: { type: SourceType; title: string; detail: string; icon: Icon; tone: string }[] = [
  { type: "file", icon: FileArrowUpIcon, tone: "bg-cobalt text-white", title: "Upload a file", detail: "PDF, Word, text or Markdown." },
  { type: "raw_text", icon: TextAaIcon, tone: "bg-sun text-night", title: "Paste text", detail: "Policies, FAQs or notes you can copy." },
  { type: "website_url", icon: FileTextIcon, tone: "bg-coral text-night", title: "One web page", detail: "Reads the page at an address." },
  { type: "website_crawl", icon: GlobeHemisphereWestIcon, tone: "bg-signal text-night", title: "A website", detail: "Follows links from a starting address." },
  { type: "sitemap", icon: TreeStructureIcon, tone: "bg-violet text-night", title: "A sitemap", detail: "Reads the pages your sitemap lists." },
];
export const typeIcon = (type: SourceType) => SOURCE_TYPES.find((t) => t.type === type)?.icon ?? FileTextIcon;
export const typeTitle = (type: SourceType) => SOURCE_TYPES.find((t) => t.type === type)?.title ?? type;

export const isWorking = (s: Source) => s.status === "QUEUED" || s.status === "PROCESSING";

// Browsers often report no type for .md files, so the extension decides.
const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
  md: "text/markdown",
};
export const ACCEPT = Object.keys(CONTENT_TYPES)
  .map((e) => `.${e}`)
  .join(",");
export const MAX_FILE_BYTES = 20_000_000;

/** Ask for an upload link, send the bytes straight to storage, then start processing. */
export async function uploadFile(base: string, file: File): Promise<Source> {
  const contentType = CONTENT_TYPES[file.name.split(".").pop()?.toLowerCase() ?? ""];
  if (!contentType) throw new ApiError("Choose a PDF, Word, text or Markdown file.", 422);
  if (!file.size) throw new ApiError("That file is empty.", 422);
  if (file.size > MAX_FILE_BYTES) throw new ApiError("Files can be up to 20 MB.", 422);

  const source = await api<Source>(base, {
    method: "POST",
    body: { type: "file", filename: file.name, contentType, sizeBytes: file.size },
  });
  const { upload } = source;
  const sent = upload
    ? await fetch(upload.url, { method: upload.method, headers: upload.headers, body: file }).catch(() => null)
    : null;
  if (!sent?.ok) {
    await api(`${base}/${source.id}`, { method: "DELETE" }).catch(() => {});
    throw new ApiError("The file could not be uploaded. Try again.", 502);
  }
  return api<Source>(`${base}/${source.id}/sync`, { method: "POST" });
}

export const typeTone = (type: string) => SOURCE_TYPES.find((t) => t.type === type)?.tone ?? "bg-field text-ink";
