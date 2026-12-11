/**
 * A sliding-window rate limiter held in memory. On a serverless host each warm instance keeps its
 * own counts, so this slows a bot down rather than stopping it outright; a firewall rule or a
 * human check is the shared layer. It costs nothing and needs no storage.
 */
export type LimitResult = { ok: true } | { ok: false; retryAfterMs: number };

export function createLimiter(opts: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>();
  const maxKeys = opts.maxKeys ?? 5000;

  return {
    /** Count one attempt for `key`; say whether it is allowed. */
    check(key: string, now = Date.now()): LimitResult {
      const since = now - opts.windowMs;
      const recent = (hits.get(key) ?? []).filter((t) => t > since);
      if (recent.length >= opts.limit) {
        hits.set(key, recent);
        return { ok: false, retryAfterMs: recent[0] + opts.windowMs - now };
      }
      recent.push(now);
      hits.delete(key); // re-insert so the oldest key is always first
      hits.set(key, recent);
      if (hits.size > maxKeys) {
        const oldest = hits.keys().next().value;
        if (oldest !== undefined) hits.delete(oldest);
      }
      return { ok: true };
    },
    size: () => hits.size,
  };
}

/** "about 40 minutes" / "about an hour": how long to tell a person to wait. */
export function waitPhrase(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  if (minutes >= 55) return "about an hour";
  return `about ${minutes} minute${minutes === 1 ? "" : "s"}`;
}
