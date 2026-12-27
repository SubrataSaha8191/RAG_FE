"use client";

import {
  ArrowRightIcon,
  EnvelopeSimpleIcon,
  LockKeyIcon,
  QuestionIcon,
  QuotesIcon,
  ShieldCheckIcon,
  UserIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Art } from "@/components/art";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Input } from "@/components/ui/field";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/use-submit";

const POINTS = [
  [QuotesIcon, "Every answer shows the passage it came from"],
  [QuestionIcon, "It says when your content does not cover a question"],
  [ShieldCheckIcon, "Each workspace searches only its own content"],
] as const;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const { status, signIn } = useSession();
  const { busy, error, fields, submit } = useSubmit();
  const router = useRouter();

  useEffect(() => {
    if (status === "signed-in") router.replace("/workspaces");
  }, [status, router]);

  return (
    <div className="relative grid min-h-dvh bg-night">
      <Art animated seed="ragbot-signin" cols={12} rows={8} className="fixed inset-0 size-full" />
      <main className="relative flex items-center justify-center p-4 sm:p-8">
        <div className="rise grid w-full max-w-md overflow-hidden rounded-lg bg-surface lg:min-h-[calc(100dvh-8rem)] lg:max-w-[84rem] lg:grid-cols-2">
          <aside className="hidden flex-col justify-between gap-12 bg-night p-12 text-white lg:flex xl:p-16">
            <Link href="/" aria-label="RAGBOT home" className="w-fit">
              <Brand />
            </Link>
            <p className="text-4xl font-semibold leading-[1.1] tracking-[-0.025em] xl:text-5xl">
              Answers that show <span className="text-signal">where they came from.</span>
            </p>
            <ul className="stagger grid gap-4">
              {POINTS.map(([Glyph, text]) => (
                <li key={text} className="flex items-center gap-4 text-sm">
                  <span className="grid size-11 shrink-0 place-items-center rounded-md bg-white/10 text-signal">
                    <Glyph aria-hidden weight="duotone" className="size-6" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </aside>
          <form
            className="mx-auto grid w-full max-w-lg content-center gap-6 p-7 sm:p-12"
            onSubmit={(e) => {
              e.preventDefault();
              const body = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
              submit(() => signIn(mode, body));
            }}
          >
          <Link href="/" aria-label="RAGBOT home" className="w-fit lg:hidden">
            <Brand />
          </Link>
          <div>
            <h1 className="text-4xl font-semibold tracking-[-0.025em]">{register ? "Create your account" : "Sign in"}</h1>
            <p className="mt-2 text-muted">
              {register ? "Then we set up your first assistant, one step at a time." : "Continue to your assistants."}
            </p>
          </div>
          {error ? <Notice>{error}</Notice> : null}
          {register ? (
            <Input label="Your name" name="name" placeholder="Priya Sharma" icon={UserIcon} className="min-h-13" autoComplete="name" required maxLength={100} error={fields.name} />
          ) : null}
          <Input label="Email" name="email" placeholder="you@company.com" type="email" icon={EnvelopeSimpleIcon} className="min-h-13" autoComplete="email" required error={fields.email} />
          <Input
            label="Password"
            name="password"
            type="password"
            placeholder={register ? "Choose a password" : "Your password"}
            icon={LockKeyIcon}
            className="min-h-13"
            autoComplete={register ? "new-password" : "current-password"}
            required
            minLength={register ? 10 : undefined}
            hint={register ? "At least 10 characters." : undefined}
            error={fields.password}
          />
          <Button type="submit" busy={busy} className="min-h-13 text-base">
            {register ? "Create account" : "Sign in"}
            <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
          </Button>
          <p className="text-sm text-muted">
            {register ? "Already have an account? " : "New here? "}
            <Link href={register ? "/login" : "/register"} className="font-medium text-accent underline underline-offset-4">
              {register ? "Sign in" : "Create an account"}
            </Link>
          </p>
          </form>
        </div>
      </main>
    </div>
  );
}
