"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { gsap, isTouch } from "@/lib/app";
import { ARCHIVE, type ArchiveKind } from "@/lib/site";
import { Eyebrow, Reveal, useStage } from "@/components/ui";

const KINDS: ("All" | ArchiveKind)[] = ["All", "Leader talks", "Debates & battles", "Workshops & meetups"];

/** Photo with a graceful typographic fallback if the remote asset is unavailable. */
export function Photo({ src, alt, sizes, className }: { src: string; alt: string; sizes: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={clsx("flex items-end bg-gradient-to-br from-violet via-signal to-signal-2 p-4", className)}>
        <span className="display text-2xl text-ink">{alt}</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} className={clsx("object-cover", className)} onError={() => setFailed(true)} />;
}

export default function Archive() {
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All");
  const [hover, setHover] = useState<number | null>(null);
  const [armed, setArmed] = useState(false);
  const items = ARCHIVE.filter((a) => kind === "All" || a.kind === kind);

  useStage(root, { shape: "field", scale: 1, spin: 0.03, warm: 0.3, opacity: 0.55, size: 0.9 }, { opacity: 0.4 });

  // floating preview follows the cursor
  useEffect(() => {
    const el = float.current;
    const sec = root.current;
    if (!el || !sec || isTouch()) return;
    const x = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" });
    const r = gsap.quickTo(el, "rotate", { duration: 0.9, ease: "power3" });
    let lx = 0;
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      r(gsap.utils.clamp(-10, 10, (e.clientX - lx) * 0.6));
      lx = e.clientX;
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
    gsap.to(float.current, { scale: hover === null ? 0 : 1, opacity: hover === null ? 0 : 1, duration: 0.6, ease: "expo", overwrite: "auto" });
  }, [hover]);

  return (
    <section id="archive" ref={root} className="relative py-[16vh]">
      <div className="wrap">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Eyebrow n="10" className="mb-8 text-mute">The live archive</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              Proof, <span className="serif text-signal">on stage.</span>
            </Reveal>
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-5 md:justify-end" role="tablist" aria-label="Filter archive">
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

        <ul className="mt-14 border-t border-line" onMouseLeave={() => setHover(null)}>
          {items.map((a, i) => (
            <li
              key={a.title}
              onMouseEnter={() => setHover(ARCHIVE.indexOf(a))}
              className="group relative grid grid-cols-12 items-center gap-4 border-b border-line py-5 transition-[padding,opacity] duration-700 ease-[var(--ease-out-expo)] hover:pl-4 md:py-6"
              style={{ opacity: hover !== null && hover !== ARCHIVE.indexOf(a) ? 0.35 : 1 }}
              data-cursor="View"
            >
              <span className="label col-span-2 text-mute md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <div className="relative col-span-10 aspect-[16/10] overflow-hidden rounded-xl md:hidden">
                <Photo src={a.img} alt={a.title} sizes="90vw" />
              </div>
              <h3 className="display-soft col-span-12 text-[clamp(1.5rem,3vw,2.8rem)] leading-[1] transition-colors duration-500 group-hover:text-signal md:col-span-6">
                {a.title}
              </h3>
              <p className="t-body col-span-12 text-bone/60 md:col-span-3">{a.blurb}</p>
              <span className="label col-span-12 text-mute md:col-span-2 md:text-right">{a.kind}</span>
            </li>
          ))}
        </ul>
      </div>

      <div ref={float} aria-hidden className="pointer-events-none fixed left-0 top-0 z-30 hidden h-[17rem] w-[25rem] -translate-x-1/2 -translate-y-1/2 scale-0 overflow-hidden rounded-2xl opacity-0 md:block">
        {armed &&
          ARCHIVE.map((a, n) => (
            <div key={a.title} className={clsx("absolute inset-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]", hover === n ? "scale-100 opacity-100" : "scale-110 opacity-0")}>
              <Photo src={a.img} alt="" sizes="400px" />
            </div>
          ))}
      </div>
    </section>
  );
}
