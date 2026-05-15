// Build a SabPaisa-style encResponse for a given clientTxnId + outcome.
// Usage: npx tsx scripts/sp-make-encresponse.ts <clientTxnId> <SUCCESS|FAILED|PENDING> [amount] [mode]
import { encryptSabPaisa } from "../lib/sabpaisa-pg";

const [,, clientTxnId, statusArg, amountArg, modeArg] = process.argv;
if (!clientTxnId || !statusArg) {
  console.error("Usage: tsx scripts/sp-make-encresponse.ts <clientTxnId> <SUCCESS|FAILED|PENDING> [amount] [mode]");
  process.exit(1);
}

const aesKey = process.env.SABPAISA_AUTH_KEY!;
const hmacKey = process.env.SABPAISA_AUTH_IV!;
if (!aesKey || !hmacKey) {
  console.error("SABPAISA_AUTH_KEY and SABPAISA_AUTH_IV must be set in env");
  process.exit(1);
}

const payload = new URLSearchParams({
  clientTxnId,
  status: statusArg.toUpperCase(),
  paymentMode: modeArg || "UPI",
  amount: amountArg || "5000",
  paidAmount: amountArg || "5000",
  sabpaisaTxnId: "SPGW" + Date.now().toString(36).toUpperCase(),
  bankRefNumber: "IB" + Math.floor(10000000 + Math.random() * 90000000),
  transDate: new Date().toISOString(),
  payerName: "Test Farmer",
  clientCode: process.env.SABPAISA_CLIENT_CODE || "DEMOCLIENT"
}).toString();

const enc = encryptSabPaisa(aesKey, hmacKey, payload);
console.log(enc);
