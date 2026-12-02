"use client";

import { gsap } from "gsap";
import { stageLive } from "./stage";

/**
 * Microphone → 0…1 level that drives the particle sculpture.
 * Nothing is recorded or sent anywhere: the analyser runs in-page only.
 * Without permission, a soft synthetic "breath" keeps the stage alive.
 */
export const voice = {
  active: false,
  level: 0,
  analyser: null as AnalyserNode | null,
  stream: null as MediaStream | null,
  ctx: null as AudioContext | null,
};

const listeners = new Set<() => void>();
export const onVoiceChange = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const emit = () => listeners.forEach((l) => l());

let buf: Uint8Array<ArrayBuffer> | null = null;
let ticking = false;

function tick() {
  const t = performance.now() / 1000;
  if (voice.active && voice.analyser && buf) {
    voice.analyser.getByteTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = (buf[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / buf.length);
    const target = Math.min(1, rms * 5.5);
    voice.level += (target - voice.level) * (target > voice.level ? 0.5 : 0.12);
  } else {
    // idle: slow syllable-like pulses
    const syll = Math.max(0, Math.sin(t * 1.7)) * Math.max(0, Math.sin(t * 5.3 + 1.2));
    voice.level += (0.05 + syll * 0.16 - voice.level) * 0.08;
  }
  stageLive.audio = voice.level;
}

export function ensureVoiceTicker() {
  if (ticking) return;
  ticking = true;
  gsap.ticker.add(tick);
}

export async function startMic(): Promise<boolean> {
  if (voice.active) return true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.6;
    src.connect(analyser);
    buf = new Uint8Array(new ArrayBuffer(analyser.fftSize));
    Object.assign(voice, { stream, ctx, analyser, active: true });
    ensureVoiceTicker();
    emit();
    return true;
  } catch {
    emit();
    return false;
  }
}

export function stopMic() {
  voice.stream?.getTracks().forEach((t) => t.stop());
  voice.ctx?.close().catch(() => {});
  Object.assign(voice, { stream: null, ctx: null, analyser: null, active: false });
  emit();
}
