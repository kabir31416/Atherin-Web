/**
 * Authoring stage for offline renders. Not part of the site bundle.
 * Query: ?kind=hero|core|modules|browser|phone|globe|flow|shield&size=1024
 */
import { buildHero, buildServiceObject, createStage, frameObject, materials, type ServiceObject } from "../../src/three/scene";

const q = new URLSearchParams(location.search);
const kind = q.get("kind") ?? "hero";
const size = Number(q.get("size") ?? 1024);

const canvas = document.getElementById("c") as HTMLCanvasElement;
canvas.width = canvas.height = size;
canvas.style.width = canvas.style.height = `${size}px`;

const stage = createStage(canvas, { dpr: 1, preserveDrawingBuffer: true });
stage.renderer.setSize(size, size, false);
stage.camera.aspect = 1;
stage.camera.updateProjectionMatrix();

const m = materials();
if (kind === "hero" || kind === "core") {
  // "core" = hero without the glass plate, for dark backgrounds
  const rig = buildHero(m, { plate: kind === "hero" });
  stage.scene.add(rig.root);
  frameObject(stage.camera, 5.9);
} else {
  stage.scene.add(buildServiceObject(kind as ServiceObject, m));
  frameObject(stage.camera, 4.0);
}

stage.renderer.render(stage.scene, stage.camera);
(window as unknown as { __done: boolean }).__done = true;
