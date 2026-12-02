import type { ShapeName } from "@/lib/stage";

/** Deterministic PRNG so the sculpture is identical on every visit. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;

function orb(n: number): Float32Array {
  const r = mulberry32(11);
  const out = new Float32Array(n * 3);
  const shell = Math.floor(n * 0.86);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    let x: number, y: number, z: number;
    if (i < shell) {
      y = 1 - (2 * (i + 0.5)) / shell;
      const rad = Math.sqrt(1 - y * y);
      const phi = i * golden;
      const k = 0.985 + r() * 0.03;
      x = Math.cos(phi) * rad * k;
      z = Math.sin(phi) * rad * k;
      y *= k;
    } else {
      // two tilted orbit rings — "sound leaving the body"
      const ring = i % 2;
      const a = r() * TAU;
      const R = (ring ? 1.52 : 1.32) + (r() - 0.5) * 0.035;
      const tilt = ring ? 0.5 : -0.34;
      const px = Math.cos(a) * R;
      const pz = Math.sin(a) * R;
      const py = (r() - 0.5) * 0.02;
      x = px;
      y = py * Math.cos(tilt) - pz * Math.sin(tilt);
      z = py * Math.sin(tilt) + pz * Math.cos(tilt);
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

function field(n: number): Float32Array {
  const r = mulberry32(23);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    out[i * 3] = (r() - 0.5) * 10;
    out[i * 3 + 1] = (r() - 0.5) * 5.6;
    out[i * 3 + 2] = (r() - 0.5) * 7 - 1.2;
  }
  return out;
}

function wave(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const rows = Math.max(40, Math.round(Math.sqrt(n / 5.5)));
  const cols = Math.ceil(n / rows);
  for (let i = 0; i < n; i++) {
    const row = i % rows;
    const col = Math.floor(i / rows);
    out[i * 3] = (col / (cols - 1) - 0.5) * 10.5;
    out[i * 3 + 1] = 0;
    out[i * 3 + 2] = (row / (rows - 1) - 0.5) * 5.2;
  }
  return out;
}

function globe(n: number): Float32Array {
  const r = mulberry32(41);
  const out = new Float32Array(n * 3);
  const arcs: [number[], number[]][] = [];
  const rp = () => {
    const u = r() * 2 - 1;
    const t = r() * TAU;
    const s = Math.sqrt(1 - u * u);
    return [s * Math.cos(t), u, s * Math.sin(t)];
  };
  for (let i = 0; i < 18; i++) arcs.push([rp(), rp()]);
  for (let i = 0; i < n; i++) {
    const pick = r();
    let x: number, y: number, z: number;
    if (pick < 0.42) {
      // graticule
      if (i % 2) {
        const lat = ((Math.floor(r() * 11) + 1) / 12) * Math.PI;
        const lon = r() * TAU;
        x = Math.sin(lat) * Math.cos(lon);
        y = Math.cos(lat);
        z = Math.sin(lat) * Math.sin(lon);
      } else {
        const lon = (Math.floor(r() * 24) / 24) * TAU;
        const lat = r() * Math.PI;
        x = Math.sin(lat) * Math.cos(lon);
        y = Math.cos(lat);
        z = Math.sin(lat) * Math.sin(lon);
      }
    } else if (pick < 0.74) {
      [x, y, z] = rp();
    } else {
      // great-circle arcs — connections lifting off the surface
      const [a, b] = arcs[Math.floor(r() * arcs.length)];
      const t = r();
      let vx = a[0] + (b[0] - a[0]) * t;
      let vy = a[1] + (b[1] - a[1]) * t;
      let vz = a[2] + (b[2] - a[2]) * t;
      const len = Math.hypot(vx, vy, vz) || 1;
      const lift = 1 + Math.sin(t * Math.PI) * 0.26;
      vx = (vx / len) * lift;
      vy = (vy / len) * lift;
      vz = (vz / len) * lift;
      x = vx;
      y = vy;
      z = vz;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/**
 * Rasterise any 2D drawing and rejection-sample particles from its alpha mask.
 * `edge` draws the linework that should attract extra density.
 */
