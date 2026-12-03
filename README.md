# InteractUp — Speak Up.

> **⚠️ Proprietary — All Rights Reserved.**
> This code is **not** open source. No part of this repository may be copied, modified, distributed, or deployed without prior written permission from the author. See [`LICENSE`](./LICENSE).

A ground-up reimagining of [interactup.in](https://www.interactup.in), the website of InteractUp, a registered national youth NGO in India.

The idea in one line: **the site has a voice, and it listens to yours.** A single WebGL particle sculpture follows the visitor through every page, re-forming into the symbol of each chapter: a breathing orb, a field of sound, a microphone, the map of India, two speech bubbles, a globe, a lectern, and finally the word **UP**. Grant microphone access and the sculpture moves when you speak.

---

## What's inside

| Route | For | What it does |
| --- | --- | --- |
| `/` | Everyone | Twelve-chapter scroll story: manifesto, impact map, an audience index, a horizontal programme reel with photographs, booth teaser, playable streak ladder, immersion estimator, partner pitch, voices, live archive, committee. |
| `/programs` | Students, communities | All 17 programmes across four tracks (Speak · Lead · Build · Belong), filterable, each with a direct application link. |
| `/booth` | Students | **The 30-Second Speaker Booth.** Surprise topic, countdown, live waveform, live captions, then a scorecard: pace (wpm), filler words, talk time, pauses and a fluency score. Shareable to WhatsApp. |
| `/immersion` | Colleges | University Immersion Program: pedagogy cycle, performance arenas, the Delhi Market Challenge, an explorer for ten mind games, itinerary tabs and a cohort budget estimator that drafts a proposal request. |
| `/partners` | Companies, colleges | Audience numbers, six partnership formats, a "start a chapter" flow and an enquiry form that composes a WhatsApp message (no backend, nothing stored). |
| `/circle` | Students | Three-question matchmaker that recommends the three best-fit programmes. |
| `/team` | Everyone | National Core Committee 2026–27 and the member privilege charter. |

### Designed for four audiences

A persona switch (Student · College · Company · Community) lives in the hero, the menu and the "Four ways in" index. Choosing one re-tunes the hero copy and calls-to-action site-wide and is remembered between visits.

## Experience details

- **Persistent WebGL stage.** One `THREE.Points` system (26k–72k particles depending on device), nine morph targets blended in a custom vertex shader with per-particle stagger, simplex-noise turbulence that peaks mid-morph, pointer-ray repulsion, depth-of-field, and a cold-violet to hot-vermilion colour temperature that warms as the story progresses.
- **Voice-reactive.** An in-page `AnalyserNode` turns mic level into shader uniforms. Audio never leaves the device; without permission a soft synthetic "breath" keeps the stage alive.
- **3D made in Blender.** The microphone, speech-bubble mark and lectern are modelled procedurally in Blender and baked to 211 KB Int16 point clouds (`tools/blender/build_points.py`). The social share image is a Blender render (`tools/blender/render_og.py`).
- **Motion system.** Lenis smooth scroll and GSAP ScrollTrigger on one clock; masked SplitText reveals that wait for fonts and never play behind a curtain; a pinned horizontal reel; a real-progress preloader; curtain route transitions; a single-disc cursor that inverts whatever is beneath it; magnetic buttons; a variable-font wordmark that swells toward the pointer.
- **Typography.** Bricolage Grotesque at its natural width, in sentence case, for headings; Instrument Serif (upright) for quoted speech only; Geist for text and labels; Geist Mono for figures only. Headings carry no coloured or italic accent words.
- **Colour.** Ink, bone and paper, with one accent (signal orange) reserved for actions, live states and key figures. Violet appears only inside the particle sculpture.
- **Navigation.** The top bar is always visible and takes the tone of the section beneath it. On wide screens a chapter index sits inside the page gutter, so it never covers content.

## Engineering notes

- **Next.js 16 (App Router, Cache Components).** Every route is statically prerendered. three.js is code-split and loaded after first paint.
- **Performance.** Capped device-pixel-ratio, adaptive particle counts, no post-processing passes, and rendering is skipped entirely while a light section covers the canvas or the tab is hidden. Photography goes through `next/image` (AVIF/WebP, lazy).
- **Accessibility.** Semantic landmarks, skip link, visible focus, ARIA on tabs, radios and menus. `prefers-reduced-motion` disables smooth scroll and reveal choreography, and the site is fully usable without WebGL or a microphone.
- **No backend, no tracking.** Forms hand off to WhatsApp and Google Forms exactly as InteractUp runs them today.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build && pnpm start
```

Regenerate the 3D assets (optional, needs Blender 4.2+):

```bash
blender --background --python tools/blender/build_points.py -- public/points
python tools/blender/build_fonts.py .next/static/media tools/blender/fonts   # after pnpm build; needs fonttools + brotli
blender --background --python tools/blender/render_og.py -- public/og.png
```

## Project map

```
src/
  app/                  routes, metadata, sitemap, manifest
  components/
    gl/                 Stage (renderer), shaders, shape generators
    core/               Shell (Lenis + transitions), Nav, Preloader, Cursor, Footer
    home/               home-page chapters
    sections/           shared sections (PageHero, Ladder, Estimator)
    pages/              one client view per route
    ui/                 Reveal, Fade, Btn, Magnetic, Counter, Marquee, useStage
  lib/
    site.ts             all content: figures, programmes and links from interactup.in
    stage.ts            WebGL stage targets
    voice.ts            microphone to level
tools/blender/          procedural modelling and render scripts
public/points/          baked point clouds
```

## Content & credits

- All facts, figures, programme descriptions, testimonials and application links are carried over from the live InteractUp site. Team and event photography is InteractUp's own, copied from the live site into `public/photos/` (WebP).
- The photographs on the programme cards (`public/photos/programs/`) are placeholders from [Unsplash](https://unsplash.com/license), to be replaced with InteractUp's own.
- `tools/blender/fonts/` holds static cuts of Bricolage Grotesque and Geist (both SIL Open Font License 1.1), used only to render the share image.
- India map geometry: [`@svg-maps/india`](https://github.com/VictorCazanave/svg-maps) (CC BY 4.0).
- Built with Next.js, React, three.js, GSAP, Lenis and Tailwind CSS, each under its own licence.
- Design references studied: Lando Norris (OFF+BRAND), Igloo Inc (abeto), Lusion, Active Theory, Obys, Locomotive, Unseen Studio, Cuberto, basement.studio, Dogstudio, Noomo, Resn.

---

© 2026 Junaid. **All rights reserved.** The InteractUp name, logo and programme content belong to InteractUp.
