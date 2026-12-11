import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createLimiter, waitPhrase } from "./rateLimit.ts";

const HOUR = 60 * 60 * 1000;

describe("createLimiter", () => {
  it("allows the limit, then refuses", () => {
    const l = createLimiter({ limit: 5, windowMs: HOUR });
    for (let i = 0; i < 5; i++) assert.equal(l.check("a", i * 1000).ok, true);
    const sixth = l.check("a", 6000);
    assert.equal(sixth.ok, false);
  });

  it("reports when the oldest attempt ages out", () => {
    const l = createLimiter({ limit: 2, windowMs: HOUR });
    l.check("a", 0);
    l.check("a", 1000);
    const r = l.check("a", 2000);
    assert.deepEqual(r, { ok: false, retryAfterMs: HOUR - 2000 });
  });

  it("lets attempts through again once the window has passed", () => {
    const l = createLimiter({ limit: 2, windowMs: HOUR });
    l.check("a", 0);
    l.check("a", 1);
    assert.equal(l.check("a", 2).ok, false);
    assert.equal(l.check("a", HOUR + 5).ok, true);
  });

  it("counts each key on its own", () => {
    const l = createLimiter({ limit: 1, windowMs: HOUR });
    assert.equal(l.check("a", 0).ok, true);
    assert.equal(l.check("b", 0).ok, true);
    assert.equal(l.check("a", 1).ok, false);
  });

  it("does not count a refused attempt against the window", () => {
    const l = createLimiter({ limit: 1, windowMs: 1000 });
    l.check("a", 0);
    for (let t = 1; t < 900; t += 100) l.check("a", t);
    assert.equal(l.check("a", 1001).ok, true);
  });

  it("forgets the oldest key rather than growing without bound", () => {
    const l = createLimiter({ limit: 1, windowMs: HOUR, maxKeys: 3 });
    for (const k of ["a", "b", "c", "d"]) l.check(k, 0);
    assert.equal(l.size(), 3);
    assert.equal(l.check("a", 1).ok, true); // "a" was forgotten
    assert.equal(l.check("d", 1).ok, false);
  });
});

describe("waitPhrase", () => {
  it("speaks in minutes, then an hour", () => {
    assert.equal(waitPhrase(30 * 1000), "about 1 minute");
    assert.equal(waitPhrase(12 * 60000), "about 12 minutes");
    assert.equal(waitPhrase(HOUR), "about an hour");
  });
});
