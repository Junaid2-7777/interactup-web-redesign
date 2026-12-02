import { SHAPES } from "@/lib/stage";

const N = SHAPES.length;

const SIMPLEX = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const attrs = SHAPES.map((_, i) => `attribute vec3 p${i};`).join("\n");
const weights = SHAPES.map((_, i) => `float w${i} = pow(max(uW[${i}], 0.0), e);`).join("\n  ");
const sum = SHAPES.map((_, i) => `w${i}`).join(" + ");
const norm = SHAPES.map((_, i) => `w${i} /= total;`).join(" ");
const blend = SHAPES.map((_, i) => `p${i} * w${i}`).join(" + ");
const sq = SHAPES.map((_, i) => `w${i} * w${i}`).join(" + ");

export const vertexShader = /* glsl */ `
${attrs}
attribute vec4 aRand;

uniform float uW[${N}];
uniform float uTime;
uniform float uAudio;
uniform float uVel;
uniform float uBurst;
uniform float uSize;
uniform float uPR;
uniform float uOpacity;
uniform float uWarm;
uniform float uFocus;
uniform float uPointer;
uniform vec3 uRayO;
uniform vec3 uRayD;
uniform vec3 uCold;
uniform vec3 uHot;
uniform vec3 uSpark;

varying vec3 vColor;
varying float vAlpha;

${SIMPLEX}

void main() {
  float r = aRand.x;
  // Per-particle exponent staggers the hand-off between forms.
  float e = mix(0.5, 2.6, r);
  ${weights}
  float total = ${sum} + 1e-5;
  ${norm}
  vec3 pos = ${blend};

  // "Energy" peaks mid-morph: particles scatter, then resolve.
  float energy = 1.0 - (${sq});
  energy = clamp(energy * 1.6 + uBurst, 0.0, 1.6);
  vec3 q = pos * 0.75 + vec3(r * 7.0, uTime * 0.12, aRand.z * 5.0);
  vec3 turb = vec3(snoise(q), snoise(q + vec3(31.4, 0.0, 12.7)), snoise(q + vec3(7.1, 54.2, 3.3)));
  pos += turb * energy * (0.75 + r * 0.7);

  // Orb — a breathing voice
  vec3 nrm = normalize(p0 + 1e-5);
  float breathe = snoise(nrm * 1.55 + vec3(0.0, uTime * 0.22, 0.0)) * 0.17
                + snoise(nrm * 4.2 + vec3(uTime * 0.35)) * 0.045;
  breathe *= 1.0 + uAudio * 3.2;
  breathe += uAudio * 0.12 * sin(nrm.y * 16.0 - uTime * 7.0);
  pos += nrm * breathe * w0;

  // Field — slow drift
  pos += vec3(sin(uTime * 0.21 + r * 40.0), cos(uTime * 0.17 + aRand.z * 40.0), sin(uTime * 0.13 + aRand.w * 30.0)) * 0.1 * w1;

  // Wave — a field of sound
  float wv = sin(p2.x * 1.35 + uTime * 0.9) * 0.2
           + sin(p2.z * 2.1 + uTime * 0.62 + p2.x * 0.55) * 0.15
           + snoise(vec3(p2.xz * 0.42, uTime * 0.11)) * 0.42;
  pos.y += wv * (1.0 + uAudio * 2.6) * w2;

  // Mic — the grille pulses with the voice
  float head = smoothstep(0.25, 0.75, p3.y);
  pos.xz *= 1.0 + uAudio * 0.22 * head * w3;

  // Micro-life
  pos += (aRand.yzw - 0.5) * 0.014 * (1.0 + uAudio * 5.0 + uVel * 4.0);
  pos += turb * 0.018 * (1.0 + uVel * 6.0);

  vec4 wp = modelMatrix * vec4(pos, 1.0);

  // Pointer — particles part around the cursor ray
  vec3 toP = wp.xyz - uRayO;
  vec3 perp = toP - uRayD * dot(toP, uRayD);
  float d = length(perp);
  float f = smoothstep(0.85, 0.0, d);
  wp.xyz += normalize(perp + 1e-5) * f * f * uPointer * (0.22 + r * 0.5);

  vec4 mv = viewMatrix * wp;
  gl_Position = projectionMatrix * mv;

  float depth = -mv.z;
  float coc = abs(depth - uFocus) * 0.055;
  float sparkle = step(0.94, aRand.w);
  float size = uSize * (0.9 + aRand.y * 1.5) * (1.0 + sparkle * 1.3);
  gl_PointSize = (size + coc * 9.0) * uPR * (6.0 / depth);

  float a = uOpacity * (0.42 + 0.58 * aRand.z) * 1.15 / (1.0 + coc * coc * 22.0);
  a *= 0.72 + 0.28 * sin(uTime * (1.2 + r * 2.0) + r * 90.0);
  a *= 1.0 + f * 1.4;
  vAlpha = a;

  float c = clamp(uWarm + (aRand.w - 0.5) * 0.7 + wp.y * 0.1 + energy * 0.25, 0.0, 1.0);
  vec3 col = mix(uCold, uHot, smoothstep(0.0, 1.0, c));
  col = mix(col, uSpark, sparkle * 0.85 + f * 0.35);
  vColor = col;
}
`;

export const fragmentShader = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.06, d);
  a *= a;
  if (a * vAlpha < 0.003) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`;
