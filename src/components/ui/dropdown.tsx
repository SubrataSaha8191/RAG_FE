"use client";

import { CaretDownIcon, CheckIcon, type Icon } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";

export type Option = {
  value: string;
  label: string;
  detail?: string;
  /** drawn before the label: an icon, or anything small such as an emblem */
  media?: React.ReactNode;
  disabled?: boolean;
};

type Props = {
  options: Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** also sends the choice with the surrounding form */
  name?: string;
  icon?: Icon;
  disabled?: boolean;
  dark?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
};

/** A select drawn in the app's own style, with the keyboard behaviour of a listbox. */
export function Dropdown({ options, value, defaultValue, onChange, name, icon: Glyph, disabled, dark, id, ...aria }: Props) {
  const own = useId();
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const current = value ?? inner;
  const selected = options.find((o) => o.value === current);
  const listId = `${own}-list`;

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${own}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, own]);

  function show() {
    setActive(Math.max(0, options.findIndex((o) => o.value === current)));
    setOpen(true);
  }
  function choose(option: Option) {
    if (option.disabled) return;
    setOpen(false);
    if (option.value === current) return;
    setInner(option.value);
    onChange?.(option.value);
  }
  /** the next choosable option from `from`, going `step` */
  function move(from: number, step: number) {
    for (let i = from + step; i >= 0 && i < options.length; i += step) if (!options[i].disabled) return setActive(i);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Tab") return setOpen(false);
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(active, 1),
      ArrowUp: () => move(active, -1),
      Home: () => move(-1, 1),
      End: () => move(options.length, -1),
      Enter: () => choose(options[active]),
      " ": () => choose(options[active]),
      Escape: () => setOpen(false),
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    }
  }

  return (
    <div ref={root} className="relative min-w-0">
      {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${own}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        {...aria}
        className={`flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm transition disabled:opacity-60 ${
          dark ? "bg-white/10 text-white hover:bg-white/15" : "bg-field text-ink hover:bg-accent-soft"
        }`}
      >
        {selected?.media ?? (Glyph ? <Glyph aria-hidden weight="duotone" className="size-5 shrink-0 opacity-70" /> : null)}
        <span className="min-w-0 flex-1 truncate font-medium">{selected?.label}</span>
        <CaretDownIcon aria-hidden weight="bold" className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 grid max-h-72 min-w-48 gap-0.5 overflow-y-auto rounded-md bg-surface p-1.5 text-ink shadow-[0_18px_50px_-12px_rgb(8_38_29/0.45)]"
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${own}-${i}`}
              role="option"
              aria-selected={o.value === current}
              aria-disabled={o.disabled}
              // keeps focus on the button, so the list does not close before the click lands
              onMouseDown={(e) => e.preventDefault()}
              onPointerEnter={() => !o.disabled && setActive(i)}
              onClick={() => choose(o)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2.5 text-sm aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${
                i === active ? "bg-accent-soft" : ""
              }`}
            >
              {o.media}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{o.label}</span>
                {o.detail ? <span className="block text-xs text-muted">{o.detail}</span> : null}
              </span>
              {o.value === current ? <CheckIcon aria-hidden weight="bold" className="size-4 shrink-0 text-accent" /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
