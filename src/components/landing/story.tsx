import { FileTextIcon, QuotesIcon } from "@phosphor-icons/react/ssr";

const CAPTIONS = [
  ["You add a document", "A policy, a manual or a page from your website."],
  ["It is split into passages", "Each passage can be found on its own."],
  ["A question finds the right one", "Your content is searched for what answers it."],
  ["The answer cites it", "The reply carries the passage it came from."],
];

const PASSAGES = [
  "Orders are packed within one working day.",
  "Express delivery takes 3 working days.",
  "Customers may return unused items within 45 days.",
  "Refunds go back to the original payment method.",
  "Gift wrapping is chosen at checkout.",
];
const MATCH = 2;

/** How a document becomes a cited answer, played by scrolling. */
export function Story() {
  return (
    <div id="how" data-story className="scroll-mt-16 bg-surface">
    <section className="bg-surface py-20 lg:flex lg:min-h-[calc(100svh-4rem)] lg:items-center lg:py-6">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-8 xl:max-w-[88rem] 2xl:max-w-[108rem] lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">From your page to a proven answer</h2>
          <ol className="mt-8 grid gap-6">
            {CAPTIONS.map(([title, text]) => (
              <li key={title} data-caption>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div data-stage className="rounded-2xl bg-night p-5 sm:p-8">
          <p data-question className="ml-auto w-fit rounded-xl bg-signal px-4 py-2.5 text-sm font-medium text-night">
            Can I send something back?
          </p>
          <p className="mb-4 mt-4 flex items-center gap-2 text-sm text-white/65">
            <FileTextIcon aria-hidden weight="duotone" className="size-5" />
            store-policy.txt, sample content
          </p>
          <ul className="grid gap-2.5">
            {PASSAGES.map((text, i) => (
              <li
                key={text}
                data-passage
                data-match={i === MATCH ? "" : undefined}
                className={`rounded-xl px-4 py-3 text-sm ${i === MATCH ? "bg-mark text-ink" : "bg-surface text-ink"}`}
              >
                {text}
              </li>
            ))}
          </ul>
          <div data-answer className="mt-5 rounded-xl bg-accent p-4 text-white">
            <p>
              Yes. Unused items can be returned within 45 days.
              <sup className="ml-1 rounded-sm bg-mark px-1 font-mono text-xs font-semibold text-ink">1</sup>
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-white/75">
              <QuotesIcon aria-hidden weight="duotone" className="size-5" />
              From store-policy.txt
            </p>
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
