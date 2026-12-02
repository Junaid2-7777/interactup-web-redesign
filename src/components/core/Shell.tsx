"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import { app, cover, gsap, registerGsap, reveal, ScrollTrigger, isTouch } from "@/lib/app";
import { burst, stageLive } from "@/lib/stage";
import { NAV, type PersonaId } from "@/lib/site";
import Preloader from "./Preloader";
import Cursor from "./Cursor";
import Nav from "./Nav";
import Footer from "./Footer";

const Stage = dynamic(() => import("@/components/gl/Stage"), { ssr: false });

interface Ctx {
  go: (href: string) => void;
  persona: PersonaId;
  setPersona: (p: PersonaId) => void;
}
const ShellCtx = createContext<Ctx>({ go: () => {}, persona: "student", setPersona: () => {} });
export const useShell = () => useContext(ShellCtx);

const labelFor = (path: string) => NAV.find((n) => n.href === path)?.label ?? "InteractUp";

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const curtain = useRef<HTMLDivElement>(null);
  const curtainLabel = useRef<HTMLSpanElement>(null);
  const pending = useRef<{ hash?: string } | null>(null);
  const firstPath = useRef(true);
  const [persona, setPersonaState] = useState<PersonaId>("student");

  // ── engine: GSAP + Lenis on one clock
  useEffect(() => {
    registerGsap();
    app.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.remove("no-js");
    if (!isTouch()) document.documentElement.classList.add("has-cursor");

    const lenis = new Lenis({ lerp: app.reduced ? 1 : 0.095, smoothWheel: !app.reduced, wheelMultiplier: 0.95 });
    app.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => {
      lenis.raf(t * 1000);
      stageLive.velocity = Math.min(Math.abs(lenis.velocity) / 55, 1.5);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    lenis.stop();

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    try {
      const saved = localStorage.getItem("iu:persona") as PersonaId | null;
      if (saved) requestAnimationFrame(() => setPersonaState(saved));
    } catch {}

    return () => {
      gsap.ticker.remove(raf);
      window.removeEventListener("load", refresh);
      lenis.destroy();
      app.lenis = null;
    };
  }, []);

  const setPersona = useCallback((p: PersonaId) => {
    setPersonaState(p);
    try {
      localStorage.setItem("iu:persona", p);
    } catch {}
  }, []);

  // ── route transitions
  const go = useCallback(
    (href: string) => {
      if (/^(https?:|mailto:|tel:)/.test(href)) {
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      }
      const [rawPath, hash] = href.split("#");
      const path = rawPath || pathname;
      if (path === pathname) {
        if (hash) app.lenis?.scrollTo(`#${hash}`, { offset: -40, duration: 1.4 });
        else app.lenis?.scrollTo(0, { duration: 1.2 });
        return;
      }
      if (pending.current) return;
      pending.current = { hash };
      cover();
      burst(1.1);
      app.lenis?.stop();
      if (curtainLabel.current) curtainLabel.current.textContent = labelFor(path);
      const el = curtain.current!;
      gsap
        .timeline()
        .set(el, { display: "flex", clipPath: "inset(100% 0% 0% 0%)" })
        .fromTo(curtainLabel.current, { yPercent: 120 }, { yPercent: 0, duration: 0.9, ease: "expo" }, 0.25)
        .to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: app.reduced ? 0.01 : 0.75, ease: "quart" }, 0)
        .call(() => router.push(path), [], ">-0.05");
    },
    [pathname, router],
  );

  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    const p = pending.current;
    pending.current = null;
    const hash = p?.hash;
    app.lenis?.scrollTo(0, { immediate: true, force: true });
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (hash) app.lenis?.scrollTo(`#${hash}`, { immediate: true, force: true, offset: -40 });
      const el = curtain.current;
      if (p && el) {
        gsap
          .timeline({ delay: 0.12 })
          .to(curtainLabel.current, { yPercent: -120, duration: 0.6, ease: "quart" })
          .call(() => {
            app.lenis?.start();
            reveal();
          }, [], 0.2)
          .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: app.reduced ? 0.01 : 0.85, ease: "quart" }, 0.2)
          .set(el, { display: "none" });
      } else {
        app.lenis?.start();
        reveal();
      }
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  const value = useMemo(() => ({ go, persona, setPersona }), [go, persona, setPersona]);

  return (
    <ShellCtx.Provider value={value}>
      <Stage />
      <Preloader />
      <Cursor />
      <Nav />
      <main id="main" className="relative z-10">
        {children}
      </main>
      <Footer />
      <div
        ref={curtain}
        aria-hidden
        className="fixed inset-0 z-[90] hidden items-center justify-center bg-signal text-ink"
        style={{ clipPath: "inset(100% 0% 0% 0%)" }}
      >
        <div className="overflow-hidden">
          <span ref={curtainLabel} className="display t-h1 block">
            InteractUp
          </span>
        </div>
      </div>
      <div className="grain" aria-hidden />
    </ShellCtx.Provider>
  );
}
