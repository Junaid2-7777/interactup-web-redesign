"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { app, gsap } from "@/lib/app";
import { LINKS, LIVE_NOW, NAV, PERSONAS } from "@/lib/site";
import { useShell } from "./Shell";
import Logo from "./Logo";
import { Arrow, Magnetic, TLink } from "@/components/ui";

const PRIMARY = NAV.filter((n) => ["/programs", "/booth", "/immersion", "/partners", "/team"].includes(n.href));

export default function Nav() {
  const pathname = usePathname();
  const { persona, setPersona, go } = useShell();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  // The bar never leaves. It reads the surface beneath it and takes that tone,
  // so it belongs to whichever chapter is passing under it.
  const [tone, setTone] = useState<"dark" | "light">("dark");
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      setAtTop(window.scrollY < 12);
      const hit = document
        .elementsFromPoint(window.innerWidth / 2, el.offsetHeight - 6)
        .find((n) => !el.contains(n));
      setTone(hit?.closest(".sheet, [data-tone='light']") ? "light" : "dark");
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    queue();
    const timers = [300, 900, 1800].map((ms) => window.setTimeout(queue, ms));
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  // menu open / close choreography
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    tl.current?.kill();
    if (open) {
      app.lenis?.stop();
      tl.current = gsap
        .timeline()
        .set(el, { display: "block" })
        .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "quart" })
        .fromTo(el.querySelectorAll("[data-m-line]"), { yPercent: 115 }, { yPercent: 0, duration: 1, ease: "expo", stagger: 0.055 }, 0.3)
        .fromTo(el.querySelectorAll("[data-m-fade]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo", stagger: 0.05 }, 0.5);
    } else {
      tl.current = gsap
        .timeline({ onComplete: () => !app.covered && app.lenis?.start() })
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.7, ease: "quart" })
        .set(el, { display: "none" });
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const nav = (href: string) => {
    setOpen(false);
    // let the menu begin closing before the route curtain rises
    window.setTimeout(() => go(href), open ? 180 : 0);
  };

  return (
    <>
      <a href="#main" className="btn btn-signal btn-sm fixed left-4 top-4 z-[120] -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>

      <header
        ref={header}
        className={clsx(
          "fixed inset-x-0 top-0 z-[80] border-b transition-[background-color,color,border-color,backdrop-filter] duration-500 ease-out",
          open
            ? "border-transparent bg-transparent text-bone"
            : tone === "light"
              ? "border-ink/10 bg-bone/85 text-ink backdrop-blur-xl"
              : atTop
                ? "border-transparent bg-transparent text-bone"
                : "border-white/10 bg-ink/75 text-bone backdrop-blur-xl",
        )}
      >
        <div className="wrap flex h-[var(--nav-h)] items-center justify-between">
          <TLink href="/" aria-label="InteractUp — home" className="-ml-1 p-1" onClick={() => setOpen(false)}>
            <Logo />
          </TLink>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {PRIMARY.map((n) => (
              <TLink key={n.href} href={n.href} className="ulink text-[0.9375rem] font-medium tracking-[-0.005em]" data-active={pathname === n.href}>
                {n.label}
              </TLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <Magnetic>
                <a href={LINKS.whatsappCommunity} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                  <span>Join free</span>
                  <Arrow />
                </a>
              </Magnetic>
            </div>
            <Magnetic>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="site-menu"
                className="group flex h-11 items-center gap-3 rounded-full pl-4 pr-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,currentColor_30%,transparent)]"
              >
                <span className="text-[0.875rem] font-medium">{open ? "Close" : "Menu"}</span>
                <span className="relative block h-3 w-6">
                  <span className={clsx("absolute left-0 h-px w-6 bg-current transition-all duration-500 ease-[var(--ease-out-expo)]", open ? "top-1/2 rotate-45" : "top-0.5")} />
                  <span className={clsx("absolute left-0 h-px bg-current transition-all duration-500 ease-[var(--ease-out-expo)]", open ? "top-1/2 w-6 -rotate-45" : "top-[9px] w-4 group-hover:w-6")} />
                </span>
              </button>
            </Magnetic>
          </div>
        </div>
      </header>

      <div
        id="site-menu"
        ref={panel}
        className="fixed inset-0 z-[75] hidden overflow-y-auto bg-ink text-bone"
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <div className="wrap grid min-h-full grid-cols-1 gap-12 pb-10 pt-[calc(var(--nav-h)+2rem)] lg:grid-cols-12">
          <nav aria-label="All pages" className="lg:col-span-7">
            <ul>
              {NAV.map((n, i) => (
                <li key={n.href} className="border-b border-line">
                  <a
                    href={n.href}
                    onClick={(e) => {
                      e.preventDefault();
                      nav(n.href);
                    }}
                    className="group flex items-baseline justify-between gap-6 py-[clamp(0.55rem,1.4vh,1.1rem)]"
                    data-cursor="Open"
                  >
                    <span className="flex items-baseline gap-5 overflow-hidden">
                      <span data-m-fade className="num w-6 text-mute">{String(i + 1).padStart(2, "0")}</span>
                      <span className="overflow-hidden pb-[0.1em]">
                        <span
                          data-m-line
                          className={clsx(
                            "display block text-[clamp(2.4rem,7.4vh,5.6rem)] transition-[color,transform,font-stretch] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-3 group-hover:text-signal",
                            pathname === n.href && "text-signal",
                          )}
                        >
                          {n.label}
                        </span>
                      </span>
                    </span>
                    <span data-m-fade className="label hidden text-mute transition-colors group-hover:text-bone sm:block">
                      {n.note}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col justify-between gap-10 lg:col-span-4 lg:col-start-9">
            <div data-m-fade>
              <p className="label mb-4 text-mute">I&apos;m here as a</p>
              <div className="flex flex-wrap gap-2">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPersona(p.id)}
                    aria-pressed={persona === p.id}
                    className={clsx(
                      "label rounded-full px-4 py-2.5 transition-colors duration-300",
                      persona === p.id ? "bg-signal text-ink" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] hover:bg-white/10",
                    )}
                  >
                    {p.short}
                  </button>
                ))}
              </div>
              <p className="t-body mt-4 max-w-sm text-mute">
                {PERSONAS.find((p) => p.id === persona)?.lead}
              </p>
            </div>

            <div data-m-fade>
              <p className="label mb-4 flex items-center gap-2 text-mute">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
                </span>
                Open right now
              </p>
              <ul className="space-y-3">
                {LIVE_NOW.map((l) => (
                  <li key={l.title}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-4">
                      <span>
                        <span className="display-soft block text-xl">{l.title}</span>
                        <span className="label text-mute">{l.status}</span>
                      </span>
                      <Arrow className="mt-1.5 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div data-m-fade className="flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6">
              <a className="label ulink" href={LINKS.whatsappCommunity} target="_blank" rel="noopener noreferrer">WhatsApp community</a>
              <a className="label ulink" href={LINKS.whatsappTeam} target="_blank" rel="noopener noreferrer">Talk to the team</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
