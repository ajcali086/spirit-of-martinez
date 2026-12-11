import { useRouterState } from "@tanstack/react-router";
import { Compass } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { GuideTour, type TourStep } from "@/components/GuideTour";
import { useFloatingClearance } from "@/components/layout/useFloatingClearance";
import { SITE_TOUR_KEY, guideForPath, siteTour } from "@/data/tours";

type Which = "site" | "page";

function seenSiteTour(): boolean {
  try {
    return Boolean(window.localStorage.getItem(SITE_TOUR_KEY));
  } catch {
    return true; // storage blocked: never nag
  }
}

function rememberSiteTour() {
  try {
    window.localStorage.setItem(SITE_TOUR_KEY, "1");
  } catch {
    /* offered again next visit */
  }
}

/**
 * The site-wide guide: a small button in the corner (like the music and resume buttons) that
 * offers a tour of the page you are on or of the whole site. The site tour also opens once,
 * by itself, on a first visit to the home page. Chapters keep their own reading guide.
 */
export function GuideDock() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { footerInView } = useFloatingClearance();
  const [menuOpen, setMenuOpen] = useState(false);
  const [tour, setTour] = useState<{ steps: TourStep[]; site: boolean } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const isChapter = /^\/chapters\/[^/]+/.test(pathname);
  const pageSteps = guideForPath(pathname);
  const hasPage = isChapter || pageSteps != null;

  const start = useCallback(
    (which: Which) => {
      setMenuOpen(false);
      if (which === "site") setTour({ steps: siteTour, site: true });
      else if (isChapter) window.dispatchEvent(new Event("som-open-guide"));
      else if (pageSteps) setTour({ steps: pageSteps, site: false });
    },
    [isChapter, pageSteps],
  );

  // A first visit to the home page opens the site tour once.
  useEffect(() => {
    if (pathname !== "/" || seenSiteTour()) return;
    const timer = window.setTimeout(() => setTour({ steps: siteTour, site: true }), 1600);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Anything on the page (the footer link, say) can ask for the site tour.
  useEffect(() => {
    const open = () => start("site");
    window.addEventListener("som-open-tour", open);
    return () => window.removeEventListener("som-open-tour", open);
  }, [start]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        setMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [menuOpen]);

  const close = useCallback(() => {
    setTour((t) => {
      if (t?.site) rememberSiteTour();
      return null;
    });
  }, []);

  const item =
    "flex min-h-11 w-full items-center px-4 text-left font-sans text-[0.68rem] tracking-[0.16em] text-fog uppercase hover:bg-ink-mid hover:text-paper";

  return (
    <>
      {footerInView ? null : (
        <div
          ref={rootRef}
          className="fixed bottom-4 left-[calc(1rem+var(--dock-left,0px))] z-40 sm:bottom-6 sm:left-[calc(1.5rem+var(--dock-left,0px))]"
        >
          {menuOpen ? (
            <div
              role="menu"
              aria-label="Guide"
              className="absolute bottom-full left-0 mb-2 w-56 border border-fog/35 bg-ink/95 py-1 backdrop-blur-md"
            >
              {hasPage ? (
                <button
                  role="menuitem"
                  type="button"
                  className={item}
                  onClick={() => start("page")}
                >
                  {isChapter ? "Reading guide" : "Guide to this page"}
                </button>
              ) : null}
              <button role="menuitem" type="button" className={item} onClick={() => start("site")}>
                Tour the whole site
              </button>
            </div>
          ) : null}
          <button
            type="button"
            data-tour="guide-dock"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Guide"
            onClick={() => (hasPage ? setMenuOpen((v) => !v) : start("site"))}
            className="flex h-11 min-w-11 items-center justify-center gap-2 border border-fog/35 bg-ink/90 px-3 text-brass backdrop-blur-md hover:border-brass hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            <Compass className="size-4" aria-hidden />
            <span className="hidden font-sans text-[0.68rem] tracking-[0.16em] uppercase sm:inline">
              Guide
            </span>
          </button>
        </div>
      )}
      {tour ? (
        <GuideTour
          steps={tour.steps}
          open
          name={tour.site ? "Site guide" : "Page guide"}
          onClose={close}
        />
      ) : null}
    </>
  );
}
