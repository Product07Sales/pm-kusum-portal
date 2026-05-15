// In-memory SSE broker for the prototype.
type Listener = (event: string) => void;

const listeners = new Set<Listener>();

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function broadcast(event: { type: string; payload: any }) {
  const msg = `data: ${JSON.stringify(event)}\n\n`;
  for (const l of listeners) {
    try { l(msg); } catch { /* ignore */ }
  }
}
