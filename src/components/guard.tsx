"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loading, Notice } from "@/components/ui/feedback";
import { useSession } from "@/lib/session";

/** Renders its children only for a signed-in user. The backend enforces access; this only routes. */
export function Guard({ children }: { children: React.ReactNode }) {
  const { status, retry } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (status === "signed-out") router.replace("/login");
  }, [status, router]);

  if (status === "signed-in") return children;
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      {status === "unreachable" ? (
        <Notice>
          The server cannot be reached. <Button variant="secondary" onClick={retry}>Try again</Button>
        </Notice>
      ) : (
        <Loading label="Checking your session" />
      )}
    </main>
  );
}
