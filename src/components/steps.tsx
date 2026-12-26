import {
  BooksIcon,
  BuildingsIcon,
  ChatCircleTextIcon,
  CheckIcon,
  RobotIcon,
  UserIcon,
} from "@phosphor-icons/react/ssr";

const STEPS = [
  ["Account", "Who you are", UserIcon],
  ["Workspace", "Your business or team", BuildingsIcon],
  ["Assistant", "Name and abilities", RobotIcon],
  ["Knowledge", "What it answers from", BooksIcon],
  ["Try it", "Ask your first question", ChatCircleTextIcon],
] as const;

function Steps({ current }: { current: number }) {
  return (
    <nav aria-label="Setup progress">
      <p className="text-sm text-muted lg:hidden">
        Step <span className="font-mono">{current + 1}</span> of <span className="font-mono">{STEPS.length}</span>:{" "}
        <span className="font-medium text-ink">{STEPS[current][0]}</span>
      </p>
      <div aria-hidden className="mt-2 grid grid-cols-5 gap-1 lg:hidden">
        {STEPS.map(([name], i) => (
          <span key={name} className={`h-1.5 rounded-sm ${i <= current ? "bg-accent" : "bg-field"}`} />
        ))}
      </div>
      <ol className="hidden content-start gap-1 lg:grid">
        {STEPS.map(([name, detail, Glyph], i) => {
          const done = i < current;
          const now = i === current;
          return (
            <li
              key={name}
              aria-current={now ? "step" : undefined}
              className={`flex items-center gap-3 rounded-xl p-3 ${now ? "bg-accent-soft" : ""}`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-lg ${
                  now ? "bg-accent text-white" : done ? "bg-accent-soft text-accent" : "bg-field text-muted"
                }`}
              >
                {done ? <CheckIcon aria-label="Done" weight="bold" className="size-4" /> : <Glyph aria-hidden weight="duotone" className="size-5" />}
              </span>
              <span className="min-w-0">
                <span className={`block text-sm ${now || done ? "font-medium" : "text-muted"}`}>{name}</span>
                <span className="block text-xs text-muted">{detail}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** One setup step: where you are on the left, the single task on the right. */
export function SetupFrame({ current, children }: { current: number; children: React.ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      <Steps current={current} />
      <div className="stagger min-w-0">{children}</div>
    </div>
  );
}
