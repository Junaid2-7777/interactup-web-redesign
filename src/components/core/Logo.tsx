import { useId } from "react";
import clsx from "clsx";

/** Two voices in conversation, one arrow pointing up. */
export function Mark({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden>
      <defs>
        <mask id={id}>
          <rect width="40" height="40" fill="#fff" />
          <path d="M15.5 30v-9.5M11 24.5l4.5-4.5 4.5 4.5" stroke="#000" strokeWidth="2.6" strokeLinecap="square" />
        </mask>
      </defs>
      <path
        d="M18 4h13a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-.5l1.5 5-6-5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M9 13h13a6 6 0 0 1 6 6v9a6 6 0 0 1-6 6H12.5L6 39l1-5.4A6 6 0 0 1 3 28v-9a6 6 0 0 1 6-6Z"
        fill="currentColor"
        mask={`url(#${id})`}
      />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <Mark className="h-8 w-8" />
      <span className="display-soft text-[1.35rem] leading-none tracking-[-0.04em]">
        Interact<span className="serif text-[1.5rem]">Up</span>
      </span>
    </span>
  );
}
