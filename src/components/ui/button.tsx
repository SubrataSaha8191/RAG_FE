import Link from "next/link";

type Variant = "primary" | "secondary" | "quiet" | "danger";

const base =
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg transition active:scale-[0.97] px-4 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-50";
const variants: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent-strong",
  secondary: "bg-field text-ink hover:bg-accent-soft",
  quiet: "text-accent hover:bg-accent-soft",
  danger: "bg-danger text-white hover:brightness-90",
};
export const buttonClass = (variant: Variant = "primary", extra = "") => `${base} ${variants[variant]} ${extra}`;

type ButtonProps = React.ComponentProps<"button"> & { variant?: Variant; busy?: boolean };

export function Button({ variant, busy, className, children, disabled, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, className)} disabled={disabled || busy} aria-busy={busy} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  className,
  ...props
}: React.ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
