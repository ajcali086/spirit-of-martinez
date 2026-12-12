import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { BackToTop, ReadingProgress, SkipLink } from "./ReadingChrome";
import { GuideDock } from "@/components/GuideDock";
import { useBookAudio } from "./BookAudio";

/**
 * `reservePlayer`: the page will offer a reading, so leave room for the player bar from the
 * first paint. Without it the bar mounts after hydration and pushes the page down.
 */
export function SiteShell({
  children,
  reservePlayer = false,
}: {
  children: ReactNode;
  reservePlayer?: boolean;
}) {
  const { track } = useBookAudio();

  return (
    <div className="flex min-h-dvh flex-col bg-ink">
      <SkipLink />
      <ReadingProgress />
      <SiteHeader />
      {track || reservePlayer ? (
        <div data-player-spacer className="h-[4.75rem] shrink-0 sm:h-12" aria-hidden />
      ) : null}
      <div id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </div>
      <SiteFooter />
      <BackToTop />
      <GuideDock />
    </div>
  );
}
