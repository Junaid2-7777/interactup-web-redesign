"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import clsx from "clsx";
import { app, gsap, isTouch, onReveal, ScrollTrigger, SplitText, registerGsap } from "@/lib/app";
import { setStage, stageTarget, type StageTarget } from "@/lib/stage";
import { useShell } from "@/components/core/Shell";

/* ───────────────────────── Links ───────────────────────── */

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);

export function TLink({
  href,
  children,
  className,
  onClick,
  ...rest
}: {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">) {
  const { go } = useShell();
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onClick?.();
        go(href);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function Arrow({ className, dir = "ne" }: { className?: string; dir?: "ne" | "e" | "s" }) {
  const rot = dir === "ne" ? 0 : dir === "e" ? 45 : 135;
  return (
    <svg viewBox="0 0 14 14" width="14" height="14" fill="none" className={clsx("btn-ico shrink-0", className)} style={{ rotate: `${rot}deg` }} aria-hidden>
      <path d="M2 12 12 2M4.5 2H12v7.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function Btn({
  href,
  children,
  variant = "bone",
  size,
  className,
  magnetic = true,
  cursor,
  onClick,
}: {
  href?: string;
  children: ReactNode;
  variant?: "bone" | "signal" | "ghost" | "ink";
  size?: "sm";
  className?: string;
  magnetic?: boolean;
  cursor?: string;
  onClick?: () => void;
}) {
  const cls = clsx("btn", variant === "signal" && "btn-signal", variant === "ghost" && "btn-ghost", variant === "ink" && "btn-ink", size === "sm" && "btn-sm", className);
  const inner = (
    <>
      <span>{children}</span>
      <Arrow />
    </>
  );
  const node = href ? (
    <TLink href={href} className={cls} data-cursor={cursor} onClick={onClick}>
      {inner}
    </TLink>
  ) : (
    <button type="button" className={cls} data-cursor={cursor} onClick={onClick}>
      {inner}
    </button>
  );
  return magnetic ? <Magnetic>{node}</Magnetic> : node;
}

/* ───────────────────────── Motion primitives ───────────────────────── */

export function Magnetic({ children, strength = 0.32, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || isTouch()) return;
    const x = gsap.quickTo(el, "x", { duration: 0.9, ease: "elastic.out(1, 0.45)" });
    const y = gsap.quickTo(el, "y", { duration: 0.9, ease: "elastic.out(1, 0.45)" });
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      x((e.clientX - (b.left + b.width / 2)) * strength);
      y((e.clientY - (b.top + b.height / 2)) * strength);
    };
    const leave = () => {
      x(0);
      y(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return (
    <span ref={ref} className={clsx("inline-block will-change-transform", className)}>
      {children}
    </span>
  );
}

type Tag = "h1" | "h2" | "h3" | "h4" | "p" | "div" | "span" | "blockquote";

/**
 * Masked line-by-line (or character) text reveal. Splits after fonts load,
 * re-splits on resize, and never plays behind a curtain.
 */
export function Reveal({
  as = "div",
  children,
  className,
  style,
  delay = 0,
  by = "lines",
  stagger,
  start = "top 90%",
  duration = 1.15,
}: {
  as?: Tag;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  delay?: number;
  by?: "lines" | "chars" | "words";
  stagger?: number;
  start?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    if (app.reduced) {
      el.style.visibility = "visible";
      return;
    }
    let off = () => {};
    let played = false;
    const ctx = gsap.context(() => {
      SplitText.create(el, {
        type: by === "lines" ? "lines" : by === "words" ? "lines,words" : "lines,words,chars",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { visibility: "visible" });
          const targets = by === "lines" ? self.lines : by === "words" ? self.words : self.chars;
          if (played) return;
          gsap.set(targets, { yPercent: 115 });
          const tween = gsap.to(targets, {
            yPercent: 0,
            duration,
            ease: "expo",
            delay,
            stagger: stagger ?? (by === "lines" ? 0.09 : by === "words" ? 0.035 : 0.018),
            paused: true,
            onComplete: () => {
              played = true;
            },
          });
          ScrollTrigger.create({
            trigger: el,
            start,
            once: true,
            onEnter: () => {
              off = onReveal(() => tween.play());
            },
          });
          return tween;
        },
      });
    }, el);
    return () => {
      off();
      ctx.revert();
    };
  }, [by, delay, duration, stagger, start]);

  const Tag = as as ElementType;
  return (
    <Tag ref={ref} className={className} style={style} data-reveal="">
      {children}
    </Tag>
  );
}

