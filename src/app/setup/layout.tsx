import type { Metadata } from "next";
import { Art } from "@/components/art";
import { Brand } from "@/components/brand";
import { Guard } from "@/components/guard";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Set up" };

export default function SetupLayout({ children }: LayoutProps<"/setup">) {
  return (
    <Guard>
      <div className="min-h-dvh bg-surface">
        <header className="flex h-16 items-center justify-between px-5">
          <Brand />
          <ButtonLink href="/workspaces" variant="quiet">
            Leave setup
          </ButtonLink>
        </header>
        <Art animated seed="ragbot-setup" cols={16} rows={1} className="h-16 w-full sm:h-20" />
        <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-10">{children}</main>
      </div>
    </Guard>
  );
}
