"use client";

import { CheckSquareIcon, QuestionIcon } from "@phosphor-icons/react";
import { useState } from "react";

const EXAMPLES = [
  {
    question: "How long do I have to return an item?",
    answer: "You can return unused items within 45 days of delivery.",
    source: {
      title: "Returns policy",
      before: "Customers may return ",
      quote: "unused items within 45 days of delivery",
      after: " for a full refund.",
    },
  },
  {
    question: "What does express delivery cost?",
    answer: "Express delivery costs 12 dollars.",
    source: {
      title: "Shipping policy",
      before: "Express delivery takes 3 working days and ",
      quote: "costs 12 dollars",
      after: ".",
    },
  },
  { question: "Do you sell gift cards?", answer: "I don't have enough verified information in the knowledge base to answer that.", source: null },
];

/** A scripted example: pick a question and see what backs the answer. */
export function Demo() {
  const [at, setAt] = useState(0);
  const { answer, question, source } = EXAMPLES[at];
  return (
    <div className="grid gap-3 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="grid content-start gap-2">
        {EXAMPLES.map((e, i) => (
          <button
            key={e.question}
            type="button"
            aria-pressed={i === at}
            onClick={() => setAt(i)}
            className={`rounded-xl p-4 text-left text-sm font-medium transition ${
              i === at ? "bg-signal text-night" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {e.question}
          </button>
        ))}
        <p className="px-1 pt-2 text-sm text-white/65">An example with sample content.</p>
      </div>
      <div className="min-h-80 rounded-2xl bg-surface p-5 text-ink sm:p-8" aria-live="polite">
        {/* re-keyed so each pick plays in */}
        <div key={at} className="stagger">
        <p className="ml-auto w-fit max-w-[85%] rounded-xl bg-accent px-4 py-2.5 text-white">{question}</p>
        {source ? (
          <>
            <p className="mt-6 text-lg">
              {answer}
              <sup className="ml-1 rounded-sm bg-mark px-1 font-mono text-xs font-semibold">1</sup>
            </p>
            <div className="mt-6 rounded-xl bg-tone p-4">
              <p className="flex items-center gap-2 text-sm font-medium">
                <CheckSquareIcon aria-hidden weight="duotone" className="size-5 text-accent" />
                {source.title}
              </p>
              <p className="mt-2 text-muted">
                {source.before}
                <mark className="bg-mark text-ink">{source.quote}</mark>
                {source.after}
              </p>
            </div>
          </>
        ) : (
          <div className="mt-6 rounded-xl bg-warn-soft p-4">
            <p className="flex items-center gap-2 text-sm font-medium text-warn">
              <QuestionIcon aria-hidden weight="duotone" className="size-5" />
              Not covered by your content
            </p>
            <p className="mt-2">{answer}</p>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
