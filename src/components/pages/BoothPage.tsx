"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import clsx from "clsx";
import { app, gsap } from "@/lib/app";
import { burst, setStage } from "@/lib/stage";
import { FILLERS, LINKS, TOPICS } from "@/lib/site";
import { ensureVoiceTicker, startMic, stopMic, voice } from "@/lib/voice";
import { Btn, Eyebrow, Fade, Reveal, Rule, useStage, useStageOff } from "@/components/ui";
import { useScramble } from "@/components/home/BoothTeaser";

const DURATION = 30;

type Phase = "idle" | "count" | "live" | "done";
interface Result {
  score: number;
  words: number;
  wpm: number;
  fillers: number;
  fillerList: string[];
  talk: number;
  pauses: number;
  longest: number;
  transcript: string;
  heard: boolean;
  seconds: number;
  noMic: boolean;
}

/* Minimal typing for the Web Speech API (Chrome / Edge / Safari). */
interface SRAlternative { transcript: string }
interface SRResult { isFinal: boolean; 0: SRAlternative }
interface SREvent { resultIndex: number; results: { length: number; [i: number]: SRResult } }
interface SR {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SREvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
const getSR = (): (new () => SR) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

function countFillers(text: string) {
  const t = ` ${text.toLowerCase().replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ")} `;
  const found: string[] = [];
  for (const f of FILLERS) {
    const n = t.split(` ${f} `).length - 1;
    for (let i = 0; i < n; i++) found.push(f);
  }
  return found;
}

const verdict = (r: Result) => {
  if (!r.heard && r.talk < 0.15) return "We barely heard you. Step closer to the mic and take another run.";
  if (r.score >= 85) return "That was stage-ready. Bring this energy to a weekend battle.";
  if (r.score >= 70) return "Strong and steady. Trim a filler or two and you're dangerous.";
  if (r.score >= 50) return "A real start. Slow down, breathe between ideas, go again.";
  return "Everyone's first take sounds like this. The second one never does.";
};

function Waveform({ live }: { live: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    let buf: Uint8Array<ArrayBuffer> | null = null;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
    };
    size();
    window.addEventListener("resize", size);
    const BARS = 72;
    const smooth = new Float32Array(BARS);
    const draw = () => {
      const w = c.width;
      const h = c.height;
      ctx.clearRect(0, 0, w, h);
      const a = voice.analyser;
      if (a && live) {
        if (!buf || buf.length !== a.frequencyBinCount) buf = new Uint8Array(new ArrayBuffer(a.frequencyBinCount));
        a.getByteFrequencyData(buf);
      }
      const t = performance.now() / 1000;
      const gap = w / BARS;
      for (let i = 0; i < BARS; i++) {
        let v: number;
        if (a && live && buf) {
          const idx = Math.floor(Math.pow(i / BARS, 1.6) * buf.length * 0.55);
          v = buf[idx] / 255;
        } else {
          v = 0.06 + 0.05 * Math.sin(t * 2 + i * 0.35) + voice.level * 0.5 * Math.abs(Math.sin(i * 0.5 + t * 3));
        }
        smooth[i] += (v - smooth[i]) * 0.35;
        const bh = Math.max(2, smooth[i] * h * 0.95);
        ctx.fillStyle = i / BARS < 0.5 ? "#ff4a1c" : `rgba(255, ${74 + (i / BARS) * 120}, ${28 + (i / BARS) * 200}, 0.95)`;
        ctx.globalAlpha = 0.35 + smooth[i] * 0.65;
        const bw = Math.max(1, gap * 0.42);
        ctx.beginPath();
        ctx.roundRect(i * gap + (gap - bw) / 2, (h - bh) / 2, bw, bh, bw / 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
      window.removeEventListener("resize", size);
    };
  }, [live]);
  return <canvas ref={ref} className="h-24 w-full sm:h-28" aria-hidden />;
}

export default function BoothPage() {
  const root = useRef<HTMLElement>(null);
  const more = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [topicIdx, setTopicIdx] = useState(0);
  const [count, setCount] = useState(3);
  const [left, setLeft] = useState(DURATION);
  const [text, setText] = useState("");
  const [micOk, setMicOk] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const srSupported = useSyncExternalStore(() => () => {}, () => !!getSR(), () => true);
  const { ref: topicRef, set: scramble } = useScramble(TOPICS[0]);

  const run = useRef({ start: 0, talkMs: 0, silenceMs: 0, pauses: 0, longest: 0, lastT: 0, final: "", interim: "", sr: null as SR | null, timer: 0, done: false });

  useStage(
    root,
    { shape: "mic", x: 0.52, y: 0, scale: 1.8, rotZ: -0.3, rotX: 0.1, spin: 0.2, warm: 0.8, opacity: 1 },
    { x: 0.3, y: 0.32, scale: 1, opacity: 0.35 },
  );
  useStageOff(more);

  useEffect(() => {
    ensureVoiceTicker();
    const raf = requestAnimationFrame(() => setTopicIdx((Math.random() * TOPICS.length) | 0));
    const r = run.current;
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(r.timer);
      r.sr?.stop();
      stopMic();
    };
  }, []);

