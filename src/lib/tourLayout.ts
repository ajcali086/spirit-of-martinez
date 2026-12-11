/** Layout math for the guided tour: where the step card sits, and where its arrow points. */

export type Rect = { left: number; top: number; width: number; height: number };
export type Size = { width: number; height: number };

export type CardPlacement = {
  left: number;
  top: number;
  /** Which side of the lit control the card sits on. */
  side: "above" | "below" | "center";
  /** Where the arrow meets the card, measured from the card's left edge. */
  arrowX: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), Math.max(lo, hi));

/** Grow a rect by `pad` on every side (the breathing room around a lit control). */
export function padRect(r: Rect, pad: number): Rect {
  return {
    left: r.left - pad,
    top: r.top - pad,
    width: r.width + pad * 2,
    height: r.height + pad * 2,
  };
}

/**
 * Put the card below the control when it fits there, else above, else on whichever side
 * has more room. With no control to point at, centre the card.
 */
export function placeCard(
  target: Rect | null,
  card: Size,
  view: Size,
  opts: { gap?: number; margin?: number } = {},
): CardPlacement {
  const gap = opts.gap ?? 22;
  const margin = opts.margin ?? 12;
  const maxLeft = view.width - margin - card.width;

  if (!target) {
    return {
      left: clamp((view.width - card.width) / 2, margin, maxLeft),
      top: clamp((view.height - card.height) / 2, margin, view.height - margin - card.height),
      side: "center",
      arrowX: card.width / 2,
    };
  }

  const roomBelow = view.height - (target.top + target.height) - gap - margin;
  const roomAbove = target.top - gap - margin;
  const below = roomBelow >= card.height || (roomAbove < card.height && roomBelow >= roomAbove);

  const top = below ? target.top + target.height + gap : target.top - gap - card.height;
  const centreX = target.left + target.width / 2;
  const left = clamp(centreX - card.width / 2, margin, maxLeft);

  return {
    left,
    top: clamp(top, margin, view.height - margin - card.height),
    side: below ? "below" : "above",
    arrowX: clamp(centreX - left, 18, card.width - 18),
  };
}

/** Index of the next step to show, skipping any whose control is not on the page. */
export function nextVisible(shown: boolean[], from: number, dir: -1 | 1): number | null {
  for (let i = from + dir; i >= 0 && i < shown.length; i += dir) {
    if (shown[i]) return i;
  }
  return null;
}

/** "02 / 06": the step's place among the steps that are actually showing. */
export function stepLabel(shown: boolean[], index: number): string {
  const total = shown.filter(Boolean).length;
  const place = shown.slice(0, index + 1).filter(Boolean).length;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(place)} / ${pad(total)}`;
}
