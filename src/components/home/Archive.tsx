"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import clsx from "clsx";
import { app, gsap, isTouch } from "@/lib/app";
import { ARCHIVE, type ArchiveKind } from "@/lib/site";
import { Arrow, Eyebrow, Reveal, useStage } from "@/components/ui";

const KINDS: ("All" | ArchiveKind)[] = ["All", "Leader talks", "Debates & battles", "Workshops & meetups"];

/** Photo with a quiet typographic fallback if the asset fails to load. */
export function Photo({ src, alt, sizes, className, fit = "cover" }: { src: string; alt: string; sizes: string; className?: string; fit?: "cover" | "contain" }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={clsx("flex h-full w-full items-end bg-ink-3 p-4", className)}>
        <span className="display-soft text-xl text-bone/70">{alt}</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} className={clsx(fit === "cover" ? "object-cover" : "object-contain", className)} onError={() => setFailed(true)} />;
}

/** Full poster with its caption, stepped through with the arrow keys. */
function Viewer({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (dir: 1 | -1) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const item = ARCHIVE[index];

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    app.lenis?.stop();
    close.current?.focus();
    gsap.fromTo(box.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
    return () => {
      if (!app.covered) app.lenis?.start();
      before?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
      else if (e.key === "Tab") {
        const f = box.current?.querySelectorAll<HTMLElement>("button");
        if (!f?.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onStep]);

  const ring = "flex h-12 w-12 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)] transition-colors hover:bg-white/10";

  return createPortal(
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      data-lenis-prevent
      className="fixed inset-0 z-[110] overflow-y-auto bg-ink/95 text-bone"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button
        ref={close}
        type="button"
        onClick={onClose}
        className="fixed right-[var(--gutter)] top-4 z-10 flex h-11 items-center gap-2.5 rounded-full bg-bone px-4 text-[0.875rem] font-medium text-ink"
      >
        Close
        <span aria-hidden className="relative block h-3 w-3">
          <span className="absolute left-0 top-1/2 h-px w-3 rotate-45 bg-current" />
          <span className="absolute left-0 top-1/2 h-px w-3 -rotate-45 bg-current" />
        </span>
      </button>
      <div
        className="wrap flex min-h-full flex-col justify-center gap-6 pb-8 pt-20 md:grid md:grid-cols-12 md:items-center md:gap-10 md:py-10"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="relative h-[50svh] w-full md:col-span-7 md:h-[80svh]">
          <Photo key={item.img} src={item.img} alt={`Poster: ${item.title}`} sizes="(max-width: 768px) 92vw, 56vw" fit="contain" />
        </div>
        <div className="md:col-span-5">
          <p className="label text-bone/55">{item.kind}</p>
          <h3 className="display t-h3 mt-3">{item.title}</h3>
          <p className="t-body mt-4 max-w-[44ch] text-bone/75">{item.blurb}</p>
          <div className="mt-8 flex items-center gap-3">
            <button type="button" onClick={() => onStep(-1)} aria-label="Previous poster" className={ring}>
              <Arrow dir="w" />
            </button>
            <button type="button" onClick={() => onStep(1)} aria-label="Next poster" className={ring}>
              <Arrow dir="e" />
            </button>
            <span className="num ml-2 text-bone/55">
              {String(index + 1).padStart(2, "0")} / {ARCHIVE.length}
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Archive() {
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All");
  const [hover, setHover] = useState<number | null>(null);
  const [armed, setArmed] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const items = ARCHIVE.filter((a) => kind === "All" || a.kind === kind);

  useStage(root, { shape: "field", scale: 1, spin: 0.03, warm: 0.3, opacity: 0.55, size: 0.9 }, { opacity: 0.4 });

  // the preview trails the pointer, set off to one side so it is never under it
  useEffect(() => {
    const el = float.current;
    const sec = root.current;
    if (!el || !sec || isTouch()) return;
    const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    const move = (e: PointerEvent) => {
      const right = e.clientX + 72 + el.offsetWidth < window.innerWidth;
      x(right ? e.clientX + 72 : e.clientX - 72 - el.offsetWidth);
      y(gsap.utils.clamp(88, window.innerHeight - el.offsetHeight - 16, e.clientY - el.offsetHeight / 2));
    };
    sec.addEventListener("pointermove", move);
    const io = new IntersectionObserver(([en]) => en.isIntersecting && setArmed(true), { rootMargin: "300px" });
    io.observe(sec);
    return () => {
      sec.removeEventListener("pointermove", move);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!float.current) return;
    const on = hover !== null && open === null;
    gsap.to(float.current, { scale: on ? 1 : 0.92, opacity: on ? 1 : 0, duration: 0.45, ease: "expo", overwrite: "auto" });
  }, [hover, open]);

  const onClose = useCallback(() => setOpen(null), []);
  const onStep = useCallback((dir: 1 | -1) => setOpen((v) => (v === null ? v : (v + dir + ARCHIVE.length) % ARCHIVE.length)), []);

  return (
    <section id="archive" ref={root} className="relative py-[16vh]">
      <div className="wrap">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <Eyebrow n="10" className="mb-6 text-mute">The live archive</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              Proof, on stage.
            </Reveal>
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-6 md:justify-end" role="tablist" aria-label="Filter archive">
            {KINDS.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={k === kind}
                onClick={() => setKind(k)}
                className={clsx("label rounded-full px-4 py-2.5 transition-colors duration-300", k === kind ? "bg-bone text-ink" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] hover:bg-white/10")}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-12 border-t border-line" onMouseLeave={() => setHover(null)}>
          {items.map((a) => {
            const n = ARCHIVE.indexOf(a);
            return (
              <li key={a.title} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => setOpen(n)}
                  onMouseEnter={() => setHover(n)}
                  onFocus={() => setHover(n)}
                  onBlur={() => setHover(null)}
                  aria-label={`View poster: ${a.title}`}
                  data-cursor="View"
                  className="group grid w-full grid-cols-12 items-center gap-x-4 gap-y-2 py-4 text-left transition-opacity duration-500 md:py-6"
                  style={{ opacity: hover !== null && hover !== n ? 0.4 : 1 }}
                >
                  <span className="relative col-span-3 aspect-[4/5] overflow-hidden rounded-media bg-ink-3 md:hidden">
                    <Photo src={a.img} alt="" sizes="25vw" />
                  </span>
                  <span className="col-span-9 md:contents">
                    <span className="display-soft block text-[clamp(1.25rem,2.5vw,2.4rem)] leading-[1.1] transition-colors duration-500 group-hover:text-signal md:col-span-6">
                      {a.title}
                    </span>
                    <span className="mt-1.5 block text-[0.9375rem] leading-[1.5] text-bone/65 md:col-span-4 md:mt-0">{a.blurb}</span>
                    <span className="label mt-1.5 block font-normal text-mute md:col-span-2 md:mt-0 md:text-right">{a.kind}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div
        ref={float}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-30 hidden h-[23rem] w-[17rem] scale-90 overflow-hidden rounded-media bg-ink-3 opacity-0 shadow-[0_24px_60px_rgba(0,0,0,0.5)] md:block"
      >
        {armed &&
          ARCHIVE.map((a, n) => (
            <div key={a.title} className={clsx("absolute inset-0 transition-opacity duration-500", hover === n ? "opacity-100" : "opacity-0")}>
              <Photo src={a.img} alt="" sizes="272px" />
            </div>
          ))}
      </div>

      {open !== null && <Viewer index={open} onClose={onClose} onStep={onStep} />}
    </section>
  );
}
