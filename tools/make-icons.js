// Draws icon-180.png and icon-512.png (a knight from pieces.css on a dark square) with a
// headless Edge or Chrome through Playwright:
//   npm install --no-save playwright-core && node tools/make-icons.js
// The knight sits inside the central 60% so the 512 icon also works as a maskable icon.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "pieces.css"), "utf8");

const html = (size) => `<!doctype html><html><head><style>
${css}
html, body { margin: 0; width: ${size}px; height: ${size}px; }
body { background: radial-gradient(circle at 50% 42%, #3c4b2b 0%, #262b1f 55%, #1e1c19 100%); position: relative; overflow: hidden; }
.piece { position: absolute; width: ${size * 0.62}px; height: ${size * 0.62}px; left: ${size * 0.19}px; top: ${size * 0.17}px;
  background-size: 100% 100%; filter: drop-shadow(0 ${size * 0.02}px ${size * 0.025}px rgba(0,0,0,.55)); }
.ring { position: absolute; left: 50%; bottom: ${size * 0.16}px; transform: translateX(-50%); width: ${size * 0.4}px; height: ${size * 0.035}px;
  border-radius: ${size}px; background: #7fb04a; opacity: .95; }
</style></head><body><div class="piece wn"></div><div class="ring"></div></body></html>`;

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
for (const size of [180, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(html(size));
  await page.screenshot({ path: join(root, `icon-${size}.png`) });
  await page.close();
  console.log(`icon-${size}.png`);
}
await browser.close();
