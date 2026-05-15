import { encryptSabPaisa, decryptSabPaisa, buildEncData, parseEncResponse } from "../lib/sabpaisa-pg";
import crypto from "node:crypto";

const aesKey = crypto.randomBytes(32).toString("base64");
const hmacKey = crypto.randomBytes(32).toString("base64");

const payload = "payerName=Rohit&amount=5000&clientTxnId=SPTEST123";
const enc = encryptSabPaisa(aesKey, hmacKey, payload);
console.log("encrypted hex length:", enc.length);

const dec = decryptSabPaisa(aesKey, hmacKey, enc);
console.log("round-trip:", dec === payload ? "PASS" : "FAIL");

try {
  decryptSabPaisa(aesKey, hmacKey, enc.slice(0, -2) + "FF");
  console.log("tamper test: FAIL (no error raised)");
} catch (e: any) {
  console.log("tamper test: PASS — rejected with:", e.message);
}

const out = buildEncData({
  clientCode: "DEMO", transUserName: "u", transUserPassword: "p",
  authKey: aesKey, authIV: hmacKey,
  callbackUrl: "http://localhost:3000/api/sabpaisa/callback",
  channelId: "WEB", payerName: "Test Farmer", payerEmail: "t@x.in",
  payerMobile: "9999999999", amount: 5000, clientTxnId: "SPXYZ123"
});
console.log("buildEncData hex length:", out.length);

const round = parseEncResponse(aesKey, hmacKey, out);
console.log("parsed:", JSON.stringify({
  clientTxnId: round.clientTxnId, amount: round.amount,
  payerName: round.payerName, clientCode: round.clientCode
}));
