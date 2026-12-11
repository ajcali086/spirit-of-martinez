import { useCallback, useEffect, useState } from "react";
import { GuideTour } from "@/components/GuideTour";
import { READING_GUIDE_KEY, readingGuide } from "@/data/tours";

function seen(): boolean {
  try {
    return Boolean(window.localStorage.getItem(READING_GUIDE_KEY));
  } catch {
    return true; // storage blocked: never nag
  }
}

function remember() {
  try {
    window.localStorage.setItem(READING_GUIDE_KEY, "1");
  } catch {
    /* the guide is simply offered again next time */
  }
}

/**
 * The chapter reading guide. It opens once by itself, on a reader's first chapter that has a
 * reading, unless something is already playing or they arrived at a shared passage. The
 * "Reading guide" button reopens it by dispatching `som-open-guide`.
 */
export function ReadingGuide({ eligible }: { eligible: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!eligible || seen()) return;
    const timer = window.setTimeout(() => setOpen(true), 1400);
    return () => window.clearTimeout(timer);
  }, [eligible]);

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
