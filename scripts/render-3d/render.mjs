/**
 * Re-generate the pre-rendered 3D stills in public/3d/.
 *   node scripts/render-3d/render.mjs
 * Requires Playwright + Chromium (dev machine only). Writes PNGs to
 * scripts/render-3d/out/; encode to WebP (quality ~82) into public/3d/.
 */
import { createServer } from "vite";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Playwright is usually installed globally; createRequire honours NODE_PATH.
const { chromium } = createRequire(import.meta.url)("playwright");

const root = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] ?? path.resolve(root, "out");
mkdirSync(out, { recursive: true });

const jobs = [
  ["hero", 1200],
  ["core", 1200],
  ["modules", 720],
  ["browser", 720],
  ["phone", 720],
  ["globe", 720],
  ["flow", 720],
  ["shield", 720],
];

const server = await createServer({ root, configFile: false, logLevel: "error", server: { port: 5199, host: "127.0.0.1" } });
await server.listen();
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.error(m.text()));
for (const [kind, size] of jobs) {
  await page.setViewportSize({ width: size, height: size });
  await page.goto(`http://127.0.0.1:5199/?kind=${kind}&size=${size}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
  await page.locator("canvas").screenshot({ path: path.join(out, `${kind}.png`), omitBackground: true });
  console.log("rendered", kind);
}
await browser.close();
await server.close();
