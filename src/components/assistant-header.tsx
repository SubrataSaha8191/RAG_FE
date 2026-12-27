import { ArrowLeftIcon, BooksIcon, ChatCircleTextIcon, QuestionIcon, SlidersHorizontalIcon } from "@phosphor-icons/react";
import Link from "next/link";

/** One colour and one shape per section, so each is recognised before its name is read. */
const SECTIONS = [
  {
    slug: "knowledge",
    label: "Knowledge",
    hint: "What it has read",
    Glyph: BooksIcon,
    tone: "bg-signal",
    shape: <path d="M0 0h8v40H0zM16 0h8v40h-8zM32 0h8v40h-8z" />,
  },
  {
    slug: "chat",
    label: "Test chat",
    hint: "Ask it yourself",
    Glyph: ChatCircleTextIcon,
    tone: "bg-sun",
    shape: <path fillRule="evenodd" d="M20 0a20 20 0 1 1 0 40 20 20 0 0 1 0-40Zm0 12a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z" />,
  },
  {
    slug: "unanswered",
    label: "Unanswered",
    hint: "What it could not say",
    Glyph: QuestionIcon,
    tone: "bg-coral",
    shape: <path d="M40 0v40H0C0 18 18 0 40 0Z" />,
  },
  {
    slug: "settings",
    label: "Settings",
    hint: "Name and behaviour",
    Glyph: SlidersHorizontalIcon,
    tone: "bg-violet",
    shape: <path d="M0 0h13v13H0zM27 0h13v13H27zM13 13h14v14H13zM0 27h13v13H0zM27 27h13v13H27z" />,
  },
];

/**
 * The assistant's name and its four sections in one band. The sections are
 * blocks of colour and the open one widens to show what it is for.
 */
export function AssistantHeader({
  root,
  path,
  back,
  media,
  title,
  description,
  waiting,
  compact,
}: {
  root: string;
  path: string;
  back: { href: string; label: string };
  media: React.ReactNode;
  title: string;
  description: React.ReactNode;
  waiting?: number;
  /** shorter, for the chat, which needs the height */
  compact: boolean;
}) {
  return (
    <header className="mb-4 flex flex-col overflow-hidden rounded-lg bg-night text-white lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-4 py-3 sm:px-5">
        {!compact ? (
          <Link href={back.href} className="inline-flex w-fit items-center gap-1.5 text-sm text-white/75 hover:text-white">
            <ArrowLeftIcon aria-hidden weight="bold" className="size-3.5" />
            {back.label}
          </Link>
        ) : null}
        <div className="flex min-w-0 items-center gap-4">
          {media}
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold [overflow-wrap:anywhere]">{title}</h1>
            <div className="mt-0.5 text-sm text-white/75">{description}</div>
          </div>
        </div>
      </div>
      <nav
        aria-label="Assistant"
        className={`grid shrink-0 grid-cols-4 gap-1.5 p-1.5 lg:flex lg:w-3/5 lg:max-w-[40rem] lg:items-end ${compact ? "lg:h-24" : "lg:h-32"}`}
      >
        {SECTIONS.map(({ slug, label, hint, Glyph, tone, shape }) => {
          const active = path.startsWith(`${root}/${slug}`);
          return (
            <Link
              key={slug}
              href={`${root}/${slug}`}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-md px-1 py-2 text-[0.7rem] font-semibold text-night focus-visible:-outline-offset-4 focus-visible:outline-night sm:text-sm lg:min-w-fit lg:basis-0 lg:items-start lg:justify-end lg:p-3 ${tone} ${
                active ? "lg:h-full lg:grow-[2.4]" : "hover:brightness-110 max-lg:opacity-60 lg:h-3/4 lg:grow"
              }`}
            >
              <span aria-hidden className={`absolute -right-4 -top-4 hidden opacity-20 lg:block ${active ? "" : "invisible"}`}>
                <svg viewBox="0 0 40 40" fill="currentColor" className={compact ? "size-20" : "size-28"}>
                  {shape}
                </svg>
              </span>
              <Glyph aria-hidden weight={active ? "fill" : "duotone"} className="size-6 shrink-0" />
              <span className="whitespace-nowrap">
                {label}
                {active && !compact ? <span className="hidden text-xs font-normal lg:block">{hint}</span> : null}
              </span>
              {slug === "unanswered" && waiting ? (
                <span className="absolute right-1.5 top-1.5 rounded-md bg-night px-1.5 text-xs text-white">
                  {waiting}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
