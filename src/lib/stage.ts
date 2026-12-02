/**
 * Shared, framework-free state for the persistent WebGL "voice" stage.
 * Sections write targets; the render loop eases toward them every frame.
 */
export const SHAPES = ["orb", "field", "wave", "mic", "india", "bubbles", "globe", "up", "podium"] as const;
export type ShapeName = (typeof SHAPES)[number];

export interface StageTarget {
  shape: ShapeName;
  /** horizontal offset as a fraction of half the viewport width (-1 … 1) */
  x: number;
  /** vertical offset as a fraction of half the viewport height (-1 … 1) */
  y: number;
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  /** continuous rotation in rad/s — 0 locks to rotY with a gentle sway */
  spin: number;
  opacity: number;
  /** 0 = cold violet, 1 = blazing vermilion */
  warm: number;
  size: number;
  /** pointer repulsion strength */
  pointer: number;
}

export const STAGE_DEFAULTS: StageTarget = {
  shape: "orb",
  x: 0,
  y: 0,
  scale: 1,
  rotX: 0,
  rotY: 0,
  rotZ: 0,
  spin: 0.12,
  opacity: 1,
  warm: 0.5,
  size: 1,
  pointer: 1,
};

export const stageTarget: StageTarget = { ...STAGE_DEFAULTS };

/** Live, per-frame inputs. */
export const stageLive = {
  /** 0 … 1 — real microphone level when the visitor grants access, otherwise simulated */
  audio: 0,
  /** scroll velocity, normalised */
  velocity: 0,
  /** set once the particle system has drawn its first frame */
  ready: false,
  /** one-shot burst energy (decays) */
  burst: 0,
};

export function setStage(next: Partial<StageTarget>) {
  Object.assign(stageTarget, STAGE_DEFAULTS, next);
}

export function burst(amount = 1) {
  stageLive.burst = Math.max(stageLive.burst, amount);
}

if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
  (window as unknown as Record<string, unknown>).__stage = { stageTarget, stageLive, setStage };
}
