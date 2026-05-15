// Console-only SMS mock + in-memory log for dev sidebar.
type SmsLog = { to: string; body: string; at: string };

const log: SmsLog[] = [];

export function sendSms(to: string, body: string) {
  const entry = { to, body, at: new Date().toISOString() };
  log.unshift(entry);
  if (log.length > 100) log.pop();
  console.log(`[SMS] → ${to}: ${body}`);
  return entry;
}

export function recentSms(limit = 25) {
  return log.slice(0, limit);
}
