"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { useId, useRef, useState } from "react";
import { Button, buttonClass } from "./button";
import { Notice } from "./feedback";

type Props = {
  label: string;
  title: string;
  consequence: string;
  onConfirm: () => Promise<unknown>;
};

/** The question asked before something is lost. Open it with `ref.current.showModal()`. */
export function ConfirmDialog({ ref, label, title, consequence, onConfirm }: Props & { ref: React.RefObject<HTMLDialogElement | null> }) {
  const heading = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      ref.current?.close();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={heading}
      onClose={() => setError("")}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg bg-surface p-6 text-left text-ink backdrop:bg-ink/50"
    >
      <h2 id={heading} className="text-lg font-semibold">
        {title}
      </h2>
      <p className="mt-2 text-sm text-muted">{consequence}</p>
      {error ? (
        <div className="mt-4">
          <Notice>{error}</Notice>
        </div>
      ) : null}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={() => ref.current?.close()}>
          Cancel
        </Button>
        <Button variant="danger" busy={busy} onClick={confirm}>
          {label}
        </Button>
      </div>
    </dialog>
  );
}

/** A destructive action that says what will be lost before it happens. */
export function ConfirmButton(props: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className={buttonClass("quiet", "text-danger hover:bg-danger-soft")}
        onClick={() => ref.current?.showModal()}
      >
        <TrashIcon aria-hidden weight="duotone" className="size-4" />
        {props.label}
      </button>
      <ConfirmDialog ref={ref} {...props} />
    </>
  );
}