  useEffect(() => {
    scramble(TOPICS[topicIdx]);
  }, [topicIdx, scramble]);

  // every phase is a fresh "screen" — bring it back to the top
  useEffect(() => {
    if (phase !== "idle") app.lenis?.scrollTo(0, { duration: 0.8 });
  }, [phase]);

  const shuffle = () => {
    setTopicIdx((i) => {
      let n = i;
      while (n === i) n = (Math.random() * TOPICS.length) | 0;
      return n;
    });
    burst(0.4);
  };

  // voice-activity measurement, once per frame
  const measure = useCallback(() => {
    const r = run.current;
    const now = performance.now();
    const dt = now - r.lastT;
    r.lastT = now;
    if (voice.level > 0.09) {
      r.talkMs += dt;
      if (r.silenceMs > 900) r.pauses += 1;
      r.longest = Math.max(r.longest, r.silenceMs);
      r.silenceMs = 0;
    } else {
      r.silenceMs += dt;
    }
  }, []);

  const finish = useCallback(() => {
    const r = run.current;
    if (r.done) return;
    r.done = true;
    window.clearInterval(r.timer);
    gsap.ticker.remove(measure);
    try {
      r.sr?.stop();
    } catch {}
    const seconds = Math.max(1, (performance.now() - r.start) / 1000);
    const transcript = `${r.final} ${r.interim}`.replace(/\s+/g, " ").trim();
    const words = transcript ? transcript.split(" ").length : 0;
    const wpm = Math.round(words / (seconds / 60));
    const fillerList = countFillers(transcript);
    const talk = Math.min(1, r.talkMs / (seconds * 1000));
    const heard = words > 3;
    const flow = gsap.utils.clamp(15, 100, (talk / 0.78) * 100 - r.pauses * 4);
    const pace = gsap.utils.clamp(40, 100, 100 - Math.max(0, Math.abs(wpm - 140) - 25) * 1.2);
    const clean = gsap.utils.clamp(30, 100, 100 - fillerList.length * 9);
    // without a transcript we only know flow, so never award a perfect score on it alone
    const score = Math.round(heard ? flow * 0.4 + pace * 0.3 + clean * 0.3 : flow * 0.8);
    setResult({ score, words, wpm, fillers: fillerList.length, fillerList, talk, pauses: r.pauses, longest: r.longest / 1000, transcript, heard, seconds, noMic: !voice.active });
    setPhase("done");
    stopMic();
    burst(1);
    setStage({ shape: "mic", x: 0.52, y: 0, scale: 1.8, rotZ: -0.3, rotX: 0.1, spin: 0.2, warm: 1, opacity: 1 });
  }, [measure]);

