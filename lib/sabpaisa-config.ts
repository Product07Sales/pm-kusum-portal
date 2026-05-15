// SabPaisa PG configuration — reads env. If any required field is missing,
// the app falls back to /mock-checkout transparently.

export type SabPaisaEnv = "stag" | "uat" | "prod";

const URLS: Record<SabPaisaEnv, string> = {
  stag: "https://stage-securepay.sabpaisa.in/SabPaisa/sabPaisaInit?v=1",
  uat:  "https://secure.sabpaisa.in/SabPaisa/sabPaisaInit?v=1",
  prod: "https://securepay.sabpaisa.in/SabPaisa/sabPaisaInit?v=1"
};

export function getSabPaisaConfig() {
  const enabled = (process.env.SABPAISA_PG_ENABLED || "").toLowerCase() === "true";
  const env = ((process.env.SABPAISA_ENV || "stag").toLowerCase() as SabPaisaEnv);
  const cfg = {
    enabled,
    env,
    initUrl: URLS[env] || URLS.stag,
    clientCode: process.env.SABPAISA_CLIENT_CODE || "",
    transUserName: process.env.SABPAISA_TRANS_USER_NAME || "",
    transUserPassword: process.env.SABPAISA_TRANS_USER_PASSWORD || "",
    authKey: process.env.SABPAISA_AUTH_KEY || "",
    authIV: process.env.SABPAISA_AUTH_IV || "",
    channelId: process.env.SABPAISA_CHANNEL_ID || "WEB",
    callbackUrl: process.env.SABPAISA_CALLBACK_URL || "http://localhost:3000/api/sabpaisa/callback"
  };
  const ready =
    cfg.enabled &&
    !!cfg.clientCode && !!cfg.transUserName && !!cfg.transUserPassword &&
    !!cfg.authKey && !!cfg.authIV;
  return { ...cfg, ready };
}
