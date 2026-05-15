import puppeteer from "puppeteer-core";
import path from "node:path";
import fs from "node:fs/promises";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const FILE = "file:///" + path.resolve("deck/presentation.html").replace(/\\/g, "/");
const OUT = path.resolve("deck/PM-Kusum-Presentation.pdf");
const TOTAL_SLIDES = 18;

async function main() {
  const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 2 });

  // Make every slide visible at once so a single multi-page PDF render works.
  await page.goto(FILE, { waitUntil: "networkidle2" });
  await page.evaluate((total) => {
    const style = document.createElement("style");
    style.textContent = `
      html, body { background:#fff !important; }
      .deck { width:auto !important; height:auto !important; overflow:visible !important; }
      .slide { position:relative !important; inset:auto !important;
               display:flex !important; page-break-after:always; break-after:page;
               width:1600px !important; height:900px !important; }
      .slide:last-of-type { page-break-after:auto; }
      .nav { display:none !important; }
    `;
    document.head.appendChild(style);
    // Force show all slides
    document.querySelectorAll(".slide").forEach(s => s.classList.add("active"));
    return total;
  }, TOTAL_SLIDES);

  // Give fonts + images a moment to settle
  await new Promise(r => setTimeout(r, 1200));

  await page.pdf({
    path: OUT,
    width: "1600px",
    height: "900px",
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    preferCSSPageSize: false,
  });

  await browser.close();
  const stat = await fs.stat(OUT);
  console.log(`PDF written: ${OUT} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
}

main().catch(e => { console.error(e); process.exit(1); });
