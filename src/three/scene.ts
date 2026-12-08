/**
 * Atherin 3D scene kit (Three.js).
 *
 * One lighting rig + material language shared by:
 *  - the live hero centerpiece (lazy-loaded on capable desktops), and
 *  - the offline renders in /public/3d (see scripts/render-3d), used for the
 *    service illustrations and as the hero's poster / mobile fallback.
 *
 * Keep geometry counts low: this runs on integrated GPUs.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const PALETTE = {
  accent: new Color("#E87532"),
  graphite: new Color("#242424"),
  ink: new Color("#111111"),
  ash: new Color("#C8C8C6"),
};

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

export const materials = () => ({
  chrome: new MeshStandardMaterial({ color: "#f2f2f0", metalness: 1, roughness: 0.14 }),
  satin: new MeshStandardMaterial({ color: "#d9d9d6", metalness: 1, roughness: 0.38 }),
  graphite: new MeshStandardMaterial({ color: "#1c1c1c", metalness: 0.6, roughness: 0.35 }),
  screen: new MeshStandardMaterial({ color: "#0f0f10", metalness: 0.2, roughness: 0.25 }),
  glass: new MeshPhysicalMaterial({
    color: "#ffffff",
    metalness: 0,
    roughness: 0.08,
    transparent: true,
    opacity: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    depthWrite: false,
  }),
  accent: new MeshStandardMaterial({
    color: "#d9601f",
    metalness: 0.35,
    roughness: 0.32,
    emissive: PALETTE.accent,
    emissiveIntensity: 0.12,
  }),
  glow: new MeshBasicMaterial({ color: PALETTE.accent, toneMapped: false }),
  ui: new MeshBasicMaterial({ color: "#3a3a3c" }),
  uiLight: new MeshBasicMaterial({ color: "#7a7a7c" }),
});

type Mats = ReturnType<typeof materials>;

/* ------------------------------------------------------------------ */
/* Renderer, environment & lights                                      */
/* ------------------------------------------------------------------ */

export interface Stage {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  dispose: () => void;
}

export const createStage = (canvas: HTMLCanvasElement, opts: { dpr?: number; preserveDrawingBuffer?: boolean } = {}): Stage => {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: opts.preserveDrawingBuffer ?? false,
  });
  renderer.setPixelRatio(opts.dpr ?? Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environment = env;
  pmrem.dispose();

  // Key light (cool white, upper left) + burnt-orange rim (behind, right)
  const key = new DirectionalLight("#ffffff", 1.6);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new PointLight(PALETTE.accent, 70, 14, 1.5);
  rim.position.set(3.2, -1.4, -2.6);
  scene.add(rim);
  const fill = new PointLight("#ffd9c2", 6, 12, 2);
  fill.position.set(2.5, 2.5, 3);
  scene.add(fill);

  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 8.4);

  const dispose = () => {
    scene.traverse((o) => {
      const m = o as Mesh;
      m.geometry?.dispose();
      const mat = m.material as { dispose?: () => void } | { dispose?: () => void }[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose?.());
      else mat?.dispose?.();
    });
    env.dispose();
    renderer.dispose();
  };

  return { renderer, scene, camera, dispose };
};

/** Soft radial sprite used for glows and data nodes. */
const glowTexture = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
};

/* ------------------------------------------------------------------ */
/* Hero centerpiece                                                    */
/* ------------------------------------------------------------------ */

export interface HeroRig {
  root: Group;
  update: (t: number) => void;
}

