"use client";

import { useEffect, useRef } from "react";
import { gsap, isTouch } from "@/lib/app";

/**
 * Contextual cursor. Any element with `data-cursor="Label"` swells the ring
 * and prints the label; links and buttons get a subtle grow.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (isTouch()) return;
    const d = dot.current!;
    const r = ring.current!;
    const xd = gsap.quickTo(d, "x", { duration: 0.12, ease: "power3" });
    const yd = gsap.quickTo(d, "y", { duration: 0.12, ease: "power3" });
    const xr = gsap.quickTo(r, "x", { duration: 0.55, ease: "power3" });
    const yr = gsap.quickTo(r, "y", { duration: 0.55, ease: "power3" });
    let shown = false;
    let mode = "";

    const set = (next: string, label = "") => {
      if (next === mode && label === (text.current?.textContent ?? "")) return;
      mode = next;
      if (text.current) text.current.textContent = label;
      r.style.mixBlendMode = next === "label" ? "normal" : "difference";
      if (next === "label") {
        gsap.to(r, { width: 92, height: 92, backgroundColor: "#ff4a1c", borderColor: "#ff4a1c", duration: 0.5, ease: "expo" });
        gsap.to(d, { scale: 0, duration: 0.3 });
        gsap.to(text.current, { opacity: 1, scale: 1, duration: 0.4, delay: 0.05 });
      } else if (next === "link") {
        gsap.to(r, { width: 58, height: 58, backgroundColor: "rgba(255,255,255,0)", borderColor: "#fff", duration: 0.5, ease: "expo" });
        gsap.to(d, { scale: 0.5, duration: 0.3 });
        gsap.to(text.current, { opacity: 0, scale: 0.6, duration: 0.2 });
      } else {
        gsap.to(r, { width: 34, height: 34, backgroundColor: "rgba(255,255,255,0)", borderColor: "#fff", duration: 0.5, ease: "expo" });
        gsap.to(d, { scale: 1, duration: 0.3 });
        gsap.to(text.current, { opacity: 0, scale: 0.6, duration: 0.2 });
      }
    };

    let px = -1;
    let py = -1;
    const probe = (t: HTMLElement | null) => {
      const labelled = t?.closest<HTMLElement>("[data-cursor]");
      if (labelled) set("label", labelled.dataset.cursor);
      else if (t?.closest("a, button, [role='button'], input, label, select")) set("link");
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
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { opacity: 1, duration: 0.4 });
      }
      xd(e.clientX);
      yd(e.clientY);
      xr(e.clientX);
      yr(e.clientY);
      probe(e.target as HTMLElement | null);
    };
    const down = () => gsap.to(r, { scale: 0.82, duration: 0.2 });
    const upH = () => gsap.to(r, { scale: 1, duration: 0.5, ease: "elastic.out(1,0.5)" });
    const leave = () => {
      shown = false;
      gsap.to([d, r], { opacity: 0, duration: 0.3 });
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", upH);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", upH);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[95] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div
        ref={ring}
        className="absolute left-0 top-0 flex h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white opacity-0 mix-blend-difference"
      >
        <span ref={text} className="label scale-50 whitespace-nowrap text-[0.625rem] text-ink opacity-0" />
      </div>
      <div ref={dot} className="absolute left-0 top-0 -ml-[3px] -mt-[3px] h-[6px] w-[6px] rounded-full bg-white opacity-0 mix-blend-difference" />
    </div>
  );
}
