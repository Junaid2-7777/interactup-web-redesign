"use client";

import { useEffect, useRef } from "react";
import { gsap, isTouch } from "@/lib/app";

const DOT = 14;
const LINK = 44;
const LABEL = 84;

/**
 * One disc, one motion. It inverts whatever is beneath it so it reads on dark
 * and light alike, swells over anything clickable, and turns into a labelled
 * disc over elements carrying `data-cursor="Label"`.
 */
export default function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (isTouch()) return;
    const c = el.current!;
    const t = text.current!;
    const x = gsap.quickTo(c, "x", { duration: 0.16, ease: "power3" });
    const y = gsap.quickTo(c, "y", { duration: 0.16, ease: "power3" });
    let shown = false;
    let mode = "";
    let label = "";

    const set = (next: string, nextLabel = "") => {
      if (next === mode && nextLabel === label) return;
      mode = next;
      label = nextLabel;
      if (next === "label") {
        t.textContent = nextLabel;
        c.style.mixBlendMode = "normal";
        gsap.to(c, { width: LABEL, height: LABEL, backgroundColor: "#ff4a1c", duration: 0.45, ease: "expo", overwrite: "auto" });
        gsap.to(t, { opacity: 1, duration: 0.25, delay: 0.08, overwrite: true });
      } else {
        const size = next === "link" ? LINK : DOT;
        gsap.to(t, { opacity: 0, duration: 0.12, overwrite: true });
        gsap.to(c, {
          width: size,
          height: size,
          backgroundColor: "#ffffff",
          duration: 0.4,
          ease: "expo",
          overwrite: "auto",
          onStart: () => {
            c.style.mixBlendMode = "difference";
          },
        });
      }
    };

    let px = -1;
    let py = -1;
    const probe = (target: HTMLElement | null) => {
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      if (labelled) set("label", labelled.dataset.cursor);
      else if (target?.closest("a, button, [role='button'], [role='tab'], input, label, select, summary")) set("link");
      else set("");
    };
    const onScroll = () => {
      if (px >= 0) probe(document.elementFromPoint(px, py) as HTMLElement | null);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      px = e.clientX;
      py = e.clientY;
      if (!shown) {
        shown = true;
        gsap.set(c, { x: px, y: py });
        gsap.to(c, { opacity: 1, duration: 0.3 });
      }
      x(px);
      y(py);
      probe(e.target as HTMLElement | null);
    };
    const down = () => gsap.to(c, { scale: 0.8, duration: 0.15 });
    const up = () => {
      gsap.to(c, { scale: 1, duration: 0.35, ease: "back.out(3)" });
      // a click can change what is under the pointer (a dialog opening), so look again
      window.setTimeout(onScroll, 80);
    };
    const leave = () => {
      shown = false;
      gsap.to(c, { opacity: 0, duration: 0.25 });
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <div
      ref={el}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[130] hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white opacity-0 mix-blend-difference [@media(hover:hover)_and_(pointer:fine)]:flex"
      style={{ width: DOT, height: DOT }}
    >
      <span ref={text} className="label whitespace-nowrap text-[0.8125rem] text-ink opacity-0" />
    </div>
  );
}