export const buildHero = (m: Mats = materials(), opts: { plate?: boolean } = {}): HeroRig => {
  const root = new Group();

  // Faceted chrome core — the "digital sphere"
  const coreGeo = new IcosahedronGeometry(1.18, 1);
  const core = new Mesh(coreGeo, m.chrome);
  core.material.flatShading = true;
  root.add(core);

  // Geodesic network shell (edges) + data nodes on its vertices
  const shellGeo = new IcosahedronGeometry(1.75, 1);
  const shell = new LineSegments(
    new EdgesGeometry(shellGeo),
    new LineBasicMaterial({ color: "#6f6f6f", transparent: true, opacity: 0.7 }),
  );
  const nodes = new Points(
    dedupeVertices(shellGeo),
    new PointsMaterial({
      size: 0.11,
      map: glowTexture(),
      color: "#ffffff",
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const shellGroup = new Group();
  shellGroup.add(shell, nodes);
  root.add(shellGroup);

  // Highlighted (orange) nodes
  const hot = new Group();
  const hotPositions = dedupeVertices(shellGeo).getAttribute("position");
  [2, 7, 11].forEach((i) => {
    const s = new Mesh(new SphereGeometry(0.045, 16, 16), m.glow);
    s.position.fromBufferAttribute(hotPositions, i);
    hot.add(s);
  });
  shellGroup.add(hot);

  // Orbital chrome rings
  const ringA = new Mesh(new TorusGeometry(2.25, 0.032, 16, 220), m.chrome);
  ringA.rotation.set(Math.PI / 2.35, 0.18, 0);
  const ringB = new Mesh(new TorusGeometry(2.6, 0.012, 12, 240), m.satin);
  ringB.rotation.set(Math.PI / 1.85, -0.55, 0.3);
  const ringC = new Mesh(new TorusGeometry(1.95, 0.008, 8, 200), m.satin);
  ringC.rotation.set(0.25, 0.9, 0);
  root.add(ringA, ringB, ringC);

  // Satellites travelling along rings
  const satA = new Mesh(new SphereGeometry(0.075, 24, 24), m.accent);
  const satAHalo = new Points(
    pointGeo([0, 0, 0]),
    new PointsMaterial({ size: 0.6, map: glowTexture(), color: PALETTE.accent, transparent: true, depthWrite: false, blending: AdditiveBlending }),
  );
  satA.add(satAHalo);
  const satB = new Mesh(new RoundedBoxGeometry(0.16, 0.16, 0.16, 3, 0.03), m.chrome);
  ringA.add(satA);
  ringB.add(satB);

  // Thin glass plate behind — the "layered glass" plane
  const plate = new Mesh(new RoundedBoxGeometry(2.6, 1.7, 0.03, 4, 0.08), m.glass);
  plate.position.set(-1.25, 0.95, -1.6);
  plate.rotation.set(-0.12, 0.38, 0.05);
  if (opts.plate !== false) root.add(plate);

  root.rotation.set(0.12, -0.35, 0);

  const update = (t: number) => {
    core.rotation.y = t * 0.12;
    core.rotation.x = Math.sin(t * 0.2) * 0.15;
    shellGroup.rotation.y = -t * 0.07;
    shellGroup.rotation.z = Math.sin(t * 0.13) * 0.08;
    ringC.rotation.z = t * 0.1;
    const a = t * 0.45;
    satA.position.set(Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0);
    const b = -t * 0.3 + 2;
    satB.position.set(Math.cos(b) * 2.6, Math.sin(b) * 2.6, 0);
    satB.rotation.set(t, t * 0.7, 0);
    plate.position.y = 0.95 + Math.sin(t * 0.6) * 0.05;
  };
  update(1.2);

  return { root, update };
};

/* ------------------------------------------------------------------ */
/* Service objects (rendered offline)                                  */
/* ------------------------------------------------------------------ */

export type ServiceObject = "modules" | "browser" | "phone" | "globe" | "flow" | "shield";

const bar = (w: number, h: number, mat: MeshBasicMaterial, x: number, y: number, z: number) => {
  const p = new Mesh(new PlaneGeometry(w, h), mat);
  p.position.set(x, y, z);
  return p;
};

export const buildServiceObject = (kind: ServiceObject, m: Mats = materials()): Object3D => {
  const g = new Group();

  if (kind === "modules") {
    // Connected geometric modules — custom software
    const pts: [number, number, number][] = [
      [-0.95, 0.55, 0],
      [0.85, 0.75, -0.3],
      [-0.55, -0.85, 0.2],
      [0.9, -0.6, 0.35],
    ];
    pts.forEach(([x, y, z], i) => {
      const cube = new Mesh(new RoundedBoxGeometry(0.78, 0.78, 0.78, 4, 0.12), i === 3 ? m.accent : m.chrome);
      cube.position.set(x, y, z);
      cube.rotation.set(0.5 + i * 0.3, 0.7 + i * 0.4, 0.1 * i);
      g.add(cube);
    });
    [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [0, 3],
    ].forEach(([a, b]) => g.add(rod(new Vector3(...pts[a]), new Vector3(...pts[b]), 0.035, m.satin)));
    g.rotation.set(0.15, -0.3, 0);
  }

  if (kind === "browser") {
    // Floating browser windows — web development
    const back = new Mesh(new RoundedBoxGeometry(2.4, 1.6, 0.06, 4, 0.08), m.glass);
    back.position.set(0.45, 0.4, -0.5);
    const frame = new Mesh(new RoundedBoxGeometry(2.6, 1.8, 0.12, 5, 0.1), m.chrome);
    const screen = new Mesh(new PlaneGeometry(2.36, 1.38), m.screen);
    screen.position.set(0, -0.12, 0.065);
    const dots = [0, 1, 2].map((i) => {
      const d = new Mesh(new SphereGeometry(0.045, 12, 12), i === 2 ? m.glow : m.ui);
      d.position.set(-1.1 + i * 0.14, 0.73, 0.08);
      return d;
    });
    const ui = [
      bar(0.9, 0.09, m.uiLight, -0.62, 0.3, 0.07),
      bar(1.5, 0.05, m.ui, -0.32, 0.1, 0.07),
      bar(1.2, 0.05, m.ui, -0.47, -0.02, 0.07),
      bar(0.62, 0.42, m.ui, -0.75, -0.42, 0.07),
      bar(0.62, 0.42, m.ui, 0.0, -0.42, 0.07),
      bar(0.36, 0.12, m.glow, 0.85, 0.3, 0.07),
    ];
    const code = new Mesh(new RoundedBoxGeometry(0.62, 0.42, 0.04, 3, 0.04), m.accent);
    code.position.set(0.75, -0.42, 0.09);
    g.add(back, frame, screen, ...dots, ...ui, code);
    g.rotation.set(-0.18, 0.45, 0.04);
  }

  if (kind === "phone") {
    // Smartphone — mobile apps
    const body = new Mesh(new RoundedBoxGeometry(1.15, 2.3, 0.12, 6, 0.16), m.chrome);
    const screen = new Mesh(new PlaneGeometry(1.0, 2.1), m.screen);
    screen.position.z = 0.065;
    const notch = bar(0.28, 0.05, m.ui, 0, 0.93, 0.07);
    const card = new Mesh(new RoundedBoxGeometry(0.82, 0.55, 0.03, 3, 0.05), m.accent);
    card.position.set(0, 0.45, 0.08);
    const tiles = [0, 1, 2, 3].map((i) => bar(0.36, 0.3, m.ui, i % 2 ? 0.21 : -0.21, -0.15 - Math.floor(i / 2) * 0.38, 0.07));
    const nav = bar(0.6, 0.04, m.uiLight, 0, -0.9, 0.07);
    g.add(body, screen, notch, card, ...tiles, nav);
    g.rotation.set(0.12, -0.5, 0.12);
  }

  if (kind === "globe") {
    // Globe with orbital network — domains & hosting
    const sphere = new Mesh(new SphereGeometry(1.05, 48, 48), m.graphite);
    const lines = new Group();
    for (let i = -2; i <= 2; i++) {
      const lat = (i / 3) * (Math.PI / 2);
      const r = Math.cos(lat) * 1.075;
      const ring = new Mesh(new TorusGeometry(r, 0.008, 6, 96), m.satin);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = Math.sin(lat) * 1.075;
      lines.add(ring);
    }
    for (let i = 0; i < 6; i++) {
      const mer = new Mesh(new TorusGeometry(1.075, 0.008, 6, 96), m.satin);
      mer.rotation.y = (i / 6) * Math.PI;
      lines.add(mer);
    }
    const orbit = new Mesh(new TorusGeometry(1.65, 0.022, 12, 160), m.chrome);
    orbit.rotation.set(Math.PI / 2.4, 0.3, 0);
    const sat = new Mesh(new SphereGeometry(0.09, 20, 20), m.accent);
    sat.position.set(1.65, 0, 0);
    orbit.add(sat);
    g.add(sphere, lines, orbit);
    g.rotation.set(0.2, 0.3, 0);
  }

  if (kind === "flow") {
    // Automation pipeline — nodes connected by a chrome tube
    const curve = new CatmullRomCurve3([
      new Vector3(-1.5, -0.6, 0),
      new Vector3(-0.6, 0.55, 0.3),
      new Vector3(0.3, -0.35, -0.2),
      new Vector3(1.4, 0.65, 0.1),
    ]);
    g.add(new Mesh(new TubeGeometry(curve, 120, 0.05, 12, false), m.satin));
    [0, 0.34, 0.66, 1].forEach((t, i) => {
      const p = curve.getPoint(t);
      const n = new Mesh(new RoundedBoxGeometry(0.46, 0.46, 0.46, 4, 0.1), i === 2 ? m.accent : m.chrome);
      n.position.copy(p);
      n.rotation.set(0.6, 0.6 + i * 0.3, 0);
      g.add(n);
    });
    [0.17, 0.5, 0.83].forEach((t) => {
      const pulse = new Mesh(new SphereGeometry(0.06, 16, 16), m.glow);
      pulse.position.copy(curve.getPoint(t));
      g.add(pulse);
    });
    g.rotation.set(0.25, -0.2, 0);
  }

  if (kind === "shield") {
    // Shield with secure core — enterprise / security-conscious systems
    const s = new Shape();
    s.moveTo(0, 1.25);
    s.bezierCurveTo(0.45, 1.05, 0.85, 1.0, 1.0, 1.0);
    s.bezierCurveTo(1.0, 0.1, 0.8, -0.75, 0, -1.25);
    s.bezierCurveTo(-0.8, -0.75, -1.0, 0.1, -1.0, 1.0);
    s.bezierCurveTo(-0.85, 1.0, -0.45, 1.05, 0, 1.25);
    const shield = new Mesh(
      new ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 6, curveSegments: 32 }),
      m.chrome,
    );
    shield.position.z = -0.11;
    const inner = new Mesh(new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 32 }), m.graphite);
    inner.scale.setScalar(0.78);
    inner.position.z = 0.2;
    // Lock: body + shackle
    const lock = new Mesh(new RoundedBoxGeometry(0.5, 0.4, 0.16, 4, 0.05), m.accent);
    lock.position.set(0, -0.1, 0.32);
    const shackle = new Mesh(new TorusGeometry(0.16, 0.045, 12, 32, Math.PI), m.chrome);
    shackle.position.set(0, 0.1, 0.32);
    const ring = new Mesh(new TorusGeometry(1.7, 0.012, 8, 160), m.satin);
    ring.rotation.set(Math.PI / 2.15, 0, 0.2);
    ring.position.y = -0.85;
    g.add(shield, inner, lock, shackle, ring);
    g.rotation.set(0.1, -0.45, 0);
  }

  return g;
};

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const rod = (a: Vector3, b: Vector3, r: number, mat: MeshStandardMaterial) => {
  const len = a.distanceTo(b);
  const mesh = new Mesh(new CylinderGeometry(r, r, len, 12), mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return mesh;
};

const pointGeo = (xyz: number[]) => {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(xyz, 3));
  return g;
};

/** Unique vertices of a (non-indexed) geometry — used to place data nodes. */
const dedupeVertices = (geo: BufferGeometry) => {
  const pos = geo.getAttribute("position");
  const seen = new Set<string>();
  const out: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const k = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(pos.getX(i), pos.getY(i), pos.getZ(i));
  }
  return pointGeo(out);
};

/** Fit the camera so an object fills the frame. */
export const frameObject = (camera: PerspectiveCamera, size = 3.6) => {
  const dist = size / 2 / Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(0, 0, dist);
  camera.lookAt(0, 0, 0);
};
