import {
  CaretDownIcon,
  ChatCircleTextIcon,
  CheckSquareIcon,
  EyeIcon,
  LightningIcon,
  PencilSimpleIcon,
  QuestionIcon,
  QuotesIcon,
  ShieldCheckIcon,
  TrashIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { createElement } from "react";
import { Art } from "@/components/art";
import { Brand } from "@/components/brand";
import { AccountLinks } from "@/components/landing/account-links";
import { Demo } from "@/components/landing/demo";
import { LandingMotion } from "@/components/landing/motion";
import { Story } from "@/components/landing/story";
import { SOURCE_TYPES } from "@/lib/sources";

export const metadata: Metadata = {
  title: { absolute: "RAGBOT: answers that show where they came from" },
  description: "Build an assistant that answers from your own content and shows the source of every answer.",
};

const NAV = [
  ["#how", "How it works"],
  ["#sources", "Content"],
  ["#proof", "Answers"],
  ["#trust", "Trust"],
  ["#faq", "Questions"],
];

const PROMISES = [
  [QuotesIcon, "Every answer shows its source", "You can read the passage an answer came from and judge it yourself."],
  [QuestionIcon, "It says when it does not know", "If your content does not cover a question, the assistant tells the person."],
  [ShieldCheckIcon, "Your workspace stays separate", "An assistant searches only the content of its own workspace."],
  [TrashIcon, "Delete means stop using", "Remove a source and the assistant stops answering from it."],
] as const;

const ROLE_TONES = ["bg-night text-white", "bg-cobalt text-white", "bg-signal text-night", "bg-sun text-night"];

const STATEMENT = "If it is in your content, you get the answer and the passage. If it is not, you are told.";

const ROLES = [
  [ShieldCheckIcon, "Owner", "Full control of the workspace, its team and its settings."],
  [UsersThreeIcon, "Admin", "Manages the team, workspace settings, assistants and content."],
  [PencilSimpleIcon, "Editor", "Creates assistants and manages their content."],
  [EyeIcon, "Viewer", "Reads and tests, without changing anything."],
] as const;

const FAQ = [
  [
    "What can I add as content?",
    "PDF, Word, text and Markdown files up to 20 MB, pasted text, a single web page, a website followed from a starting address, or the pages listed in a sitemap.",
  ],
  [
    "Where does my content go?",
    "It is stored for your workspace and split into passages that can be searched. To write answers, passages are sent to the AI model provider, currently Google Gemini.",
  ],
  ["Can the assistant take actions, such as creating a ticket?", "Not yet. Assistants answer questions today. Actions are not switched on."],
  [
    "Can I put the assistant on my website?",
    "Not yet. You can test your assistants in the dashboard. A website widget is not available.",
  ],
  [
    "What happens when my content changes?",
    "Choose Re-read on a source to read it again, or delete it and add the new version.",
  ],
] as const;

const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-8 xl:max-w-[88rem] 2xl:max-w-[108rem]";
const h2 = "text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl";

export default function Home() {
  return (
    <div className="bg-surface">
      <header className="sticky top-0 z-20 bg-surface">
        <div className={`${wrap} flex h-16 items-center justify-between gap-4`}>
          <Link href="/" aria-label="RAGBOT home">
            <Brand />
          </Link>
          <nav aria-label="Page" className="hidden gap-1 lg:flex">
            {NAV.map(([href, label]) => (
              <a key={href} href={href} className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-tone hover:text-ink">
                {label}
              </a>
            ))}
          </nav>
          <span className="hidden sm:block">
            <AccountLinks />
          </span>
          <Link href="/login" className="text-sm font-medium text-accent sm:hidden">
            Sign in
          </Link>
        </div>
      </header>

      <LandingMotion>
      <main className="story overflow-x-clip">
        <section data-hero className={`${wrap} pt-6 sm:pt-10`}>
          {/* only the text side is a card: the art has no box, so it can dissolve into the page */}
          <div className="lg:grid lg:min-h-[clamp(32rem,calc(100svh-9rem),46rem)] lg:grid-cols-[1.15fr_1fr]">
            <div className="grid rounded-t-2xl bg-night text-white lg:rounded-l-2xl lg:rounded-tr-none">
            <div data-hero-copy className="stagger self-center p-7 sm:p-14">
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
                Answers that show <span className="text-signal">where they came from.</span>
              </h1>
              <p className="mt-5 max-w-md text-lg text-white/75">
                Build an assistant from your own documents and website. It answers from them and points to the passage.
              </p>
              <div className="mt-8">
                <AccountLinks large />
              </div>
            </div>
            </div>
            <div className="relative overflow-hidden [mask-image:var(--fade-down)] lg:-ml-px lg:[mask-image:var(--fade-right)]">
              <Art animated seed="ragbot-hero" cols={8} rows={6} className="h-80 w-full lg:absolute lg:inset-0 lg:h-full" />
              <span aria-hidden className="absolute -inset-px bg-[image:var(--shade-top)] lg:bg-[image:var(--shade-left)]" />
            </div>
          </div>
        </section>

        <Story />

        <section data-statement className={`${wrap} py-28 sm:py-44`}>
          <p className="max-w-5xl text-4xl font-semibold leading-[1.12] tracking-[-0.03em] sm:text-7xl">
            {STATEMENT.split(" ").map((word, i) => (
              <span key={i} data-word>
                {word}{" "}
              </span>
            ))}
          </p>
        </section>

        {/* the dark backing covers the whole distance the section is held for */}
        <div id="sources" data-sources className="scroll-mt-16 bg-night">
        <section className="overflow-hidden bg-night py-20 text-white lg:flex lg:min-h-[calc(100svh-4rem)] lg:flex-col lg:justify-center lg:py-8">
          <div className={wrap}>
            <h2 className={h2}>Bring the content you already have</h2>
            <p className="mt-4 text-white/75">No rewriting into question and answer pairs.</p>
            <div className="mt-10">
              <ul data-rail className="grid gap-4 lg:flex lg:w-max">
                {SOURCE_TYPES.map((s) => (
                  <li key={s.type} className={`flex flex-col overflow-hidden rounded-2xl lg:h-[24rem] lg:w-[26rem] ${s.tone}`}>
                    <Art seed={`source-${s.type}`} cols={6} rows={2} className="h-32 w-full lg:h-40" />
                    <div className="flex flex-1 flex-col justify-between gap-6 p-7">
                      {createElement(s.icon, { "aria-hidden": true, weight: "duotone", className: "size-12" })}
                      <div>
                        <h3 className="text-3xl font-semibold tracking-[-0.02em]">{s.title}</h3>
                        <p className="mt-2">{s.detail}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        </div>

        <section id="proof" className={`${wrap} scroll-mt-20 py-20 sm:py-28`}>
          <div className="rounded-2xl bg-night p-5 sm:p-12">
            <h2 className={`${h2} text-white`}>Check the answer, not just read it</h2>
            <p className="mb-10 mt-4 text-white/75">Pick a question and see what stands behind the reply.</p>
            <Demo />
          </div>
        </section>

        <section id="trust" className={`${wrap} scroll-mt-20 pb-24 sm:pb-36`}>
          <h2 className={`${h2} max-w-2xl`}>Reasons to believe an answer</h2>
          <ul className="mt-12 grid gap-4">
            {PROMISES.map(([Glyph, title, text], i) => (
              <li
                key={title}
                data-slide
                className={`flex flex-col gap-5 rounded-2xl p-7 sm:flex-row sm:items-center sm:gap-10 sm:p-10 ${
                  i % 2 ? "bg-accent-soft lg:ml-24" : "bg-tone lg:mr-24"
                }`}
              >
                <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-night text-signal">
                  <Glyph aria-hidden weight="duotone" className="size-10" />
                </span>
                <div>
                  <h3 className="text-2xl font-semibold tracking-[-0.02em] sm:text-4xl">{title}</h3>
                  <p className="mt-2 text-muted sm:text-lg">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="team" className={`${wrap} pb-24 sm:pb-36`}>
          <h2 id="team" className={h2}>
            Work on it as a team
          </h2>
          <p className="mt-4 max-w-xl text-muted">Add teammates who have an account and choose what each one can do.</p>
          <ul className="mt-12 grid gap-6">
            {ROLES.map(([Glyph, role, text], i) => (
              <li key={role} data-stack className="sticky" style={{ top: `${6 + i * 1.5}rem` }}>
                <div className={`flex min-h-64 origin-top flex-col justify-between gap-8 rounded-2xl p-8 sm:p-12 ${ROLE_TONES[i]}`}>
                  <Glyph aria-hidden weight="duotone" className="size-14" />
                  <div>
                    <h3 className="text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">{role}</h3>
                    <p className="mt-2 max-w-md sm:text-lg">{text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="kinds" className={`${wrap} py-20 sm:py-28`}>
          <h2 id="kinds" className={h2}>
            What an assistant can do
          </h2>
          <div className="mt-10 grid gap-3 lg:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl bg-signal p-8 text-night sm:p-10">
              <ChatCircleTextIcon aria-hidden weight="duotone" className="size-12" />
              <h3 className="mt-8 text-2xl font-semibold">Answer questions</h3>
              <p className="mt-2 max-w-md">
                Replies from your content with the source of each answer, and keeps the conversation so you can return to it.
              </p>
              <p className="mt-6 flex items-center gap-2 text-sm font-medium">
                <CheckSquareIcon aria-hidden weight="duotone" className="size-5" />
                Available now
              </p>
            </div>
            <div className="rounded-2xl bg-tone p-8 sm:p-10">
              <LightningIcon aria-hidden weight="duotone" className="size-12 text-muted" />
              <h3 className="mt-8 text-2xl font-semibold">Take actions</h3>
              <p className="mt-2 text-muted">
                Assistants that carry out tasks, with a person approving the sensitive ones. This is not switched on yet.
              </p>
            </div>
          </div>
        </section>

        <section id="faq" className={`${wrap} grid scroll-mt-20 gap-10 pb-20 sm:pb-28 lg:grid-cols-[1fr_1.6fr]`}>
          <h2 className={`${h2}`}>Questions people ask</h2>
          <div className="grid content-start gap-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-xl bg-tone p-5 open:bg-accent-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <CaretDownIcon aria-hidden weight="bold" className="size-4 shrink-0 group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-6">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section data-closing aria-labelledby="start" className="relative grid min-h-[28rem] place-items-center overflow-hidden bg-night p-4">
          <div data-drift className="absolute inset-0">
            <Art animated seed="ragbot-closing" cols={12} rows={4} className="size-full" />
          </div>
          <div className="relative rounded-2xl bg-surface p-8 text-center sm:p-12">
            <h2 id="start" className={h2}>
              Put your content to work
            </h2>
            <p className="mb-7 mt-3 text-muted">Set up your first assistant one step at a time.</p>
            <div className="flex justify-center">
              <AccountLinks large />
            </div>
          </div>
        </section>
      </main>
      </LandingMotion>

      <footer className="bg-night py-10 text-white">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-4`}>
          <Brand />
          <nav aria-label="Footer" className="flex flex-wrap gap-5 text-sm text-white/75">
            {NAV.map(([href, label]) => (
              <a key={href} href={href} className="hover:text-white">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
