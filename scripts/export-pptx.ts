import puppeteer from "puppeteer-core";
import PptxGenJS from "pptxgenjs";
import path from "node:path";
import fs from "node:fs/promises";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const FILE = "file:///" + path.resolve("deck/presentation.html").replace(/\\/g, "/");
const SHOTS_DIR = path.resolve("deck/pptx-slides");
const OUT = path.resolve("deck/PM-Kusum-Presentation.pptx");
const TOTAL_SLIDES = 18;

// 16:9 widescreen — 13.333" x 7.5"
const SLIDE_W = 13.333;
const SLIDE_H = 7.5;
const PX_W = 1920;
const PX_H = 1080;

async function renderSlides() {
  await fs.mkdir(SHOTS_DIR, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const shots: string[] = [];
  for (let n = 1; n <= TOTAL_SLIDES; n++) {
    // Fresh page per slide so the page-load JS reads the new hash and renders the right slide.
    const page = await browser.newPage();
    await page.setViewport({ width: PX_W, height: PX_H, deviceScaleFactor: 1 });
    await page.goto(`${FILE}#${n}`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 900));
    // Belt-and-braces: explicitly activate the requested slide via the in-page API.
    await page.evaluate((idx) => {
      // @ts-ignore — show() is defined inline in the deck HTML
      if (typeof show === "function") show(idx - 1);
    }, n);
    await new Promise(r => setTimeout(r, 200));
    const out = path.join(SHOTS_DIR, `slide-${String(n).padStart(2, "0")}.png`);
    await page.screenshot({ path: out as `${string}.png`, fullPage: false });
    shots.push(out);
    console.log(`captured slide ${n}`);
    await page.close();
  }
  await browser.close();
  return shots;
}

async function buildPptx(shots: string[]) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pptx.title = "PM-Kusum Solar Pump Portal";
  pptx.company = "Indian Bank × UP Agriculture";

  for (const shot of shots) {
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };
    slide.addImage({
      path: shot,
      x: 0, y: 0,
      w: SLIDE_W, h: SLIDE_H,
    });
  }

  await pptx.writeFile({ fileName: OUT });
}

async function main() {
  const shots = await renderSlides();
  await buildPptx(shots);
  const stat = await fs.stat(OUT);
  console.log(`PPTX written: ${OUT} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
}

main().catch(e => { console.error(e); process.exit(1); });
