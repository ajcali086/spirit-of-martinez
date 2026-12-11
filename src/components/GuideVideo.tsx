const SRC = "/video/reading-guide.mp4";
const POSTER = "/video/reading-guide.jpg";

/**
 * The 83-second reading guide: how to use the site alongside the novel.
 * Metadata only until played, so it costs a page nothing until someone asks.
 */
export function GuideVideo({ heading = "Reading with the site", className = "" }) {
  return (
    <figure data-tour="guide-video" className={className}>
      <figcaption className="kicker mb-3">{heading}</figcaption>
      <video
        controls
        playsInline
        preload="none"
        poster={POSTER}
        aria-label="Reading with The Spirit of Martinez: an 83-second guide to using the site alongside the novel"
        className="aspect-video w-full border border-rule bg-ink-mid"
      >
        <source src={SRC} type="video/mp4" />
        <a href={SRC} className="text-brass underline">
          Watch the guide (MP4, 83 seconds)
        </a>
      </video>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        83 seconds, with music. Five steps: the companion, the timeline, the mission days, the crew
        and the archive.
      </p>
    </figure>
  );
}
