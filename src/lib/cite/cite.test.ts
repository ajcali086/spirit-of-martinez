import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fingerprintOf, getPassage, passageIds, searchPassages, verifyQuote } from "./cite.ts";

describe("cite", () => {
  const id = "borrowed-aircraft#m-17";

  it("gives a passage its words, fingerprint, link and chapter", () => {
    const p = getPassage(id)!;
    assert.ok(p.text.length > 20);
    assert.equal(p.kind, "passage");
    assert.equal(p.chapter?.slug, "borrowed-aircraft");
    assert.match(p.url, /^https:\/\/www\.spiritofmartinez\.com\/chapters\/borrowed-aircraft#m-17$/);
    assert.match(p.fingerprint, /^[0-9a-f]{16}$/);
  });

  it("holds every passage to its frozen fingerprint unless a correction has been applied", () => {
    for (const key of passageIds()) {
      const p = getPassage(key)!;
      if (!p.corrected) assert.equal(p.current_fingerprint, p.fingerprint, key);
    }
  });

  it("attaches the evidence that bears on a passage", () => {
    const p = getPassage(id)!;
    assert.ok(p.evidence.length >= 1);
    assert.equal(p.evidence[0].record.id, "crewrecord");
    assert.equal(p.evidence[0].type, "supports");
  });

  it("verifies a real quote exactly, with its span", () => {
    const p = getPassage(id)!;
    const quote = p.text.slice(10, 40);
    const v = verifyQuote(id, quote);
    assert.equal(v.verdict, "exact");
    assert.deepEqual(v.span, { start: 10, end: 40 });
  });

  it("calls changed quote marks and spacing close, and a changed word not found", () => {
    const p = getPassage(id)!;
    const spaced = p.text.slice(10, 40).replace(/ /g, "  ");
    assert.equal(verifyQuote(id, spaced).verdict, "close");
    assert.equal(verifyQuote(id, "mission seventeen struck the Luftwaffe airfield at Bremen").verdict, "not-found");
    assert.equal(verifyQuote("nope#x", "a").verdict, "unknown-passage");
    assert.equal(verifyQuote(id, "   ").verdict, "not-found");
  });

  it("finds passages by their words, a phrase first", () => {
    const hits = searchPassages("Chemnitz not Dresden", 3);
    assert.ok(hits.length >= 1);
    assert.ok(hits[0].passage.text.toLowerCase().includes("chemnitz"));
    assert.deepEqual(searchPassages("   "), []);
    assert.ok(searchPassages("airfield", 100).length <= 20);
  });

  it("fingerprints like the freeze script does", () => {
    const p = getPassage(id)!;
    assert.equal(fingerprintOf(p.text), p.current_fingerprint);
  });
});
