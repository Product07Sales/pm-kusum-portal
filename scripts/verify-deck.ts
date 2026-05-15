import puppeteer from "puppeteer-core";
import path from "node:path";
import fs from "node:fs/promises";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const OUT = path.resolve("deck/verify");
const FILE = "file:///" + path.resolve("deck/presentation.html").replace(/\\/g, "/");

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: EDGE, headless: true,
    args: ["--no-sandbox", "--disable-gpu"]
  });

  for (let n = 1; n <= 17; n++) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 850, deviceScaleFactor: 1 });
    await page.goto(`${FILE}#${n}`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 800));
    const overflow = await page.evaluate(() => {
      const slide = document.querySelector(".slide.active") as HTMLElement;
      if (!slide) return { error: "no active slide" };
      const sr = slide.getBoundingClientRect();
      const viewport = { w: window.innerWidth, h: window.innerHeight };
      // Find any descendant that extends beyond the slide's content box
      let worst: any = null;
      for (const el of Array.from(slide.querySelectorAll<HTMLElement>("*"))) {
        const r = el.getBoundingClientRect();
        const overflowBottom = r.bottom - (sr.bottom - 56); // 56 = bottom padding allowance
        if (overflowBottom > 8 && (!worst || overflowBottom > worst.over)) {
          worst = { tag: el.tagName, cls: el.className?.toString().slice(0, 40), text: el.textContent?.trim().slice(0, 50), over: Math.round(overflowBottom) };
        }
      }
      return { viewport, slide: { w: Math.round(sr.width), h: Math.round(sr.height) }, worst };
    });
    const out = path.join(OUT, `slide-${String(n).padStart(2,"0")}.png`);
    await page.screenshot({ path: out as `${string}.png`, fullPage: false });
    console.log(`slide ${n}:`, JSON.stringify(overflow));
    await page.close();
  }

  await browser.close();
  console.log("verify shots saved to", OUT);
}
main().catch(e => { console.error(e); process.exit(1); });