/** Fade + rise for blocks. With `stagger`, animates direct children in sequence. */
export function Fade({
  as = "div",
  children,
  className,
  style,
  delay = 0,
  y = 40,
  stagger,
  start = "top 90%",
  id,
}: {
  as?: Tag | "section" | "ul" | "ol" | "li" | "article";
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  delay?: number;
  y?: number;
  stagger?: number;
  start?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    if (app.reduced) {
      el.style.visibility = "visible";
      return;
    }
    let off = () => {};
    const ctx = gsap.context(() => {
      const targets = stagger ? Array.from(el.children) : el;
      gsap.set(el, { visibility: "visible" });
      gsap.set(targets, { y, opacity: 0 });
      const tween = gsap.to(targets, { y: 0, opacity: 1, duration: 1.2, ease: "expo", delay, stagger, paused: true, clearProps: "transform" });
      ScrollTrigger.create({
        trigger: el,
        start,
        once: true,
        onEnter: () => {
          off = onReveal(() => tween.play());
        },
      });
    }, el);
    return () => {
      off();
      ctx.revert();
    };
  }, [delay, stagger, start, y]);
  const Tag = as as ElementType;
  return (
    <Tag ref={ref} className={className} style={style} id={id} data-fade="">
      {children}
    </Tag>
  );
}

/** Hairline that draws itself in. */
export function Rule({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el || app.reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(el, { scaleX: 0, duration: 1.6, ease: "expo", scrollTrigger: { trigger: el, start: "top 95%", once: true } });
    }, el);
    return () => ctx.revert();
  }, []);
  return <div ref={ref} className={clsx("hair", className)} />;
}

export function Counter({ to, suffix = "", className, format = true }: { to: number; suffix?: string; className?: string; format?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const fmt = (n: number) => (format ? Math.round(n).toLocaleString("en-IN") : String(Math.round(n))) + suffix;
    if (app.reduced) {
      el.textContent = fmt(to);
      return;
    }
    const o = { v: 0 };
    const ctx = gsap.context(() => {
      gsap.to(o, {
        v: to,
        duration: 2.4,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: () => {
          el.textContent = fmt(o.v);
        },
      });
    }, el);
    return () => ctx.revert();
  }, [to, suffix, format]);
  return (
    <span ref={ref} className={clsx("tabular-nums", className)}>
      0{suffix}
    </span>
  );
}

export function Marquee({ children, className, speed = 32, reverse }: { children: ReactNode; className?: string; speed?: number; reverse?: boolean }) {
  return (
    <div className={clsx("overflow-hidden", className)} aria-hidden>
      <div className={clsx("marquee-track", reverse && "rev")} style={{ "--dur": `${speed}s` } as CSSProperties}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center">{children}</div>
      </div>
    </div>
  );
}

export function Eyebrow({ n, children, className }: { n?: string; children: ReactNode; className?: string }) {
  return (
    <div className={clsx("label flex items-center gap-3", className)}>
      {n && <span className="opacity-50">({n})</span>}
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-signal" />
      <span>{children}</span>
    </div>
  );
}

/* ───────────────────────── Stage binding ───────────────────────── */

/**
 * While `ref` owns the middle of the viewport, the WebGL sculpture takes the
 * given form. `mobile` overrides apply under 820px.
 */
export function useStage(ref: RefObject<HTMLElement | null>, desktop: Partial<StageTarget>, mobile?: Partial<StageTarget>) {
  const d = JSON.stringify(desktop);
  const m = JSON.stringify(mobile ?? null);
  useEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const base = JSON.parse(d) as Partial<StageTarget>;
      const over = JSON.parse(m) as Partial<StageTarget> | null;
      const cfg = window.innerWidth < 820 && over ? { ...base, ...over } : base;
      // A config without a shape only adjusts the current form (e.g. fading it out).
      setStage(cfg.shape ? cfg : { ...stageTarget, ...cfg });
    };
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 55%",
      end: "bottom 55%",
      onToggle: (self) => self.isActive && apply(),
    });
    return () => st.kill();
  }, [ref, d, m]);
}

/** A section that hides the sculpture (light "sheet" sections). */
export function useStageOff(ref: RefObject<HTMLElement | null>) {
  useStage(ref, { opacity: 0 });
}
