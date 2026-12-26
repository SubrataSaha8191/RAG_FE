"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Height of the sticky header, where pinned sections come to rest. */
const HEADER = 64;

/**
 * Every scroll effect on the landing page. The markup is written in its finished,
 * readable state; effects only set where things start from, so nothing is hidden
 * without script or for people who prefer less motion.
 */
export function LandingMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          wide: "(min-width: 1024px) and (min-height: 640px)",
        },
        ({ conditions }) => {
          const { motion, wide } = conditions as { motion: boolean; wide: boolean };
          if (!motion) return;

          const undo: (() => void)[] = [];
          /*
           * Holds a section still while its track scrolls past. This uses CSS
           * sticky, not ScrollTrigger pinning: pinning is applied by script and can
           * lag a frame behind, flashing whatever lies underneath.
           */
          const hold = (track: HTMLElement, distance: () => number) => {
            const section = track.firstElementChild as HTMLElement;
            const size = () => {
              track.style.height = `${section.offsetHeight + distance()}px`;
            };
            gsap.set(section, { position: "sticky", top: HEADER });
            size();
            ScrollTrigger.addEventListener("refreshInit", size);
            undo.push(() => {
              ScrollTrigger.removeEventListener("refreshInit", size);
              track.style.height = "";
              gsap.set(section, { clearProps: "position,top" });
            });
            return { trigger: track, start: `top ${HEADER}`, end: () => `+=${distance()}` };
          };

          // 1. hero: the picture breaks apart as you leave it
          const hero = { trigger: q("[data-hero]")[0], start: `top ${HEADER}`, end: "bottom top", scrub: 0.6 };
          gsap.to(q("[data-hero] .art-scatter"), {
            x: () => gsap.utils.random(-90, 90),
            y: () => gsap.utils.random(-160, 60),
            rotation: () => gsap.utils.random(-120, 120),
            transformOrigin: "50% 50%",
            ease: "none",
            scrollTrigger: hero,
          });
          gsap.to(q("[data-hero-copy]"), { y: 90, opacity: 0.2, ease: "none", scrollTrigger: hero });

          // 2. the story: document, passages, question, cited answer
          const story = q("[data-story]")[0] as HTMLElement;
          const passages = q("[data-passage]");
          const captions = q("[data-caption]");
          const middle = (passages.length - 1) / 2;
          gsap.set(passages, { y: (i) => (middle - i) * 10, borderRadius: 0, opacity: 1 });
          // the match starts as plain as the others and is only picked out once asked
          gsap.set(q("[data-match]"), { backgroundColor: "#ffffff" });
          gsap.set(q("[data-question]"), { autoAlpha: 0, y: -40 });
          gsap.set(q("[data-answer]"), { autoAlpha: 0, y: 60 });
          gsap.set(captions.slice(1), { opacity: 0.25 });

          const tl = gsap.timeline({
            defaults: { duration: 1, ease: "power2.inOut" },
            scrollTrigger: wide
              ? { ...hold(story, () => 2200), scrub: 0.8 }
              : { trigger: q("[data-stage]")[0], start: "top 80%", end: "bottom 55%", scrub: 0.8 },
          });
          const caption = (i: number) =>
            tl.to(captions, { opacity: (n) => (n === i ? 1 : 0.25), duration: 0.4 }, "<");

          tl.to(passages, { y: 0, x: (i) => (i % 2 ? 18 : -18), borderRadius: 12, stagger: 0.08 });
          caption(1);
          tl.to(passages, { x: 0 }, "+=0.3").to(q("[data-question]"), { autoAlpha: 1, y: 0 }, "<");
          caption(2);
          // fromTo: a start value read off the page at the wrong moment could leave rows invisible
          tl.fromTo(
            q("[data-passage]:not([data-match])"),
            { opacity: 1, scale: 1 },
            { opacity: 0.28, scale: 0.96, immediateRender: false },
          )
            .to(q("[data-match]"), { backgroundColor: "#ffd84d", color: "#14201c", scale: 1.05 }, "<")
            .to(q("[data-answer]"), { autoAlpha: 1, y: 0 }, "+=0.3");
          caption(3);
          tl.to({}, { duration: 0.6 });

          // 3. statement: words come into focus as they are read
          gsap.fromTo(
            q("[data-word]"),
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: q("[data-statement]")[0], start: "top 75%", end: "bottom 55%", scrub: true },
            },
          );

          // 4. content types travel sideways while the page is held
          const rail = q("[data-rail]")[0];
          if (wide) {
            const travel = () => Math.max(0, rail.scrollWidth - rail.parentElement!.clientWidth);
            gsap.to(rail, {
              x: () => -travel(),
              ease: "none",
              scrollTrigger: { ...hold(q("[data-sources]")[0], travel), scrub: 0.6, invalidateOnRefresh: true },
            });
          }

          // 5. promises slide in from alternate sides
          q("[data-slide]").forEach((row: Element, i: number) => {
            // movement only: these rows are never made invisible
            gsap.fromTo(
              row,
              { xPercent: i % 2 ? 24 : -24 },
              { xPercent: 0, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "top 65%", scrub: 0.5 } },
            );
          });

          // 6. role cards pile up, each one settling behind the next
          const cards = q("[data-stack]");
          cards.slice(0, -1).forEach((card: Element, i: number) => {
            gsap.to(card.firstElementChild, {
              scale: 0.9 + i * 0.025,
              ease: "none",
              scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 30%", scrub: true },
            });
          });

          // 7. closing picture drifts behind its card
          gsap.fromTo(
            q("[data-drift]"),
            { yPercent: -14, scale: 1.3 },
            {
              yPercent: 14,
              scale: 1.3,
              ease: "none",
              scrollTrigger: { trigger: q("[data-closing]")[0], start: "top bottom", end: "bottom top", scrub: true },
            },
          );

          // re-measure whenever the page changes height, or effects fire at the wrong places
          let height = 0;
          let pending = 0;
          const sizes = new ResizeObserver(([entry]) => {
            const next = Math.round(entry.contentRect.height);
            if (next === height) return;
            height = next;
            window.clearTimeout(pending);
            pending = window.setTimeout(() => ScrollTrigger.refresh(), 150);
          });
          sizes.observe(root.current!);
          return () => {
            window.clearTimeout(pending);
            sizes.disconnect();
            undo.forEach((revert) => revert());
          };
        },
      );
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
