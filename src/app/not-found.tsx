import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto grid max-w-md gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">This page does not exist</h1>
      <ButtonLink href="/workspaces">Go to your workspaces</ButtonLink>
    </main>
  );
}
