// SabPaisa Payment Gateway helper — server-side port of `sabpaisa-pg-dev`.
// Algorithm: AES-256-GCM (12-byte IV, 16-byte tag) + HMAC-SHA-384 prefix.
// Output: hex(hmac(48 B) || iv(12 B) || ciphertext+tag).
//
// authKey + authIV are supplied as base64 strings (raw key material).
import crypto from "node:crypto";

const IV_SIZE = 12;
const TAG_SIZE = 16;
const HMAC_LENGTH = 48;

export function encryptSabPaisa(authKeyBase64: string, hmacKeyBase64: string, plaintext: string): string {
  const aesKey = Buffer.from(authKeyBase64, "base64");
  const hmacKey = Buffer.from(hmacKeyBase64, "base64");

  const iv = crypto.randomBytes(IV_SIZE);
  const cipher = crypto.createCipheriv("aes-256-gcm", aesKey, iv, { authTagLength: TAG_SIZE });
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  const cipherWithTag = Buffer.concat([ciphertext, tag]);

  const encryptedMessage = Buffer.concat([iv, cipherWithTag]);
  const hmac = crypto.createHmac("sha384", hmacKey).update(encryptedMessage).digest();

  const finalBuffer = Buffer.concat([hmac, encryptedMessage]);
  return finalBuffer.toString("hex").toUpperCase();
}

export function decryptSabPaisa(authKeyBase64: string, hmacKeyBase64: string, hexCipher: string): string {
  const aesKey = Buffer.from(authKeyBase64, "base64");
  const hmacKey = Buffer.from(hmacKeyBase64, "base64");
  const fullMessage = Buffer.from(hexCipher, "hex");

  if (fullMessage.length < HMAC_LENGTH + IV_SIZE + TAG_SIZE) {
    throw new Error("Invalid ciphertext length");
  }

  const hmacReceived = fullMessage.subarray(0, HMAC_LENGTH);
  const encryptedData = fullMessage.subarray(HMAC_LENGTH);

  const expectedHmac = crypto.createHmac("sha384", hmacKey).update(encryptedData).digest();
  if (!crypto.timingSafeEqual(hmacReceived, expectedHmac)) {
    throw new Error("HMAC validation failed — data may be tampered");
  }

  const iv = encryptedData.subarray(0, IV_SIZE);
  const cipherWithTag = encryptedData.subarray(IV_SIZE);
  const ciphertext = cipherWithTag.subarray(0, cipherWithTag.length - TAG_SIZE);
  const tag = cipherWithTag.subarray(cipherWithTag.length - TAG_SIZE);

  const decipher = crypto.createDecipheriv("aes-256-gcm", aesKey, iv, { authTagLength: TAG_SIZE });
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plaintext.toString("utf8");
}

// Build the URL-encoded payload SabPaisa expects, then encrypt it.
export type SabPaisaInitFields = {
  clientCode: string;
  transUserName: string;
  transUserPassword: string;
  authKey: string;     // base64
  authIV: string;      // base64
  callbackUrl: string;
  channelId: string;   // e.g. "WEB"
  payerName: string;
  payerEmail: string;
  payerMobile: string;
  amount: string | number;
  clientTxnId: string;
  udf1?: string; udf2?: string; udf3?: string; udf4?: string; udf5?: string;
  udf6?: string; udf7?: string; udf8?: string; udf9?: string; udf10?: string;
  udf11?: string; udf12?: string; udf13?: string; udf14?: string; udf15?: string;
  udf16?: string; udf17?: string; udf18?: string; udf19?: string; udf20?: string;
  payerAddress?: string;
  payerVpa?: string;
  modeTransfer?: string;
  byPassFlag?: string;
};

export function buildEncData(f: SabPaisaInitFields): string {
  const params = new URLSearchParams({
    payerName: f.payerName,
    payerEmail: f.payerEmail,
    payerMobile: f.payerMobile,
    clientTxnId: f.clientTxnId,
    amount: String(f.amount),
    clientCode: f.clientCode,
    transUserName: f.transUserName,
    transUserPassword: f.transUserPassword,
    callbackUrl: f.callbackUrl,
    channelId: f.channelId,
    udf1: f.udf1 ?? "", udf2: f.udf2 ?? "", udf3: f.udf3 ?? "", udf4: f.udf4 ?? "", udf5: f.udf5 ?? "",
    udf6: f.udf6 ?? "", udf7: f.udf7 ?? "", udf8: f.udf8 ?? "", udf9: f.udf9 ?? "", udf10: f.udf10 ?? "",
    udf11: f.udf11 ?? "", udf12: f.udf12 ?? "", udf13: f.udf13 ?? "", udf14: f.udf14 ?? "", udf15: f.udf15 ?? "",
    udf16: f.udf16 ?? "", udf17: f.udf17 ?? "", udf18: f.udf18 ?? "", udf19: f.udf19 ?? "", udf20: f.udf20 ?? "",
    payerAddress: f.payerAddress ?? "",
    payerVpa: f.payerVpa ?? "",
    modeTransfer: f.modeTransfer ?? "",
    byPassFlag: f.byPassFlag ?? ""
  });
  return encryptSabPaisa(f.authKey, f.authIV, params.toString());
}

export function parseEncResponse(authKey: string, authIV: string, encResponse: string): Record<string, string> {
  const fixed = encResponse.replace(/ /g, "+");
  const decrypted = decryptSabPaisa(authKey, authIV, fixed);
  const out: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(decrypted).entries()) out[k] = v;
  return out;
}
