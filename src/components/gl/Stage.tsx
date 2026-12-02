"use client";

import { useEffect, useRef } from "react";
import { SHAPES, stageLive, stageTarget } from "@/lib/stage";
import { app, gsap } from "@/lib/app";

/**
 * The persistent WebGL stage: one particle sculpture that follows the visitor
 * through the whole site, re-forming into a new symbol for every chapter.
 */
export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const [THREE, { buildShapes }, { vertexShader, fragmentShader }] = await Promise.all([
        import("three"),
        import("./shapes"),
        import("./shaders"),
      ]);
      if (disposed) return;

      const mobile = window.innerWidth < 820;
      const lowPower = (navigator.hardwareConcurrency || 8) <= 4;
      const COUNT = mobile ? 26000 : lowPower ? 44000 : 72000;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: false,
        });
      } catch {
        stageLive.ready = true; // no WebGL — the site still works without the sculpture
        return;
      }
      renderer.setClearColor(0x000000, 0);
      const pr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
      renderer.setPixelRatio(pr);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
      camera.position.set(0, 0, 6);

      const shapes = await buildShapes(COUNT);
      if (disposed) {
        renderer.dispose();
        return;
      }

      const geo = new THREE.BufferGeometry();
      SHAPES.forEach((name, i) => geo.setAttribute(`p${i}`, new THREE.BufferAttribute(shapes[name], 3)));
      geo.setAttribute("position", geo.getAttribute("p0"));
      const rand = new Float32Array(COUNT * 4);
      for (let i = 0; i < rand.length; i++) rand[i] = Math.random();
      geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);

      const weights = new Float32Array(SHAPES.length);
      weights[SHAPES.indexOf(stageTarget.shape)] = 1;

      const uniforms = {
        uW: { value: weights },
        uTime: { value: 0 },
        uAudio: { value: 0 },
        uVel: { value: 0 },
        uBurst: { value: 1.2 },
        uSize: { value: 1 },
        uPR: { value: pr },
        uOpacity: { value: 0 },
        uWarm: { value: stageTarget.warm },
        uFocus: { value: 6 },
        uPointer: { value: 0 },
        uRayO: { value: new THREE.Vector3(0, 0, 6) },
        uRayD: { value: new THREE.Vector3(0, 0, -1) },
        uCold: { value: new THREE.Color("#6a4dff") },
        uHot: { value: new THREE.Color("#ff4a1c") },
        uSpark: { value: new THREE.Color("#fff1e0") },
      };

      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geo, material);
      points.frustumCulled = false;
      const rig = new THREE.Group();
      rig.add(points);
      scene.add(rig);

      // ── sizing
      let halfW = 1;
      let halfH = 1;
      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
        halfW = halfH * camera.aspect;
      };
      resize();
      window.addEventListener("resize", resize);

      // ── pointer
      const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: 0 };
      const onMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
        pointer.active = 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      const ray = new THREE.Raycaster();
      const ndc = new THREE.Vector2();

      // ── eased state
      const cur = { x: 0, y: 0, scale: 0.6, rotX: 0, rotY: 0, rotZ: 0, opacity: 0, warm: stageTarget.warm, size: 1, pointer: 0 };
      let last = performance.now();
      let hidden = document.hidden;
      const onVis = () => {
        hidden = document.hidden;
        last = performance.now();
      };
      document.addEventListener("visibilitychange", onVis);

      const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));

      const tick = () => {
        if (hidden) return;
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const t = stageTarget;

        // shape weights
        const target = SHAPES.indexOf(t.shape);
        for (let i = 0; i < weights.length; i++) weights[i] = damp(weights[i], i === target ? 1 : 0, 2.6, dt);

        cur.opacity = damp(cur.opacity, app.covered ? 0 : t.opacity, 3.2, dt);
        if (cur.opacity < 0.004 && t.opacity === 0) {
          if (canvas.style.visibility !== "hidden") canvas.style.visibility = "hidden";
          return; // nothing to draw — skip the frame entirely
        }
        if (canvas.style.visibility === "hidden") canvas.style.visibility = "visible";

        cur.x = damp(cur.x, t.x, 2.4, dt);
        cur.y = damp(cur.y, t.y, 2.4, dt);
        cur.scale = damp(cur.scale, t.scale, 2.4, dt);
        cur.warm = damp(cur.warm, t.warm, 1.8, dt);
        cur.size = damp(cur.size, t.size, 3, dt);
        cur.pointer = damp(cur.pointer, t.pointer * pointer.active, 4, dt);
        cur.rotX = damp(cur.rotX, t.rotX, 2.4, dt);
        cur.rotZ = damp(cur.rotZ, t.rotZ, 2.4, dt);

        const time = now / 1000;
        if (t.spin !== 0) {
          cur.rotY += t.spin * dt * (1 + stageLive.velocity * 3);
        } else {
          const goal = t.rotY + Math.sin(time * 0.35) * 0.14;
          let diff = (goal - cur.rotY) % (Math.PI * 2);
          if (diff > Math.PI) diff -= Math.PI * 2;
          if (diff < -Math.PI) diff += Math.PI * 2;
          cur.rotY = damp(cur.rotY, cur.rotY + diff, 2.2, dt);
        }

        pointer.sx = damp(pointer.sx, pointer.x, 3.5, dt);
        pointer.sy = damp(pointer.sy, pointer.y, 3.5, dt);

        rig.position.set(cur.x * halfW, cur.y * halfH, 0);
        rig.scale.setScalar(cur.scale);
        rig.rotation.set(cur.rotX - pointer.sy * 0.16, cur.rotY + pointer.sx * 0.22, cur.rotZ);

        ndc.set(pointer.x, pointer.y);
        ray.setFromCamera(ndc, camera);
        uniforms.uRayO.value.copy(ray.ray.origin);
        uniforms.uRayD.value.copy(ray.ray.direction);

        stageLive.burst = damp(stageLive.burst, 0, 2.2, dt);
        uniforms.uTime.value = time;
        uniforms.uAudio.value = damp(uniforms.uAudio.value, stageLive.audio, 9, dt);
        uniforms.uVel.value = damp(uniforms.uVel.value, Math.min(stageLive.velocity, 1.5), 5, dt);
        uniforms.uBurst.value = stageLive.burst;
        uniforms.uOpacity.value = cur.opacity;
        uniforms.uWarm.value = cur.warm;
        uniforms.uSize.value = cur.size * (mobile ? 1.25 : 1);
        uniforms.uPointer.value = cur.pointer;

        renderer.render(scene, camera);
        if (!stageLive.ready) stageLive.ready = true;
      };

      gsap.ticker.add(tick);

      cleanup = () => {
        gsap.ticker.remove(tick);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVis);
        geo.dispose();
        material.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ width: "100vw", height: "100lvh" }}
    />
  );
}
