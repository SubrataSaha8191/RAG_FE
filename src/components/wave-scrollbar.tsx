"use client";

import { useEffect, useRef } from "react";

const WIDTH = 24;
const MID = WIDTH / 2;
const SWAY = 3.5;
/** half the gap between the two edges of the tube */
const HALF = 2.75;
const PERIOD = 28;
const MIN_LENGTH = 72;
/** a page barely taller than the screen must not get a wave from top to bottom */
const MAX_LENGTH = 140;
const LINGER = 900;
/** height of the half oval that closes each end */
const CAP = 5;

/** Where the middle of the tube is, sideways, at height y. */
const sway = (y: number, phase: number) => MID + SWAY * Math.sin((y / PERIOD) * 2 * Math.PI - phase);

/**
 * The page scrollbar, drawn as a flowing wavy tube, closed by a half oval at the
 * head and at the tail. It shows only while you scroll. Scrolling itself stays native (wheel, keys,
 * touch); the wave shows the position and can be dragged while it is visible.
 * Not used on touch screens, which keep their own.
 */
export function WaveScrollbar() {
  // boxes that scroll inside the page show their own thin bar, also only while scrolling
  useEffect(() => {
    const timers = new Map<Element, number>();
    const mark = (e: Event) => {
      const box = e.target;
      if (!(box instanceof Element)) return;
      box.setAttribute("data-scrolling", "");
      window.clearTimeout(timers.get(box));
      timers.set(box, window.setTimeout(() => box.removeAttribute("data-scrolling"), LINGER));
    };
    // scroll does not bubble, so it is caught on the way down
    document.addEventListener("scroll", mark, { capture: true, passive: true });
    return () => {
      document.removeEventListener("scroll", mark, { capture: true });
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const track = useRef<HTMLDivElement>(null);
  const wave = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const bar = track.current!;
    const svg = wave.current!;
    const tube = svg.querySelector<SVGPathElement>("path")!;
    const page = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    page.classList.add("wavy");

    let frame = 0;
    let timer = 0;
    let length = MIN_LENGTH;
    /** where on the wave it was grabbed, so it does not jump under the pointer */
    let grip: number | null = null;
    let over = false;

    const draw = (time: number) => {
      const max = page.scrollHeight - window.innerHeight;
      length = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, (window.innerHeight / page.scrollHeight) * window.innerHeight));
      const top = max > 0 ? (window.scrollY / max) * (window.innerHeight - length) : 0;
      svg.setAttribute("height", String(length));
      svg.style.transform = `translateY(${top}px)`;

      const phase = still ? 0 : (time / 1100) * 2 * Math.PI;
      const rows: number[] = [];
      for (let y = CAP + 1; y < length - CAP - 1; y += 3) rows.push(y);
      rows.push(length - CAP - 1);
      const edge = (y: number, side: number) => `${sway(y, phase) + side * HALF} ${y}`;
      // down the left edge, round the head, back up the right edge, round the tail
      tube.setAttribute(
        "d",
        `M${rows.map((y) => edge(y, -1)).join("L")}` +
          `A${HALF} ${CAP} 0 0 0 ${edge(rows[rows.length - 1], 1)}` +
          `L${[...rows].reverse().map((y) => edge(y, 1)).join("L")}` +
          `A${HALF} ${CAP} 0 0 0 ${edge(rows[0], -1)}Z`,
      );

      frame = bar.dataset.on ? requestAnimationFrame(draw) : 0;
    };

    const rest = () => {
      if (grip === null && !over) delete bar.dataset.on;
    };
    const wake = () => {
      if (page.scrollHeight - window.innerHeight <= 1) return;
      bar.dataset.on = "true";
      frame ||= requestAnimationFrame(draw);
      window.clearTimeout(timer);
      timer = window.setTimeout(rest, LINGER);
    };
    const move = (e: PointerEvent) => {
      if (grip === null) return;
      const at = Math.min(1, Math.max(0, (e.clientY - grip) / (window.innerHeight - length)));
      window.scrollTo({ top: at * (page.scrollHeight - window.innerHeight), behavior: "instant" });
    };
    const press = (e: PointerEvent) => {
      e.preventDefault();
      const box = svg.getBoundingClientRect();
      const onWave = e.clientY >= box.top && e.clientY <= box.bottom;
      grip = onWave ? e.clientY - box.top : length / 2;
      bar.setPointerCapture(e.pointerId);
      move(e);
    };
    const release = () => {
      grip = null;
      wake();
    };
    const enter = () => {
      over = true;
    };
    const leave = () => {
      over = false;
      wake();
    };

    window.addEventListener("scroll", wake, { passive: true });
    bar.addEventListener("pointerdown", press);
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", release);
    bar.addEventListener("pointercancel", release);
    bar.addEventListener("pointerenter", enter);
    bar.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", wake);
      bar.removeEventListener("pointerdown", press);
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", release);
      bar.removeEventListener("pointercancel", release);
      bar.removeEventListener("pointerenter", enter);
      bar.removeEventListener("pointerleave", leave);
      page.classList.remove("wavy");
    };
  }, []);

  return (
    <div
      ref={track}
      aria-hidden
      className="wave-track pointer-events-none fixed inset-y-0 right-0 z-50 w-6 touch-none opacity-0 transition-opacity duration-300 data-on:pointer-events-auto data-on:opacity-100"
    >
      <svg
        ref={wave}
        width={WIDTH}
        height={MIN_LENGTH}
        className="block cursor-grab overflow-visible active:cursor-grabbing"
      >
        {/* lime inside reads on the dark sections, the green edge reads on the white ones */}
        <path fill="var(--color-signal)" stroke="var(--color-accent)" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
