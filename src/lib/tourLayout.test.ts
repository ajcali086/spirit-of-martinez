import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nextVisible, padRect, placeCard, stepLabel } from "./tourLayout.ts";

const view = { width: 1000, height: 800 };
const card = { width: 360, height: 240 };

describe("padRect", () => {
  it("grows evenly on every side", () => {
    assert.deepEqual(padRect({ left: 10, top: 20, width: 30, height: 40 }, 6), {
      left: 4,
      top: 14,
      width: 42,
      height: 52,
    });
  });
});

describe("placeCard", () => {
  it("sits below a control near the top", () => {
    const p = placeCard({ left: 100, top: 100, width: 60, height: 40 }, card, view);
    assert.equal(p.side, "below");
    assert.equal(p.top, 100 + 40 + 22);
  });

  it("flips above a control near the bottom", () => {
    const p = placeCard({ left: 100, top: 700, width: 60, height: 40 }, card, view);
    assert.equal(p.side, "above");
    assert.equal(p.top, 700 - 22 - card.height);
  });

  it("centres on the control when there is room", () => {
    const p = placeCard({ left: 400, top: 100, width: 100, height: 40 }, card, view);
    assert.equal(p.left, 450 - card.width / 2);
    assert.equal(p.arrowX, card.width / 2);
  });

  it("keeps the card inside the left margin, arrow held off the corner", () => {
    const p = placeCard({ left: 0, top: 100, width: 40, height: 40 }, card, view);
    assert.equal(p.left, 12);
    assert.equal(p.arrowX, 18);
  });

  it("keeps the card inside the right margin", () => {
    const p = placeCard({ left: 960, top: 100, width: 40, height: 40 }, card, view);
    assert.equal(p.left, view.width - 12 - card.width);
    assert.ok(p.arrowX <= card.width - 18);
  });

  it("clamps the arrow away from the card's corners", () => {
    const p = placeCard({ left: 0, top: 100, width: 10, height: 10 }, card, view);
    assert.ok(p.arrowX >= 18);
  });

  it("works on a phone-sized screen", () => {
    const p = placeCard(
      { left: 330, top: 40, width: 44, height: 44 },
      { width: 366, height: 220 },
      { width: 390, height: 780 },
    );
    assert.equal(p.side, "below");
    assert.ok(p.left >= 12 && p.left + 366 <= 390 - 12);
  });

  it("centres the card when there is nothing to point at", () => {
    const p = placeCard(null, card, view);
    assert.equal(p.side, "center");
    assert.equal(p.left, (1000 - 360) / 2);
    assert.equal(p.top, (800 - 240) / 2);
  });

  it("never lets a card start above the top margin", () => {
    const p = placeCard({ left: 100, top: 20, width: 60, height: 700 }, card, view);
    assert.ok(p.top >= 12);
  });
});

describe("step navigation", () => {
  const shown = [true, false, true, true, false];

  it("skips steps whose control is missing", () => {
    assert.equal(nextVisible(shown, 0, 1), 2);
    assert.equal(nextVisible(shown, 3, -1), 2);
    assert.equal(nextVisible(shown, 2, -1), 0);
  });

  it("returns null past either end", () => {
    assert.equal(nextVisible(shown, 3, 1), null);
    assert.equal(nextVisible(shown, 0, -1), null);
  });

  it("counts only the steps that show", () => {
    assert.equal(stepLabel(shown, 0), "01 / 03");
    assert.equal(stepLabel(shown, 3), "03 / 03");
  });
});
