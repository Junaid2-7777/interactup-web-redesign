"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { app, gsap, registerGsap } from "@/lib/app";
import type { StageTarget } from "@/lib/stage";
import { ensureVoiceTicker } from "@/lib/voice";
import { Eyebrow, Fade, Reveal, useStage } from "@/components/ui";

export default function PageHero({
  eyebrow,
  title,
  lead,
  stage,
  mobileStage,
  facts,
  children,
  align = "left",
}: {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  stage: Partial<StageTarget>;
  mobileStage?: Partial<StageTarget>;
  facts?: { k: string; v: string }[];
  children?: ReactNode;
  align?: "left" | "right";
}) {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useStage(root, stage, mobileStage ?? { x: 0.25, y: 0.3, scale: (stage.scale ?? 1) * 0.62, opacity: 0.45 });

  useEffect(() => {
    registerGsap();
    ensureVoiceTicker();
    if (app.reduced) return;
    const ctx = gsap.context(() => {
      gsap.to(inner.current, {
        yPercent: -12,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative flex min-h-[100svh] flex-col justify-end pb-10 pt-[calc(var(--nav-h)+3rem)]">
      <div ref={inner} className="wrap will-change-transform">
        <div className={align === "right" ? "lg:ml-auto lg:w-[60%]" : "lg:w-[66%]"}>
          <Eyebrow className="mb-8 text-mute">{eyebrow}</Eyebrow>
          <Reveal as="h1" className="display t-h1" by="words" stagger={0.06} duration={1.4}>
            {title}
          </Reveal>
          <Reveal as="p" className="t-lead mt-8 max-w-xl text-bone/80" delay={0.35}>
            {lead}
          </Reveal>
          {children && (
            <Fade className="mt-9 flex flex-wrap gap-2.5" delay={0.5}>
              {children}
            </Fade>
          )}
        </div>

        {facts && (
          <Fade as="ul" stagger={0.07} delay={0.55} className="mt-14 grid grid-cols-2 border-t border-line md:grid-cols-4">
            {facts.map((f) => (
              <li key={f.k} className="border-b border-line py-5 pr-4 md:border-b-0 md:border-r md:pl-5 md:first:pl-0 md:last:border-r-0">
                <p className="label text-mute">{f.k}</p>
                <p className="display-soft t-h4 mt-2">{f.v}</p>
              </li>
            ))}
          </Fade>
        )}
      </div>
    </section>
  );
}
