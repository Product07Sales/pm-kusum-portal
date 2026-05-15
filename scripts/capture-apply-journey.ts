// Capture every screen of the farmer's Phase-1 registration journey:
// instructions → OTP → details → declaration (pump list) → mock-checkout → success
import puppeteer from "puppeteer-core";
import path from "node:path";
import fs from "node:fs/promises";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const OUT = path.resolve("deck/screenshots");
const BASE = "http://localhost:3000";

async function main() {
  await fs.mkdir(OUT, { recursive: true });

  // 1. Prime a fresh booking + transaction for the mock-checkout + result screenshots
  const initRes = await fetch(`${BASE}/api/payments/initiate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ farmerId: "1111000011", pumpSkuCode: "SP_3HP_DC_SUB", paymentCode: "AGDRE3" })
  });
  const init = await initRes.json();
  console.log("Created txn:", init.txnId, "booking:", init.bookingId);

  // 2. Complete the txn so the result page shows SUCCESS
  const webhookBody = {
    txnId: init.txnId,
    clientTxnId: `${init.bookingId}|AGDRE3`,
    paymentCode: "AGDRE3",
    farmerId: "1111000011",
    amount: 5000,
    paymentMode: "UPI",
    status: "SUCCESS",
    bankRef: "IB99887766",
    completedAt: new Date().toISOString()
  };
  const signed = await (await fetch(`${BASE}/api/mock-checkout/sign`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(webhookBody)
  })).json();

  // For the mock-checkout shot we DON'T want SUCCESS yet — capture it first
  const browser = await puppeteer.launch({
    executablePath: EDGE, headless: true, args: ["--no-sandbox", "--disable-gpu"]
  });

  const shots: { name: string; url: string; cookies?: { name: string; value: string }[]; vw: number; vh: number; preload?: Record<string, string> }[] = [
    { name: "11-apply-instructions",    url: `${BASE}/farmer/apply`,                                                                                             vw: 1366, vh: 850 },
    { name: "12-apply-details",         url: `${BASE}/farmer/apply/details`,  cookies: [{ name: "kusum_farmer", value: "9999900000" }],                          vw: 1366, vh: 850 },
    { name: "13-apply-declaration",     url: `${BASE}/farmer/apply/declaration`, cookies: [{ name: "kusum_farmer", value: "9999900000" }],                       vw: 1366, vh: 1280, preload: { kusum_farmerId: "1111000011", kusum_farmerName: "रमेश यादव" } },
    { name: "14-apply-mock-checkout",   url: `${BASE}/mock-checkout?txnId=${init.txnId}`,                                                                        vw: 1366, vh: 900 },
    { name: "15-apply-result-success",  url: `${BASE}/farmer/booking/${init.bookingId}/result?status=SUCCESS&txnId=${init.txnId}`,                              vw: 1366, vh: 850 }
  ];

  // Fire webhook now so the result page renders with SUCCESS
  await fetch(`${BASE}/api/sabpaisa/webhook`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(signed)
  });
  console.log("Webhook posted, booking → TOKEN_PAID");

  for (const s of shots) {
    const page = await browser.newPage();
    await page.setViewport({ width: s.vw, height: s.vh, deviceScaleFactor: 1.5 });
    if (s.cookies) {
      for (const c of s.cookies) {
        await browser.setCookie({ name: c.name, value: c.value, url: BASE, path: "/" });
      }
    }
    if (s.preload) {
      // Seed sessionStorage before any client JS runs (needed by DeclarationForm)
      const preload = s.preload;
      await page.evaluateOnNewDocument((data) => {
        for (const k of Object.keys(data)) sessionStorage.setItem(k, (data as any)[k]);
      }, preload);
    }
    console.log(`[${s.name}] → ${s.url}`);
    await page.goto(s.url, { waitUntil: "networkidle2", timeout: 30000 });
    await new Promise((r) => setTimeout(r, 1200));
    const out = path.join(OUT, `${s.name}.png`);
    await page.screenshot({ path: out as `${string}.png`, fullPage: false });
    console.log("  →", out);
    await page.close();
  }

  await browser.close();
  console.log("Apply-journey screenshots saved to", OUT);
}
main().catch((e) => { console.error(e); process.exit(1); });
