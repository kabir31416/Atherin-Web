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
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Line,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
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
  TetrahedronGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Brand aura — matches the CSS tokens (flare / aura-*) */
export const PALETTE = {
  flare: new Color("#FF743D"),
  violet: new Color("#8F6BFF"),
  pink: new Color("#FF4F9A"),
  blue: new Color("#3D8BFF"),
  night: new Color("#09090D"),
};

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

export const materials = () => ({
  chrome: new MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: 0.12 }),
  satin: new MeshStandardMaterial({ color: "#c9c9d6", metalness: 1, roughness: 0.3 }),
  graphite: new MeshStandardMaterial({ color: "#16161d", metalness: 0.7, roughness: 0.32 }),
  screen: new MeshStandardMaterial({ color: "#0b0b10", metalness: 0.3, roughness: 0.2 }),
  glass: new MeshPhysicalMaterial({
    color: "#ffffff",
    metalness: 0.1,
    roughness: 0.04,
    transparent: true,
    opacity: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    iridescence: 1,
    iridescenceIOR: 1.35,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 620,
    depthWrite: false,
    side: DoubleSide,
  }),
  accent: new MeshStandardMaterial({
    color: "#ff6a2e",
    metalness: 0.4,
    roughness: 0.28,
    emissive: PALETTE.flare,
    emissiveIntensity: 0.28,
  }),
  violet: new MeshStandardMaterial({
    color: "#7d5cff",
    metalness: 0.45,
    roughness: 0.25,
    emissive: PALETTE.violet,
    emissiveIntensity: 0.25,
  }),
  glow: new MeshBasicMaterial({ color: PALETTE.flare, toneMapped: false }),
  glowViolet: new MeshBasicMaterial({ color: PALETTE.violet, toneMapped: false }),
  ui: new MeshBasicMaterial({ color: "#262632" }),
  uiLight: new MeshBasicMaterial({ color: "#5d5d6e" }),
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

/**
 * "Aura studio" — a dark room lit by coloured softboxes. Rendered once into a
 * PMREM so chrome surfaces pick up orange / violet / pink reflections without
 * any per-frame cost.
 */
const auraStudio = () => {
  const room = new Scene();
  room.add(new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: "#0d0d14", side: BackSide })));
  const box = (w: number, h: number, color: string, intensity: number, pos: [number, number, number]) => {
    const mat = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: DoubleSide });
    const m = new Mesh(new PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  box(34, 24, "#4a4a5c", 0.75, [0, 2, 11]); // broad dim panel behind camera — chrome body tone
  box(7, 10, "#FF743D", 3.2, [-7, 1, 3]); // warm key, left
  box(8, 10, "#8F6BFF", 3.4, [7, 0, -2]); // violet, right
  box(7, 1.2, "#FF4F9A", 2.6, [2.5, 7, 1]); // pink strip, top
  box(4, 2.2, "#ffffff", 5.5, [-1, 6.5, 6]); // white softbox for crisp highlights
  box(3, 0.7, "#3D8BFF", 2.4, [-3, -6, 2]); // electric blue kicker, below
  box(10, 2, "#1a1a24", 1, [0, -7, -4]); // floor bounce
  return room;
};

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
  renderer.toneMappingExposure = 1.1;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const studio = auraStudio();
  const env = pmrem.fromScene(studio, 0.02).texture;
  scene.environment = env;
  pmrem.dispose();
  studio.traverse((o) => {
    const m = o as Mesh;
    m.geometry?.dispose();
    (m.material as MeshBasicMaterial | undefined)?.dispose?.();
  });

  // Soft white key + coloured rims (orange behind-right, violet behind-left)
  const key = new DirectionalLight("#ffffff", 1.1);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new PointLight(PALETTE.flare, 80, 14, 1.5);
  rim.position.set(3.2, -1.4, -2.6);
  scene.add(rim);
  const rim2 = new PointLight(PALETTE.violet, 70, 14, 1.5);
  rim2.position.set(-3.4, 1.8, -2.4);
  scene.add(rim2);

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

/** A closed circle as a line with an orange → pink → violet → orange gradient. */
const gradientRing = (radius: number, segments = 256) => {
  const pos: number[] = [];
  const col: number[] = [];
  const stops = [PALETTE.flare, PALETTE.pink, PALETTE.violet, PALETTE.blue, PALETTE.flare];
  const c = new Color();
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pos.push(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    const f = (i / segments) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(f));
    c.copy(stops[k]).lerp(stops[k + 1], f - k);
    col.push(c.r, c.g, c.b);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return new Line(g, new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, toneMapped: false }));
};

/** Deterministic pseudo-random (so the poster and live scene match). */
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/* ------------------------------------------------------------------ */
/* Hero centerpiece                                                    */
/* ------------------------------------------------------------------ */

export interface HeroRig {
  root: Group;
  update: (t: number) => void;
}

/**
 * Chrome sphere inside a geodesic network shell, wrapped by orbital rings,
 * with iridescent glass shards and a particle field.
 * `minimal` drops shards & particles (used for the CTA still).
 */
