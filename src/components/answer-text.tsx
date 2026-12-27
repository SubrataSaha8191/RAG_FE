/** The little formatting a model writes (lists, headings, bold) plus [1] citations. Text only, never HTML. */

type Cite = (n: number) => void;

function Inline({ text, known, onCite }: { text: string; known: Set<number>; onCite: Cite }) {
  return text.split(/(\*\*[^*]+\*\*|\[\d+(?:\s*,\s*\d+)*\])/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const numbers = /^\[([\d\s,]+)\]$/.exec(part)?.[1].split(",").map(Number);
    if (!numbers?.every((n) => known.has(n))) return part;
    return numbers.map((n) => (
      <button
        key={`${i}-${n}`}
        type="button"
        onClick={() => onCite(n)}
        aria-label={`Show source ${n}`}
        className="ml-1 inline-grid h-[1.15rem] min-w-[1.15rem] -translate-y-px place-items-center rounded-[4px] bg-mark px-1 align-middle leading-none font-mono text-[0.7rem] font-semibold text-ink hover:bg-night hover:text-signal"
      >
        {n}
      </button>
    ));
  });
}

type Block = { kind: "p" | "ul" | "ol" | "h"; lines: string[] };

function blocks(text: string): Block[] {
  const out: Block[] = [];
  let gap = true;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      gap = true;
      continue;
    }
    const bullet = /^[*\-•]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    const heading = /^#{1,4}\s+(.*)$/.exec(line);
    const kind = bullet ? "ul" : numbered ? "ol" : heading ? "h" : "p";
    const value = (bullet ?? numbered ?? heading)?.[1] ?? line;
    const last = out[out.length - 1];
    // blank lines inside a list do not start a new one, so numbering carries on
    if (last?.kind === kind && kind !== "h" && (!gap || kind !== "p")) last.lines.push(value);
    else out.push({ kind, lines: [value] });
    gap = false;
  }
  return out;
}

export function AnswerText({ text, known, onCite }: { text: string; known: Set<number>; onCite: Cite }) {
  const inline = (value: string) => <Inline text={value} known={known} onCite={onCite} />;
  return (
    <div className="grid gap-3 break-words leading-7">
      {blocks(text).map((block, i) => {
        if (block.kind === "h") {
          return (
            <h3 key={i} className="font-semibold">
              {inline(block.lines[0])}
            </h3>
          );
        }
        if (block.kind === "p") return <p key={i}>{inline(block.lines.join(" "))}</p>;
        const List = block.kind;
        return (
          <List key={i} className="grid gap-1.5">
            {block.lines.map((line, n) => (
              <li key={n} className="flex items-start gap-3">
                {block.kind === "ul" ? (
                  <span aria-hidden className="mt-[0.65rem] size-2 shrink-0 rounded-[2px] bg-accent" />
                ) : (
                  <span aria-hidden className="mt-1 grid size-5 shrink-0 place-items-center rounded-md bg-accent-soft font-mono text-xs font-semibold text-accent-strong">
                    {n + 1}
                  </span>
                )}
                <span className="min-w-0">{inline(line)}</span>
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
