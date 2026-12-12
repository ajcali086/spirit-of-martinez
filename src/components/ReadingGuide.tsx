import { useCallback, useEffect, useState } from "react";
import { GuideTour } from "@/components/GuideTour";
import { READING_GUIDE_KEY, readingGuide } from "@/data/tours";

function remember() {
  try {
    window.localStorage.setItem(READING_GUIDE_KEY, "1");
  } catch {
    /* the guide is simply offered again next time */
  }
}

/**
 * The chapter reading guide. It opens only when asked: the
 * "Reading guide" button dispatches by dispatching `som-open-guide`.
 */
export function ReadingGuide() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("som-open-guide", show);
    return () => window.removeEventListener("som-open-guide", show);
  }, []);

  const close = useCallback(() => {
    remember();
    setOpen(false);
  }, []);

  return <GuideTour steps={readingGuide} open={open} onClose={close} />;
}
