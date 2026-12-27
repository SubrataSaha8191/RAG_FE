import {
  BooksIcon,
  BuildingsIcon,
  ChatCircleTextIcon,
  CheckIcon,
  RobotIcon,
  SignOutIcon,
  UserIcon,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { Art } from "@/components/art";
import { Brand } from "@/components/brand";

const STEPS = [
  ["Account", "Who you are", UserIcon],
  ["Workspace", "Your business or team", BuildingsIcon],
  ["Assistant", "Name and abilities", RobotIcon],
  ["Knowledge", "What it answers from", BooksIcon],
  ["Try it", "Ask your first question", ChatCircleTextIcon],
] as const;

function Steps({ current }: { current: number }) {
  return (
    <nav aria-label="Setup progress" className="hidden lg:block">
      <ol className="grid gap-1.5">
        {STEPS.map(([name, detail, Glyph], i) => {
          const done = i < current;
          const now = i === current;
          return (
            <li
              key={name}
              aria-current={now ? "step" : undefined}
              className={`flex items-center gap-4 rounded-md p-3 ${now ? "bg-white/10" : ""}`}
            >
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-md ${
                  now ? "bg-signal text-night" : done ? "bg-accent text-white" : "bg-white/10 text-white/70"
                }`}
              >
                {done ? <CheckIcon aria-label="Done" weight="bold" className="size-5" /> : <Glyph aria-hidden weight="duotone" className="size-6" />}
              </span>
              <span className="min-w-0">
                <span className={`block ${now ? "font-semibold" : done ? "font-medium" : "text-white/70"}`}>{name}</span>
                <span className="block text-sm text-white/70">{detail}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** One full-screen setup step: the path on the left, the single task in the middle, what it builds on the right. */
export function SetupFrame({
  current,
  icon: Glyph,
  title,
  description,
  action,
  aside,
  children,
}: {
  current: number;
  icon: Icon;
  title: string;
  description: string;
  action?: React.ReactNode;
  aside: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div data-fit className="flex min-h-dvh flex-col bg-night lg:grid lg:grid-cols-[19rem_minmax(0,1fr)]">
      <div className="flex items-center justify-between gap-6 px-5 py-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:overflow-y-auto">
        <Brand />
        <Steps current={current} />
        <Art animated seed="ragbot-setup" cols={4} rows={2} className="mt-auto hidden w-full shrink-0 rounded-md lg:block [@media(max-height:760px)]:!hidden" />
        <Link href="/workspaces" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-white/75 hover:bg-white/10 hover:text-white">
          <SignOutIcon aria-hidden weight="duotone" className="size-5" />
          Leave setup
        </Link>
      </div>

      <div className="flex min-w-0 flex-1 flex-col bg-surface lg:my-3 lg:mr-6 lg:rounded-lg">
        <div className="px-4 pt-5 sm:px-8 lg:px-12 lg:pt-5">
          <p className="text-sm text-muted">
            Step {current + 1} of {STEPS.length}
            <span className="lg:hidden">: {STEPS[current][0]}</span>
          </p>
          <div aria-hidden className="mt-2 grid grid-cols-5 gap-1.5">
            {STEPS.map(([name], i) => (
              <span key={name} className={`h-2 rounded-sm ${i < current ? "bg-accent" : i === current ? "bg-signal" : "bg-field"}`} />
            ))}
          </div>
        </div>
        <main className="flex flex-1 items-center px-4 py-5 sm:px-8 lg:px-12">
          <div className="mx-auto grid w-full max-w-7xl items-start gap-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-12">
            <div className="stagger grid min-w-0 gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-5">
                  <span className="bob grid size-16 shrink-0 place-items-center rounded-md bg-night text-signal">
                    <Glyph aria-hidden weight="duotone" className="size-8" />
                  </span>
                  <div className="min-w-0">
                    <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
                    <p className="mt-1.5 max-w-lg text-muted">{description}</p>
                  </div>
                </div>
                {action}
              </div>
              {children}
            </div>
            <div className="rise min-w-0">{aside}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
