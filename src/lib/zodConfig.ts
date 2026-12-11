import { z } from "zod";

/**
 * Zod probes for eval when it builds its first schema; a strict script policy refuses that and
 * logs an error on every page. Call this before the first schema is built (it is a function,
 * not a bare import, because the build drops imports it thinks do nothing).
 */
export function configureZod() {
  z.config({ jitless: true });
}