  const begin = useCallback(() => {
    const r = run.current;
    Object.assign(r, { start: performance.now(), talkMs: 0, silenceMs: 0, pauses: 0, longest: 0, lastT: performance.now(), final: "", interim: "", done: false });
    setText("");
    setLeft(DURATION);
    setPhase("live");
    burst(0.9);

    const Ctor = getSR();
    if (Ctor && voice.active) {
      try {
        const sr = new Ctor();
        sr.continuous = true;
        sr.interimResults = true;
        sr.lang = "en-IN";
        sr.onresult = (e) => {
          let interim = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i];
            if (res.isFinal) r.final += ` ${res[0].transcript}`;
            else interim += res[0].transcript;
          }
          r.interim = interim;
          setText(`${r.final} ${interim}`.trim());
        };
        sr.onerror = () => {};
        sr.onend = () => {
          if (!r.done) {
            try {
              sr.start();
            } catch {}
          }
        };
        sr.start();
        r.sr = sr;
      } catch {
        r.sr = null;
      }
    }

    gsap.ticker.add(measure);
    r.timer = window.setInterval(() => {
      const remain = DURATION - (performance.now() - r.start) / 1000;
      setLeft(Math.max(0, Math.ceil(remain)));
      if (remain <= 0) finish();
    }, 100);
  }, [finish, measure]);

  const start = async () => {
    const ok = await startMic();
    setMicOk(ok);
    setResult(null);
    setCopied(false);
    setPhase("count");
    setCount(3);
    let n = 3;
    const id = window.setInterval(() => {
      n -= 1;
      if (n <= 0) {
        window.clearInterval(id);
        begin();
      } else {
        setCount(n);
        burst(0.3);
      }
    }, 800);
  };

  const again = () => {
    setPhase("idle");
    setResult(null);
    shuffle();
  };

  const shareText = result
    ? `I scored ${result.score}/100 in the InteractUp 30-second Speaker Booth.\n\nTopic: "${TOPICS[topicIdx]}"\n${result.heard ? `Pace: ${result.wpm} wpm · Fillers: ${result.fillers} · ` : ""}Talk time: ${Math.round(result.talk * 100)}%\n\nTry it yourself: ${typeof window !== "undefined" ? window.location.origin : ""}/booth`
    : "";

  return (
    <>
      <section ref={root} className="relative flex min-h-[100svh] flex-col justify-center pb-12 pt-[calc(var(--nav-h)+2rem)]">
        <div className="wrap">
          <div className="lg:w-[60%]">
            {/* ───── idle ───── */}
            {phase === "idle" && (
              <div key="idle">
                <Eyebrow className="mb-8 text-mute">The Speaker Booth · Stage-anxiety annihilator</Eyebrow>
                <Reveal as="h1" className="display t-h1" by="words" stagger={0.06}>
                  30 seconds. <span className="serif text-signal">Go.</span>
                </Reveal>
                <Reveal as="p" className="t-lead mt-7 max-w-lg text-bone/80" delay={0.25}>
                  One surprise topic, half a minute, no script. When the clock stops you get your pace, filler words, talk time and a fluency score.
                </Reveal>

                <Fade className="mt-10 max-w-2xl rounded-[1.75rem] border border-line bg-ink/65 p-7 backdrop-blur-md" delay={0.35}>
                  <div className="flex items-center justify-between">
                    <span className="label text-mute">Your impromptu topic</span>
                    <button type="button" onClick={shuffle} className="label ulink text-bone">Shuffle ↻</button>
                  </div>
                  <p className="display-soft mt-6 min-h-[3.3em] text-[clamp(1.5rem,2.7vw,2.5rem)] leading-[1.08]">
                    <span ref={topicRef as React.RefObject<HTMLSpanElement>}>{TOPICS[topicIdx]}</span>
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-line pt-6">
                    <button type="button" onClick={start} className="btn btn-signal" data-cursor="Go">
                      <span>Start the 30s challenge</span>
                      <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-ink" /></span>
                    </button>
                    <p className="label max-w-[26rem] text-mute">
                      We&apos;ll ask for your mic. The waveform is processed on your device{srSupported ? "; live captions use your browser's speech service" : ""}. Nothing is stored.
                    </p>
                  </div>
                </Fade>
              </div>
            )}

            {/* ───── countdown ───── */}
            {phase === "count" && (
              <div key="count" className="flex min-h-[60vh] flex-col justify-center" aria-live="assertive">
                <p className="label mb-4 text-mute">{micOk ? "Breathe in. Your topic:" : "No mic? Practise out loud anyway. Your topic:"}</p>
                <p className="display-soft max-w-2xl text-[clamp(1.5rem,2.7vw,2.5rem)] leading-[1.08]">{TOPICS[topicIdx]}</p>
                <p key={count} className="display mt-8 animate-[pop_0.8s_var(--ease-out-expo)] text-[clamp(10rem,30vw,26rem)] leading-[0.8] text-signal">{count}</p>
              </div>
            )}

            {/* ───── live ───── */}
            {phase === "live" && (
              <div key="live">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-signal" /></span>
                  <span className="label text-signal">{micOk ? "Live — speak now" : "Timer running — mic unavailable"}</span>
                </div>
                <p className="display-soft mt-5 max-w-2xl text-[clamp(1.3rem,2.2vw,2rem)] leading-[1.1] text-bone/85">{TOPICS[topicIdx]}</p>
                <p className="display mt-6 text-[clamp(7rem,19vw,17rem)] tabular-nums leading-[0.82]" aria-live="off">
                  00:{String(left).padStart(2, "0")}
                </p>
                <div className="mt-4 h-px w-full max-w-2xl bg-line">
                  <div className="h-px origin-left bg-signal transition-transform duration-100 ease-linear" style={{ transform: `scaleX(${1 - left / DURATION})` }} />
                </div>
                <div className="mt-6 max-w-2xl"><Waveform live={micOk} /></div>
                <div className="mt-4 max-w-2xl rounded-2xl border border-line bg-ink/60 p-5 backdrop-blur-md">
                  <p className="label mb-2 text-mute">Live transcript</p>
                  <p className="t-body min-h-[3em] text-bone/85">
                    {text ||
                      (!micOk
                        ? "Your mic is blocked, so we can't hear you. Treat this as a timed practice run, out loud."
                        : srSupported
                          ? "Listening… start talking on your topic."
                          : "Captions aren't available in this browser. We're still measuring your talk time and pauses.")}
                  </p>
                </div>
                <button type="button" onClick={finish} className="btn btn-ghost mt-6">Finish early</button>
              </div>
            )}

            {/* ───── results ───── */}
            {phase === "done" && result?.noMic && (
              <div key="nomic">
                <Eyebrow className="mb-6 text-signal">Practice run complete</Eyebrow>
                <h2 className="display t-h1">
                  {Math.round(result.seconds)} seconds, <span className="serif text-signal">done.</span>
                </h2>
                <p className="t-lead mt-6 max-w-lg text-bone/80">
                  You showed up, and that&apos;s the hard part. Allow microphone access in your browser to get the full scorecard: pace, filler words, talk time and a fluency score.
                </p>
                <div className="mt-8 flex flex-wrap gap-2.5">
                  <Btn onClick={again} variant="signal" cursor="Again">Try another topic</Btn>
                  <Btn href={LINKS.whatsappCommunity} variant="ghost">Join a live battle</Btn>
                </div>
              </div>
            )}

            {phase === "done" && result && !result.noMic && (
              <div key="done">
                <Eyebrow className="mb-6 text-signal">Speech complete</Eyebrow>
                <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
                  <p className="display text-[clamp(8rem,20vw,18rem)] leading-[0.8]">
                    {result.score}
                    <span className="serif text-[0.35em] text-signal">/100</span>
                  </p>
                  <div className="pb-3">
                    <p className="label text-mute">Fluency score · practice estimate</p>
                    <p className="display-soft t-h4 mt-2 max-w-sm">{verdict(result)}</p>
                  </div>
                </div>

                <ul className="mt-10 grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { k: "Pace", v: result.heard ? `${result.wpm}` : "—", u: "words / min", hint: "120–160 is conversational" },
                    { k: "Filler words", v: result.heard ? `${result.fillers}` : "—", u: result.fillerList.length ? [...new Set(result.fillerList)].slice(0, 3).join(", ") : "clean run", hint: "" },
                    { k: "Talk time", v: `${Math.round(result.talk * 100)}%`, u: `of ${Math.round(result.seconds)}s`, hint: "" },
                    { k: "Pauses", v: `${result.pauses}`, u: `longest ${result.longest.toFixed(1)}s`, hint: "" },
                  ].map((m) => (
                    <li key={m.k} className="rounded-2xl border border-line bg-ink/60 p-4 backdrop-blur-md">
                      <p className="label text-mute">{m.k}</p>
                      <p className="display mt-3 text-5xl">{m.v}</p>
                      <p className="label mt-2 text-mute">{m.u}</p>
                    </li>
                  ))}
                </ul>

                {result.transcript && (
                  <div className="mt-3 max-w-2xl rounded-2xl border border-line bg-ink/60 p-5 backdrop-blur-md">
                    <p className="label mb-2 text-mute">What we heard · {result.words} words</p>
                    <p className="t-body text-bone/80">{result.transcript}</p>
                  </div>
                )}
                {!result.heard && (
                  <p className="label mt-4 max-w-2xl text-mute">
                    Pace and filler counts need live captions (Chrome, Edge or Safari with mic access). This score is based on talk time and pauses.
                  </p>
                )}

                <div className="mt-8 flex flex-wrap gap-2.5">
                  <Btn onClick={again} variant="signal" cursor="Again">Try another topic</Btn>
                  <Btn href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} variant="ghost">Share on WhatsApp</Btn>
                  <button
                    type="button"
                    className={clsx("btn btn-ghost", copied && "!text-signal")}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(shareText);
                        setCopied(true);
                      } catch {}
                    }}
                  >
                    {copied ? "Copied" : "Copy result"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        <style>{`@keyframes pop{0%{transform:scale(0.6);opacity:0}60%{opacity:1}100%{transform:scale(1);opacity:1}}`}</style>
      </section>

      <section ref={more} className="sheet py-[14vh]">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow n="01" className="mb-8 opacity-70">How the booth scores you</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              Honest numbers. <span className="serif text-signal">Kind</span> room.
            </Reveal>
            <Reveal as="p" className="t-lead mt-8 max-w-md text-ink/70" delay={0.1}>
              The booth is a mirror, not a judge. It measures the mechanics so you can stop worrying about them. The real feedback comes from people, in a weekend battle.
            </Reveal>
            <Fade className="mt-10 flex flex-wrap gap-2.5" delay={0.15}>
              <Btn href={LINKS.whatsappCommunity} variant="ink">Join a live battle</Btn>
              <Btn href={LINKS.fluency} variant="ghost">Get coached</Btn>
            </Fade>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            {[
              ["Flow · 40%", "How much of your 30 seconds you actually spent talking, minus long stalls. Silence is fine. Freezing isn't."],
              ["Pace · 30%", "Words per minute. Around 120–160 sounds confident; much faster usually means nerves."],
              ["Clean delivery · 30%", "Every “um”, “like” and “basically” we catch costs a few points."],
              ["What it can't hear", "Ideas, structure, humour, eye contact. That's what the Orator's Arena is for."],
            ].map(([a, b]) => (
              <div key={a}>
                <Rule />
                <div className="grid grid-cols-12 gap-4 py-5">
                  <p className="display-soft col-span-12 text-xl sm:col-span-5">{a}</p>
                  <p className="t-body col-span-12 text-ink/70 sm:col-span-7">{b}</p>
                </div>
              </div>
            ))}
            <Rule />
          </div>
        </div>
      </section>
    </>
  );
}
