"use client";

import { CheckIcon, EyeIcon, EyeSlashIcon, type Icon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { Dropdown } from "./dropdown";

const control =
  "w-full rounded-md bg-field text-base text-ink placeholder:text-muted/70 focus:bg-surface focus:outline-2 focus:outline-accent aria-invalid:bg-danger-soft sm:text-sm";

type Shared = { label: string; hint?: string; error?: string };

function Wrapper({ label, hint, error, id, children }: Shared & { id: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error || hint ? (
        <p id={`${id}-note`} className={`text-sm ${error ? "text-danger" : "text-muted"}`}>
          {error || hint}
        </p>
      ) : null}
    </div>
  );
}

const described = (id: string, hint?: string, error?: string) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": hint || error ? `${id}-note` : undefined,
});

/** Leading icon in its own ruled cell. */
function Led({ icon: Icon, children }: { icon?: Icon; children: React.ReactNode }) {
  if (!Icon) return children;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-0 z-10 grid w-11 place-items-center text-muted">
        <Icon aria-hidden weight="duotone" className="size-[1.15rem]" />
      </span>
      {children}
    </div>
  );
}

export function Input({
  label,
  hint,
  error,
  icon,
  ...props
}: Shared & { icon?: Icon } & React.ComponentProps<"input">) {
  const id = useId();
  const secret = props.type === "password";
  const [shown, setShown] = useState(false);
  const Eye = shown ? EyeSlashIcon : EyeIcon;
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <Led icon={icon}>
        <div className="relative">
          <input
            {...props}
            {...described(id, hint, error)}
            type={secret && shown ? "text" : props.type}
            className={`${control} min-h-11 ${secret ? "pr-12" : "pr-3"} ${icon ? "pl-11" : "pl-3"} ${props.className ?? ""}`}
          />
          {secret ? (
            <button
              type="button"
              onClick={() => setShown(!shown)}
              aria-label={shown ? "Hide password" : "Show password"}
              aria-controls={id}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-md text-muted hover:text-ink"
            >
              <Eye aria-hidden weight="duotone" className="size-5" />
            </button>
          ) : null}
        </div>
      </Led>
    </Wrapper>
  );
}

export function Textarea({ label, hint, error, ...props }: Shared & React.ComponentProps<"textarea">) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <textarea {...props} {...described(id, hint, error)} className={`${control} ${props.className ?? "min-h-56"} px-3 py-2.5 leading-6`} />
    </Wrapper>
  );
}

export function Select({
  label,
  hint,
  error,
  ...props
}: Shared & Omit<React.ComponentProps<typeof Dropdown>, "id" | "aria-describedby">) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <Dropdown {...props} id={id} aria-describedby={hint || error ? `${id}-note` : undefined} />
    </Wrapper>
  );
}

/** A boxed choice with its consequence written under it. */
export function Choice({
  title,
  detail,
  icon: Icon,
  ...props
}: { title: string; detail: string; icon: Icon } & React.ComponentProps<"input">) {
  return (
    <label className="group relative flex cursor-pointer items-start gap-4 rounded-md bg-surface p-4 transition hover:bg-field has-checked:bg-accent-soft has-disabled:cursor-not-allowed has-disabled:hover:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
      <input type="radio" className="sr-only" {...props} />
      <span className="grid size-12 shrink-0 place-items-center rounded-md bg-field text-accent group-has-checked:bg-accent group-has-checked:text-white group-has-disabled:text-muted">
        <Icon aria-hidden weight="duotone" className="size-6" />
      </span>
      <span className="min-w-0 flex-1 pr-5">
        <span className="block font-medium group-has-disabled:text-muted">{title}</span>
        <span className="mt-0.5 block text-sm leading-5 text-muted">{detail}</span>
      </span>
      <span className="absolute right-3 top-3 hidden size-6 place-items-center rounded-md bg-accent text-white group-has-checked:grid">
        <CheckIcon aria-hidden weight="bold" className="size-3.5" />
      </span>
    </label>
  );
}
