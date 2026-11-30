import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dir = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(__dir, "index.html");
const FRAMES = resolve(__dir, ".frames-tmp");
const STILLS = resolve(__dir, ".stills-tmp");
const OUT = resolve(__dir, "..");
const CHROME = process.env.CHROME || "/usr/bin/google-chrome-stable";
const FPS = 30;

const args = process.argv.slice(2);
const mode = args.includes("--poster")
  ? "poster"
  : args.includes("--stills")
    ? "stills"
    : args.includes("--frame")
      ? "frame"
      : "video";

const stillTimes = [
  0, 2.5, 5.5, 8.8, 10.3, 16.0, 19.0, 20.8, 22.5, 24.5, 26.5,
  31.0, 34.6, 36.5, 39.5, 43.5, 48.5, 51.2, 53.5, 57.3, 60.0,
  62.0, 64.0, 70.0, 75.5, 80.5, 85.0, 89.5, 93.2, 96.0, 100.5, 106.5, 112.0,
];

function urlFor() {
  return "file://" + SRC;
}

async function launch() {
  return puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--font-render-hinting=none",
      "--disable-lcd-text",
      "--force-color-profile=srgb",
      "--allow-file-access-from-files",
    ],
  });
}

async function prepPage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(urlFor(), { waitUntil: "networkidle0", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => typeof window.setTime === "function");
  return page;
}

async function shot(page, path, type = "jpeg", quality = 92) {
  const opts = { path, type, captureBeyondViewport: false };
  if (type === "jpeg") opts.quality = quality;
  await page.screenshot(opts);
}

async function renderStills() {
  mkdirSync(STILLS, { recursive: true });
  const browser = await launch();
  const page = await prepPage(browser);
  for (const t of stillTimes) {
    await page.evaluate((t) => window.setTime(t), t);
    const name = `t-${String(t).replace(".", "p").padStart(6, "0")}.jpg`;
    await shot(page, resolve(STILLS, name));
    console.log("still", t);
  }
  await browser.close();
}

async function renderPoster() {
  mkdirSync(OUT, { recursive: true });
  const browser = await launch();
  const page = await prepPage(browser);
  await page.evaluate(() => window.setPoster());
  await shot(page, resolve(OUT, "installasjon-poster.png"), "png");
  console.log("poster written");
  await browser.close();
}

async function renderOne() {
  const t = parseFloat(args[args.indexOf("--frame") + 1]);
  mkdirSync(STILLS, { recursive: true });
  const browser = await launch();
  const page = await prepPage(browser);
  await page.evaluate((t) => window.setTime(t), t);
  await shot(page, resolve(STILLS, `frame-${t}.jpg`));
  await browser.close();
}

async function renderVideo() {
  mkdirSync(FRAMES, { recursive: true });
  const browserProbe = await launch();
  const probe = await prepPage(browserProbe);
  const duration = await probe.evaluate(() => window.DURATION);
  await browserProbe.close();
  const total = Math.round(duration * FPS);
  const workers = Math.max(1, parseInt(process.env.WORKERS || "4", 10));
  console.log(`rendering ${total} frames (${duration}s @ ${FPS}fps) with ${workers} workers`);

  const ranges = [];
  const chunk = Math.ceil(total / workers);
  for (let i = 0; i < workers; i++) {
    const start = i * chunk;
    const end = Math.min(total, start + chunk);
    if (start < end) ranges.push({ start, end, id: i });
  }

  await Promise.all(ranges.map((r) => worker(r.start, r.end, r.id, total)));
  console.log("frames done");
}

async function worker(start, end, id, total) {
  const browser = await launch();
  const page = await prepPage(browser);
  const t0 = Date.now();
  for (let i = start; i < end; i++) {
    const t = i / FPS;
    await page.evaluate((t) => window.setTime(t), t);
    const file = resolve(FRAMES, `frame-${String(i).padStart(5, "0")}.jpg`);
    await shot(page, file);
    if ((i - start) % 60 === 0) {
      const done = i - start + 1;
      const rate = done / ((Date.now() - t0) / 1000);
      const left = (end - i) / Math.max(rate, 0.01);
      console.log(`w${id} ${i}/${end - 1} (${rate.toFixed(1)} fps, ~${left.toFixed(0)}s left)`);
    }
  }
  await browser.close();
  console.log(`w${id} done`);
}

if (mode === "stills") await renderStills();
else if (mode === "poster") await renderPoster();
else if (mode === "frame") await renderOne();
else await renderVideo();
