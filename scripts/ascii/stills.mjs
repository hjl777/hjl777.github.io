// Writes src/ascii/stills.json: every drawing as text, for light and dark
// paper, shown before and without WebGL. Needs the dev server and
// playwright-core (not a dependency of the site):
//   npm run dev
//   node scripts/ascii/stills.mjs http://localhost:5173 <path to chrome.exe>
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const [, , origin, executablePath] = process.argv;
const browser = await chromium.launch({
  executablePath,
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
await page.goto(origin);
const stills = await page.evaluate(async () => {
  const { createEngine, FACE } = await import('/src/ascii/engine.ts');
  const { FORMS } = await import('/src/ascii/forms.ts');
  const { tinted } = await import('/src/ascii/stains.ts');
  await document.fonts.load(`500 20px ${FACE}`);
  const engine = createEngine();
  const out = {};
  for (const [name, f] of Object.entries(FORMS)) {
    await engine.load(name);
    const rows = 52;
    const cw = 6;
    const ch = 11;
    const h = f.h * 1.02;
    const cols = Math.ceil((((f.w * 1.02) / h) * rows * ch) / cw);
    const still = { c: cols, r: rows };
    for (const theme of ['light', 'dark']) {
      engine.frame({
        a: name, b: name, mix: 0, yaw: f.yaw, pitch: f.pitch, cols, rows, cw, ch, px: 10,
        half: [(h * cols * cw) / (rows * ch), h], cen: f.cen, set: 1, look: f,
        dye: 0,
        grounds: [{ tones: tinted('crimson', theme === 'dark'), x: 0, y: 0, r: Infinity }],
      });
      still[theme] = engine.text(cols);
    }
    out[name] = still;
  }
  return out;
});
await browser.close();
fs.writeFileSync('src/ascii/stills.json', JSON.stringify(stills));