export const buildHero = (m: Mats = materials(), opts: { minimal?: boolean } = {}): HeroRig => {
  const root = new Group();
  const rand = rng(7);

  // Mirror-chrome core — reflects the aura studio
  const core = new Mesh(new SphereGeometry(1.12, 96, 96), m.chrome);
  root.add(core);

  // Geodesic network shell (edges) + data nodes on its vertices
  const shellGeo = new IcosahedronGeometry(1.72, 1);
  const shell = new LineSegments(
    new EdgesGeometry(shellGeo),
    new LineBasicMaterial({ color: "#9a9ab4", transparent: true, opacity: 0.32 }),
  );
  const nodes = new Points(
    dedupeVertices(shellGeo),
    new PointsMaterial({ size: 0.1, map: glowTexture(), color: "#ffffff", transparent: true, depthWrite: false, sizeAttenuation: true }),
  );
  const shellGroup = new Group();
  shellGroup.add(shell, nodes);
  root.add(shellGroup);

  // Highlighted nodes (orange / violet / pink)
  const hotPositions = dedupeVertices(shellGeo).getAttribute("position");
  [
    [2, m.glow],
    [7, m.glowViolet],
    [11, m.glow],
    [5, m.glowViolet],
  ].forEach(([i, mat]) => {
    const s = new Mesh(new SphereGeometry(0.045, 16, 16), mat as MeshBasicMaterial);
    s.position.fromBufferAttribute(hotPositions, i as number);
    shellGroup.add(s);
  });

  // Orbital rings: chrome, aura-gradient line, satin hairline
  const ringA = new Mesh(new TorusGeometry(2.25, 0.03, 16, 220), m.chrome);
  ringA.rotation.set(Math.PI / 2.35, 0.18, 0);
  const ringB = gradientRing(2.6);
  ringB.rotation.set(Math.PI / 1.85, -0.55, 0.3);
  const ringC = new Mesh(new TorusGeometry(1.95, 0.008, 8, 200), m.satin);
  ringC.rotation.set(0.25, 0.9, 0);
  root.add(ringA, ringB, ringC);

  // Satellites travelling along rings
  const satA = new Mesh(new SphereGeometry(0.075, 24, 24), m.accent);
  satA.add(
    new Points(
      pointGeo([0, 0, 0]),
      new PointsMaterial({ size: 0.7, map: glowTexture(), color: PALETTE.flare, transparent: true, depthWrite: false, blending: AdditiveBlending }),
    ),
  );
  const satB = new Mesh(new SphereGeometry(0.06, 20, 20), m.violet);
  satB.add(
    new Points(
      pointGeo([0, 0, 0]),
      new PointsMaterial({ size: 0.6, map: glowTexture(), color: PALETTE.violet, transparent: true, depthWrite: false, blending: AdditiveBlending }),
    ),
  );
  ringA.add(satA);
  ringB.add(satB);

  // Iridescent glass shards
  const shards: Mesh[] = [];
  const particles = new Group();
  if (!opts.minimal) {
    (
      [
        [new OctahedronGeometry(0.34, 0), [-2.35, 1.25, 0.5]],
        [new TetrahedronGeometry(0.3, 0), [2.25, -1.35, 0.7]],
        [new OctahedronGeometry(0.2, 0), [1.75, 1.75, -0.6]],
        [new TetrahedronGeometry(0.18, 0), [-1.9, -1.7, -0.3]],
      ] as const
    ).forEach(([geo, p], i) => {
      const s = new Mesh(geo, i === 2 ? m.chrome : m.glass);
      s.position.set(p[0], p[1], p[2]);
      s.userData.base = p[1];
      shards.push(s);
      root.add(s);
    });

    // Particle field
    const pos: number[] = [];
    const col: number[] = [];
    const pal = [PALETTE.flare, PALETTE.violet, PALETTE.pink, new Color("#ffffff"), new Color("#ffffff")];
    for (let i = 0; i < 280; i++) {
      const r = 2.4 + rand() * 1.6;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      pos.push(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.7, r * Math.cos(ph));
      const c = pal[Math.floor(rand() * pal.length)];
      col.push(c.r, c.g, c.b);
    }
    const pg = new BufferGeometry();
    pg.setAttribute("position", new Float32BufferAttribute(pos, 3));
    pg.setAttribute("color", new Float32BufferAttribute(col, 3));
    particles.add(
      new Points(
        pg,
        new PointsMaterial({
          size: 0.05,
          map: glowTexture(),
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      ),
    );
    root.add(particles);
  }

  root.rotation.set(0.12, -0.35, 0);

  const update = (t: number) => {
    core.rotation.y = t * 0.12;
    shellGroup.rotation.y = -t * 0.07;
    shellGroup.rotation.z = Math.sin(t * 0.13) * 0.08;
    ringC.rotation.z = t * 0.1;
    ringB.rotation.z = -t * 0.05;
    const a = t * 0.45;
    satA.position.set(Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0);
    const b = -t * 0.3 + 2;
    satB.position.set(Math.cos(b) * 2.6, Math.sin(b) * 2.6, 0);
    shards.forEach((s, i) => {
      s.rotation.set(t * (0.3 + i * 0.07), t * (0.4 - i * 0.05), 0);
      s.position.y = (s.userData.base as number) + Math.sin(t * 0.7 + i * 1.7) * 0.08;
    });
    particles.rotation.y = t * 0.025;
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
      const cube = new Mesh(new RoundedBoxGeometry(0.78, 0.78, 0.78, 4, 0.12), i === 3 ? m.accent : i === 1 ? m.violet : m.chrome);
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
    const sat = new Mesh(new SphereGeometry(0.09, 20, 20), m.violet);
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
      const n = new Mesh(new RoundedBoxGeometry(0.46, 0.46, 0.46, 4, 0.1), i === 2 ? m.accent : i === 0 ? m.violet : m.chrome);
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
