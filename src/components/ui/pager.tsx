import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr";
import type { Page } from "@/lib/types";
import { Button } from "./button";

export function Pager({ page, onPage }: { page: Page<unknown>["pagination"]; onPage: (n: number) => void }) {
  if (!page || page.totalPages < 2) return null;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-end gap-3 text-sm">
      <Button variant="secondary" disabled={page.page <= 1} onClick={() => onPage(page.page - 1)}>
        <CaretLeftIcon aria-hidden weight="bold" className="size-4" />
        Previous
      </Button>
      <span className="text-muted">
        {page.page} of {page.totalPages}
      </span>
      <Button variant="secondary" disabled={page.page >= page.totalPages} onClick={() => onPage(page.page + 1)}>
        Next
        <CaretRightIcon aria-hidden weight="bold" className="size-4" />
      </Button>
    </nav>
  );
}