function fromMask(
  n: number,
  seed: number,
  w: number,
  h: number,
  fill: (ctx: CanvasRenderingContext2D) => void,
  edge: ((ctx: CanvasRenderingContext2D) => void) | null,
  edgeShare: number,
  depth: number,
): Float32Array {
  const r = mulberry32(seed);
  const collect = (draw: (ctx: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    draw(ctx);
    const data = ctx.getImageData(0, 0, w, h).data;
    const px: number[] = [];
    for (let i = 3, p = 0; i < data.length; i += 4, p++) if (data[i] > 110) px.push(p);
    return px;
  };
  const fillPx = collect(fill);
  const edgePx = edge ? collect(edge) : [];
  const out = new Float32Array(n * 3);
  if (!fillPx.length) return out;

  let minX = w, maxX = 0, minY = h, maxY = 0;
  for (const p of fillPx) {
    const x = p % w;
    const y = (p / w) | 0;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const half = Math.max(maxX - minX, maxY - minY) / 2;

  for (let i = 0; i < n; i++) {
    const useEdge = edgePx.length > 0 && r() < edgeShare;
    const src = useEdge ? edgePx : fillPx;
    const p = src[(r() * src.length) | 0];
    const x = (p % w) + r();
    const y = ((p / w) | 0) + r();
    out[i * 3] = (x - cx) / half;
    out[i * 3 + 1] = -(y - cy) / half;
    out[i * 3 + 2] = (r() - 0.5) * depth * (useEdge ? 1.6 : 1);
  }
  return out;
}

async function india(n: number): Promise<Float32Array> {
  const mod = await import("@svg-maps/india");
  const map = (mod as unknown as { default: { viewBox: string; locations: { path: string }[] } }).default;
  const [, , vw, vh] = map.viewBox.split(" ").map(Number);
  const S = 1.15;
  const w = Math.round(vw * S);
  const h = Math.round(vh * S);
  const paths = map.locations.map((l) => new Path2D(l.path));
  return fromMask(
    n,
    57,
    w,
    h,
    (ctx) => {
      ctx.scale(S, S);
      ctx.fillStyle = "#fff";
      paths.forEach((p) => ctx.fill(p));
    },
    (ctx) => {
      ctx.scale(S, S);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      paths.forEach((p) => ctx.stroke(p));
    },
    0.5,
    0.05,
  );
}

async function up(n: number): Promise<Float32Array> {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-bricolage").trim() || "sans-serif";
  const font = `800 300px ${family}, "Arial Black", sans-serif`;
  try {
    await document.fonts.load(font, "UP");
  } catch {
    /* fall back to system face */
  }
  const w = 900;
  const h = 420;
  const draw = (stroke: boolean) => (ctx: CanvasRenderingContext2D) => {
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.letterSpacing = "-10px";
    if (stroke) {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.strokeText("UP", w / 2, h / 2 + 12);
    } else {
      ctx.fillStyle = "#fff";
      ctx.fillText("UP", w / 2, h / 2 + 12);
    }
  };
  return fromMask(n, 73, w, h, draw(false), draw(true), 0.42, 0.16);
}

async function bin(name: string, n: number, seed: number): Promise<Float32Array> {
  const res = await fetch(`/points/${name}.bin`);
  const src = new Int16Array(await res.arrayBuffer());
  const count = src.length / 3;
  const r = mulberry32(seed);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const j = (i % count) * 3;
    const jitter = i < count ? 0 : 0.012;
    out[i * 3] = src[j] / 32767 + (r() - 0.5) * jitter;
    out[i * 3 + 1] = src[j + 1] / 32767 + (r() - 0.5) * jitter;
    out[i * 3 + 2] = src[j + 2] / 32767 + (r() - 0.5) * jitter;
  }
  return out;
}

export async function buildShapes(n: number): Promise<Record<ShapeName, Float32Array>> {
  const [micP, bubblesP, podiumP, indiaP, upP] = await Promise.all([
    bin("mic", n, 3),
    bin("bubbles", n, 5),
    bin("podium", n, 7),
    india(n),
    up(n),
  ]);
  return {
    orb: orb(n),
    field: field(n),
    wave: wave(n),
    mic: micP,
    india: indiaP,
    bubbles: bubblesP,
    globe: globe(n),
    up: upP,
    podium: podiumP,
  };
}
