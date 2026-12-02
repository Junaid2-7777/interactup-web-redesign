"use client";

import { useRef } from "react";
import { Btn, Eyebrow, useStage } from "@/components/ui";

export default function NotFoundView() {
  const root = useRef<HTMLElement>(null);
  useStage(root, { shape: "field", spin: 0.05, warm: 0.2, opacity: 0.8 });
  return (
    <section ref={root} className="relative flex min-h-[100svh] flex-col justify-center pt-[var(--nav-h)]">
      <div className="wrap">
        <Eyebrow className="mb-8 text-mute">Error 404</Eyebrow>
        <h1 className="display t-mega">
          Lost for <span className="serif text-signal">words.</span>
        </h1>
        <p className="t-lead mt-8 max-w-md text-bone/75">This page went quiet. The rest of the room is still talking.</p>
        <div className="mt-9 flex flex-wrap gap-2.5">
          <Btn href="/" variant="signal">Back to the start</Btn>
          <Btn href="/programs" variant="ghost">Browse programmes</Btn>
        </div>
      </div>
    </section>
  );
}
