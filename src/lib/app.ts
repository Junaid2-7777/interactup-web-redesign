"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import type Lenis from "lenis";

let registered = false;
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  registered = true;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  CustomEase.create("expo", "0.16, 1, 0.3, 1");
  CustomEase.create("quart", "0.76, 0, 0.24, 1");
  gsap.defaults({ ease: "expo", duration: 1.1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/**
 * "Covered" = a curtain (preloader or route transition) is hiding the page.
 * Intro animations wait for the reveal so nothing plays unseen.
 */
export const app = {
  covered: true,
  lenis: null as Lenis | null,
  reduced: false,
};

const REVEAL = "iu:reveal";

export function reveal() {
  app.covered = false;
  window.dispatchEvent(new Event(REVEAL));
}

export function cover() {
  app.covered = true;
}

export function onReveal(cb: () => void): () => void {
  if (!app.covered) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener(REVEAL, handler, { once: true });
  return () => window.removeEventListener(REVEAL, handler);
}

export function scrollTo(target: string | number | HTMLElement, opts: { immediate?: boolean; offset?: number } = {}) {
  if (app.lenis) {
    app.lenis.scrollTo(target, { immediate: opts.immediate, offset: opts.offset ?? 0, duration: 1.4 });
  } else if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: opts.immediate ? "instant" : "smooth" });
  } else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: opts.immediate ? "instant" : "smooth" });
  }
}

export const isTouch = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;

export { gsap, ScrollTrigger, SplitText };
