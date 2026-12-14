import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getPassage } from "./cite.ts";
import { handleCite, handleMcp } from "./api.ts";

const req = (path: string, init?: RequestInit) => new Request(`https://x.test${path}`, init);
const id = "borrowed-aircraft#m-17";
const body = async (r: Response) => JSON.parse(await r.text());

describe("cite REST", () => {
  it("serves an index, a passage, a search and a verdict", async () => {
    assert.equal((await body(handleCite(req("/api/cite"), "", "t1"))).name.length > 0, true);
    const p = await body(handleCite(req("/"), "passage/borrowed-aircraft/m-17", "t1"));
    assert.equal(p.id, id);
    const s = await body(handleCite(req("/api/cite/search?q=airfield"), "search", "t1"));
    assert.ok(s.results.length > 0);
    const quote = getPassage(id)!.text.slice(5, 35);
    const v = await body(handleCite(req(`/x?passage=${encodeURIComponent(id)}&quote=${encodeURIComponent(quote)}`), "verify", "t1"));
    assert.equal(v.verdict, "exact");
    const bad = await body(handleCite(req(`/x?passage=${encodeURIComponent(id)}&quote=Elvis`), "verify", "t1"));
    assert.equal(bad.verdict, "not-found");
  });

  it("is open to any origin and says no cleanly", () => {
    const r = handleCite(req("/api/cite/passage/nope/x"), "passage/nope/x", "t2");
    assert.equal(r.status, 404);
    assert.equal(r.headers.get("access-control-allow-origin"), "*");
    assert.equal(handleCite(req("/x", { method: "OPTIONS" }), "search", "t2").status, 204);
    assert.equal(handleCite(req("/x"), "search", "t2").status, 400);
  });

  it("rate limits one caller, not the next", () => {
    let last = 200;
    for (let i = 0; i < 125; i++) last = handleCite(req("/x"), "", "flood").status;
    assert.equal(last, 429);
    assert.equal(handleCite(req("/x"), "", "other").status, 200);
  });
});

describe("cite MCP", () => {
  const post = (m: unknown) => handleMcp(req("/api/mcp", { method: "POST", body: JSON.stringify(m) }), "m1");

  it("initialises, lists tools and runs a verification", async () => {
    assert.equal((await body(await post({ jsonrpc: "2.0", id: 1, method: "initialize" }))).result.serverInfo.name.length > 0, true);
    const list = await body(await post({ jsonrpc: "2.0", id: 2, method: "tools/list" }));
    assert.deepEqual(list.result.tools.map((t: { name: string }) => t.name), ["search_passages", "get_passage", "verify_quote"]);
    const quote = getPassage(id)!.text.slice(5, 35);
    const call = await body(await post({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "verify_quote", arguments: { passage: id, quote } } }));
    assert.equal(JSON.parse(call.result.content[0].text).verdict, "exact");
  });

  it("answers notifications with 202, errors with codes, and refuses GET", async () => {
    assert.equal((await post({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
    assert.equal((await body(await post({ jsonrpc: "2.0", id: 4, method: "nope" }))).error.code, -32601);
    assert.equal((await body(await post({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "x" } }))).error.code, -32602);
    assert.equal((await handleMcp(new Request("https://x.test/api/mcp", { method: "POST", body: "{" }), "m1")).status, 400);
    assert.equal((await handleMcp(req("/api/mcp"), "m1")).status, 405);
  });
});
