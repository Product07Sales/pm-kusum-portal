import puppeteer from "puppeteer-core";
import path from "node:path";
import fs from "node:fs/promises";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const OUT = path.resolve("deck/screenshots");

// Viewport-only captures (no fullPage) so every shot has the same 1366×850 aspect
// and fits cleanly inside the deck's image frames. Use 414×740 for the mobile PWA.
const shots: { name: string; url: string; cookies?: { name: string; value: string }[]; vw?: number; vh?: number; fullPage?: boolean }[] = [
  { name: "01-home",              url: "http://localhost:3000/",                                                 vw: 1366, vh: 850 },
  { name: "02-farmer-landing",    url: "http://localhost:3000/farmer",                                           vw: 1366, vh: 850 },
  { name: "03-farmer-otp",        url: "http://localhost:3000/farmer/apply/otp",                                 vw: 1366, vh: 850 },
  { name: "04-officer-login",     url: "http://localhost:3000/officer/login",                                    vw: 1366, vh: 850 },
  { name: "05-officer-dashboard", url: "http://localhost:3000/officer",       cookies: [{ name: "kusum_officer", value: "officer.demo@up.gov.in" }], vw: 1366, vh: 850 },
  { name: "06-officer-farmers",   url: "http://localhost:3000/officer/farmers", cookies:[{ name: "kusum_officer", value: "officer.demo@up.gov.in" }], vw: 1366, vh: 850 },
  { name: "07-officer-refunds",   url: "http://localhost:3000/officer/refunds", cookies:[{ name: "kusum_officer", value: "officer.demo@up.gov.in" }], vw: 1366, vh: 850 },
  { name: "08-officer-districts", url: "http://localhost:3000/officer/districts",cookies:[{ name: "kusum_officer", value: "officer.demo@up.gov.in" }], vw: 1366, vh: 850 },
  { name: "09-farmer-status",     url: "http://localhost:3000/farmer/status", cookies: [{ name: "kusum_farmer",  value: "9999900002" }],            vw: 1366, vh: 850 },
  { name: "10-mobile-pwa",        url: "http://localhost:3000/m",             cookies: [{ name: "kusum_officer", value: "officer.demo@up.gov.in" }], vw: 414,  vh: 740 }
];

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"]
  });

  for (const s of shots) {
    const page = await browser.newPage();
    await page.setViewport({ width: s.vw ?? 1366, height: s.vh ?? 850, deviceScaleFactor: 1.5 });
    if (s.cookies) {
      for (const c of s.cookies) {
        await browser.setCookie({ name: c.name, value: c.value, url: "http://localhost:3000", path: "/" });
      }
    }
    console.log(`[${s.name}] → ${s.url}`);
    await page.goto(s.url, { waitUntil: "networkidle2", timeout: 30000 }).catch((e) => console.warn("nav warn:", e.message));
    // Give time for fonts + images to settle
    await new Promise((r) => setTimeout(r, 1200));
    const out = path.join(OUT, `${s.name}.png`);
    await page.screenshot({ path: out as `${string}.png`, fullPage: s.fullPage ?? false });
    console.log(`  → ${out}`);
    await page.close();
  }

  await browser.close();
  console.log("All screenshots captured to", OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
