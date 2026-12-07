let sequence = 0;
/** Local-only identities also work on a phone using an unsecured LAN dev URL. */
export function createItemId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `item-${Date.now().toString(36)}-${++sequence}-${Math.random().toString(36).slice(2)}`
  );
}
