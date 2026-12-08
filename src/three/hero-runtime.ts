/**
 * Live hero centerpiece. Loaded with dynamic import() only on capable devices
 * (see HeroStage). Mirrors the framing of /public/3d/hero.webp so the poster →
 * canvas hand-off is seamless.
 */
import { MathUtils } from "three";
import { buildHero, createStage, frameObject } from "./scene";

export interface HeroHandle {
  dispose: () => void;
}

export const mountHero = (canvas: HTMLCanvasElement, onFirstFrame: () => void): HeroHandle => {
  const stage = createStage(canvas);
  const rig = buildHero();
  stage.scene.add(rig.root);
  frameObject(stage.camera, 5.9);

  const baseRot = { x: rig.root.rotation.x, y: rig.root.rotation.y };
  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };
  let scrollTilt = 0;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    stage.renderer.setSize(w, h, false);
    stage.camera.aspect = w / h;
    stage.camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const onPointer = (e: PointerEvent) => {
    target.y = (e.clientX / window.innerWidth - 0.5) * 0.5;
    target.x = (e.clientY / window.innerHeight - 0.5) * 0.3;
  };
  const onScroll = () => {
    scrollTilt = Math.min(1, window.scrollY / window.innerHeight);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  // Only render while visible on screen and the tab is active
  let inView = true;
  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) loop();
  });
  io.observe(canvas);
  const onVisibility = () => {
    if (!document.hidden) loop();
  };
  document.addEventListener("visibilitychange", onVisibility);

  const start = performance.now();
  let raf = 0;
  let first = true;
  let running = false;

  function frame(now: number) {
    running = false;
    if (!inView || document.hidden) return;
    const t = 1.2 + (now - start) / 1000;
    rig.update(t);
    current.x = MathUtils.lerp(current.x, target.x, 0.05);
    current.y = MathUtils.lerp(current.y, target.y, 0.05);
    rig.root.rotation.x = baseRot.x + current.x + scrollTilt * 0.35;
    rig.root.rotation.y = baseRot.y + current.y;
    rig.root.position.y = scrollTilt * 0.4;
    stage.renderer.render(stage.scene, stage.camera);
    if (first) {
      first = false;
      onFirstFrame();
    }
    loop();
  }
  function loop() {
    if (running) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }
  loop();

  return {
    dispose: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      stage.dispose();
    },
  };
};
