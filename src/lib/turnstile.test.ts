import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TURNSTILE_VERIFY_URL, verifyTurnstile } from "./turnstile.ts";

const reply = (body: unknown, ok = true) =>
  (async () => ({ ok, json: async () => body })) as unknown as typeof fetch;

describe("verifyTurnstile", () => {
  it("accepts a token Cloudflare approves", async () => {
    assert.equal(
      await verifyTurnstile({ secret: "s", token: "t", fetchImpl: reply({ success: true }) }),
      true,
    );
  });

  it("refuses a token Cloudflare rejects", async () => {
    assert.equal(
      await verifyTurnstile({ secret: "s", token: "t", fetchImpl: reply({ success: false }) }),
      false,
    );
  });

  it("refuses an empty token without calling Cloudflare", async () => {
    let called = false;
    const f = (async () => {
      called = true;
      return { ok: true, json: async () => ({ success: true }) };
    }) as unknown as typeof fetch;
    assert.equal(await verifyTurnstile({ secret: "s", token: "", fetchImpl: f }), false);
    assert.equal(called, false);
  });

  it("refuses when Cloudflare cannot be reached or errors", async () => {
    const boom = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    assert.equal(await verifyTurnstile({ secret: "s", token: "t", fetchImpl: boom }), false);
    assert.equal(
      await verifyTurnstile({ secret: "s", token: "t", fetchImpl: reply({}, false) }),
      false,
    );
  });

  it("sends the secret, the token and the address to the right place", async () => {
    let url = "";
    let sent = "";
    const f = (async (u: string, init: { body: URLSearchParams }) => {
      url = u;
      sent = init.body.toString();
      return { ok: true, json: async () => ({ success: true }) };
    }) as unknown as typeof fetch;
    await verifyTurnstile({ secret: "S", token: "T", ip: "203.0.113.9", fetchImpl: f });
    assert.equal(url, TURNSTILE_VERIFY_URL);
    assert.equal(sent, "secret=S&response=T&remoteip=203.0.113.9");
  });

  it("leaves the address out when it is unknown", async () => {
    let sent = "";
    const f = (async (_u: string, init: { body: URLSearchParams }) => {
      sent = init.body.toString();
      return { ok: true, json: async () => ({ success: true }) };
    }) as unknown as typeof fetch;
    await verifyTurnstile({ secret: "S", token: "T", ip: "unknown", fetchImpl: f });
    assert.equal(sent, "secret=S&response=T");
  });
});
