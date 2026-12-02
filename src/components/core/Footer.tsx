"use client";

import { useEffect, useRef } from "react";
import { gsap, isTouch, scrollTo } from "@/lib/app";
import { LINKS, NAV } from "@/lib/site";
import { Btn, Eyebrow, Fade, Reveal, TLink, useStage } from "@/components/ui";
import { Mark } from "./Logo";

const WORD = "InteractUp".split("");

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const word = useRef<HTMLDivElement>(null);
  useStage(root, { shape: "up", x: 0, y: 0.28, scale: 1.55, spin: 0, warm: 0.95, opacity: 0.95, size: 1.05 }, { scale: 0.95, y: 0.42 });

  // Variable-font wordmark: letters swell toward the cursor.
  useEffect(() => {
    const el = word.current;
    if (!el || isTouch()) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-l]"));
    const state = letters.map(() => ({ w: 300, s: 76 }));
    const setters = letters.map((l, i) => () => {
      l.style.fontVariationSettings = `"wght" ${state[i].w.toFixed(0)}, "wdth" ${state[i].s.toFixed(1)}, "opsz" 96`;
    });
    const move = (e: PointerEvent) => {
      letters.forEach((l, i) => {
        const b = l.getBoundingClientRect();
        const d = Math.abs(e.clientX - (b.left + b.width / 2)) / window.innerWidth;
        const near = Math.max(0, 1 - d * 3.2);
        const vert = Math.max(0, 1 - Math.abs(e.clientY - (b.top + b.height / 2)) / (window.innerHeight * 0.7));
        const k = near * near * vert;
        gsap.to(state[i], { w: 300 + k * 500, s: 76 + k * 24, duration: 0.7, ease: "power3.out", onUpdate: setters[i], overwrite: true });
      });
    };
    const leave = () =>
      letters.forEach((_, i) => gsap.to(state[i], { w: 300, s: 76, duration: 1.2, ease: "expo.out", onUpdate: setters[i], overwrite: true }));
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <footer ref={root} className="relative z-10 text-bone">
      <section className="wrap flex min-h-[100svh] flex-col justify-end pb-16 pt-40">
        <Eyebrow className="mb-8 text-mute">Your turn</Eyebrow>
        <Reveal as="h2" className="display t-h1 max-w-[12ch]">
          You don&apos;t have to be great to <span className="serif text-signal">start.</span>
        </Reveal>
        <div className="mt-10 grid gap-10 md:grid-cols-12 md:items-end">
          <Reveal as="p" className="t-lead max-w-xl text-bone/80 md:col-span-6" delay={0.1}>
            But you have to start to be great. Join 5,000+ students and young professionals who decided to speak up. It&apos;s free, and the next battle is this weekend.
          </Reveal>
          <Fade className="flex flex-wrap gap-3 md:col-span-6 md:justify-end" delay={0.2}>
            <Btn href={LINKS.whatsappCommunity} variant="signal" cursor="Join">Join the community</Btn>
            <Btn href="/partners" variant="ghost">Partner with us</Btn>
          </Fade>
        </div>
      </section>

      <div className="relative z-10 rounded-t-[var(--sheet-r)] bg-ink-2">
        <div className="wrap grid gap-12 pb-10 pt-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <Mark className="h-12 w-12 text-signal" />
            <p className="t-lead mt-6 max-w-xs text-bone/80">
              A registered national NGO empowering young people through opportunity, leadership, innovation and collaboration.
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-2 md:col-start-6">
            <p className="label mb-5 text-mute">Explore</p>
            <ul className="space-y-2.5">
              {NAV.map((n) => (
                <li key={n.href}>
                  <TLink href={n.href} className="ulink t-body">{n.label}</TLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <p className="label mb-5 text-mute">Apply</p>
            <ul className="space-y-2.5">
              {[
                ["Connect Circle", LINKS.connectCircle],
                ["Fluency Coaching", LINKS.fluency],
                ["Mind Nutrients", LINKS.mindNutrients],
                ["Blueprint Syndicate", LINKS.blueprint],
                ["Weirdo Theatre", LINKS.theatre],
                ["Professionals · MBA", LINKS.proMba],
                ["Professionals · Corporate", LINKS.proNonMba],
              ].map(([label, href]) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="ulink t-body">{label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="label mb-5 text-mute">Talk to us</p>
            <ul className="space-y-2.5">
              <li><a href={LINKS.whatsappTeam} target="_blank" rel="noopener noreferrer" className="ulink t-body">WhatsApp the team</a></li>
              <li><a href={LINKS.whatsappCommunity} target="_blank" rel="noopener noreferrer" className="ulink t-body">Community group</a></li>
              <li><TLink href="/partners#enquire" className="ulink t-body">Partnership enquiry</TLink></li>
              <li><TLink href="/immersion#estimate" className="ulink t-body">Immersion proposal</TLink></li>
            </ul>
            <button type="button" onClick={() => scrollTo(0)} className="label ulink mt-8">Back to top ↑</button>
          </div>
        </div>

        <div ref={word} className="select-none overflow-hidden px-[var(--gutter)]" aria-hidden>
          <div className="flex justify-between font-[family-name:var(--font-display)] uppercase leading-[0.78] text-bone" style={{ fontSize: "clamp(3.6rem, 17.2vw, 22rem)", letterSpacing: "-0.05em" }}>
            {WORD.map((c, i) => (
              <span key={i} data-l className={i >= 8 ? "text-signal" : undefined} style={{ fontVariationSettings: '"wght" 300, "wdth" 76, "opsz" 96' }}>
                {c}
              </span>
            ))}
          </div>
        </div>

        <div className="wrap flex flex-col gap-3 border-t border-line py-6 text-mute md:flex-row md:items-center md:justify-between">
          <p className="label">© 2026 InteractUp. All rights reserved.</p>
          <p className="label">Registered national youth NGO · India</p>
          <p className="label">Made for people who start.</p>
        </div>
      </div>
    </footer>
  );
}
