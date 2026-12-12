import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { nextVisible, padRect, placeCard, stepLabel, type Rect } from "@/lib/tourLayout";

export type TourStep = {
  id: string;
  /** Selectors tried in order; the first that is on the page and visible is lit. Empty: a centred card. */
  target: string[];
  /** The control lives in the header menu, which is opened for this step on small screens. */
  menu?: boolean;
  label: string;
  title: string;
  body: string;
  tip?: string;
  /** Text for the final step's button. */
  last?: string;
};

const PAD = 6;

function findTarget(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

function rectOf(el: HTMLElement): Rect {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

/**
 * A guided tour: the page dims, the control being explained stays lit (and usable), and a card
 * points at it. It knows nothing about any one site; the steps are data.
 */
export function GuideTour({
  steps,
  open,
  onClose,
  name = "Reading guide",
}: {
  steps: TourStep[];
  open: boolean;
  /** Shown in each card's heading line. */
  name?: string;
  onClose: (finished: boolean) => void;
}) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState<boolean[]>([]);
  const [rect, setRect] = useState<Rect | null>(null);
  const [view, setView] = useState({ width: 0, height: 0 });
  const [card, setCard] = useState({ width: 360, height: 240 });
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const targetRef = useRef<HTMLElement | null>(null);

  const measure = useCallback(() => {
    const el = targetRef.current;
    setView({ width: window.innerWidth, height: window.innerHeight });
    setRect(el && el.isConnected ? rectOf(el) : null);
  }, []);

  const resolveShown = useCallback(
    () =>
      steps.map(
        (s) =>
          s.target.length === 0 ||
          findTarget(s.target) != null ||
          (s.menu === true && findTarget(['[data-tour="menu"]']) != null),
      ),
    [steps],
  );

  // On open, find the first step whose control is on this page.
  useEffect(() => {
    if (!open) return;
    const now = resolveShown();
    setShown(now);
    const first = now.indexOf(true);
    if (first < 0) {
      onClose(false);
      return;
    }
    setIndex(first);
  }, [open, resolveShown, onClose]);

  // Light the current step's control: scroll it into view, then keep its rect fresh.
  useEffect(() => {
    if (!open || shown.length === 0) return;
    const step = steps[index];
    const el = findTarget(step?.target ?? []);
    targetRef.current = el;
    let late = 0;
    if (step?.menu) {
      window.dispatchEvent(new Event("som-open-menu"));
      late = window.setTimeout(() => {
        targetRef.current = findTarget(step.target);
        measure();
      }, 120);
    } else {
      window.dispatchEvent(new Event("som-close-chrome"));
    }
    if (el && !el.closest("[data-site-header]")) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const r = el.getBoundingClientRect();
      const comfortable = r.top > 120 && r.bottom < window.innerHeight - 160;
      if (!comfortable)
        el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
    measure();
    let frame = 0;
    const tick = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // The control may have moved, appeared or gone (a closed player, a resized window).
        if (!targetRef.current?.isConnected) targetRef.current = findTarget(steps[index].target);
        measure();
      });
    };
    window.addEventListener("scroll", tick, { passive: true, capture: true });
    window.addEventListener("resize", tick);
    const poll = window.setInterval(tick, 400);
    return () => {
      window.clearTimeout(late);
      cancelAnimationFrame(frame);
      window.clearInterval(poll);
      window.removeEventListener("scroll", tick, { capture: true });
      window.removeEventListener("resize", tick);
    };
  }, [open, index, shown, steps, measure]);

  useLayoutEffect(() => {
    if (!open || !cardRef.current) return;
    const { width, height } = cardRef.current.getBoundingClientRect();
    setCard((c) => (c.width === width && c.height === height ? c : { width, height }));
  }, [open, index, view.width]);

  const go = useCallback(
    (dir: -1 | 1) => {
      const now = resolveShown();
      setShown(now);
      const to = nextVisible(now, index, dir);
      if (to == null) {
        if (dir === 1) onClose(true);
        return;
      }
      setIndex(to);
    },
    [index, onClose, resolveShown],
  );

  // Esc closes the guide and nothing else: the player's own Esc must not also fire.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose(false);
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, go, onClose]);

  useEffect(() => {
    if (open) nextRef.current?.focus({ preventScroll: true });
  }, [open, index]);

  // A closed guide leaves the header menu as it found it.
  useEffect(() => {
    if (!open) return;
    return () => {
      window.dispatchEvent(new Event("som-close-chrome"));
    };
  }, [open]);

  if (!open || typeof document === "undefined" || shown.length === 0) return null;
  const step = steps[index];
  if (!step) return null;

  const lit = rect ? padRect(rect, PAD) : null;
  const place = placeCard(lit, card, view);
  const isLast = nextVisible(shown, index, 1) == null;
  const hasBack = nextVisible(shown, index, -1) != null;
  const progress = shown.map((s, i) => ({ s, i })).filter((x) => x.s);
  const maxWidth = Math.min(380, Math.max(240, view.width - 24));

  return createPortal(
    <div className="som-tour" role="presentation">
      {lit ? (
        <div
          className="som-tour-lit"
          style={{ left: lit.left, top: lit.top, width: lit.width, height: lit.height }}
          aria-hidden
        >
          <i className="som-tour-corner tl" />
          <i className="som-tour-corner tr" />
          <i className="som-tour-corner bl" />
          <i className="som-tour-corner br" />
        </div>
      ) : (
        <div className="som-tour-veil" aria-hidden />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-label={`${name}: ${step.title}`}
        className="som-tour-card"
        style={{ left: place.left, top: place.top, width: maxWidth }}
      >
        {place.side !== "center" ? (
          <svg
            aria-hidden
            className="som-tour-arrow"
            width="14"
            height="22"
            viewBox="0 0 14 22"
            style={{
              left: place.arrowX - 7,
              ...(place.side === "below"
                ? { bottom: "100%" }
                : { top: "100%", transform: "scaleY(-1)" }),
            }}
          >
            <path
              d="M7 22V2M1.5 7.5 7 2l5.5 5.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        ) : null}
        <div className="flex items-baseline justify-between gap-3">
          <p className="som-tour-kicker">
            {name} · {step.label}
          </p>
          <p className="som-tour-count">{stepLabel(shown, index)}</p>
        </div>
        <h2 className="som-tour-title">{step.title}</h2>
        <p className="som-tour-body">{step.body}</p>
        {step.tip ? (
          <p className="som-tour-tip" data-kbd={step.tip.startsWith("Keyboard") ? "" : undefined}>
            {step.tip}
          </p>
        ) : null}
        <ol className="som-tour-dots" aria-hidden>
          {progress.map(({ i }) => (
            <li key={i} data-on={i <= index} />
          ))}
        </ol>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button type="button" onClick={() => onClose(false)} className="som-tour-skip">
            Skip guide
          </button>
          <div className="flex items-center gap-2">
            {hasBack ? (
              <button type="button" onClick={() => go(-1)} className="som-tour-back">
                Back
              </button>
            ) : null}
            <button ref={nextRef} type="button" onClick={() => go(1)} className="som-tour-next">
              {isLast ? (step.last ?? "Done") : "Next"}
              {isLast ? null : <ArrowRight className="size-3.5" aria-hidden />}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
