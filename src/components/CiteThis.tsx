import { Link } from "@tanstack/react-router";
import { CopyLink } from "@/components/CopyLink";

/**
 * A citation: plain lead, the italic work, plain tail, then the address.
 * The address is the real URL, so copying the citation copies a working
 * link; it wraps with CSS, not with hidden characters.
 */
export function CiteThis({
  lead,
  work,
  tail,
  url,
  shareTitle,
}: {
  lead: string;
  work: string;
  tail: string;
  url: string;
  shareTitle: string;
}) {
  return (
    <section className="mt-10 border-t border-paper-deep pt-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-sans text-[0.68rem] tracking-[0.22em] text-feather uppercase">
          Cite this
        </h2>
        <CopyLink url={url} title={shareTitle} />
      </div>
      <p className="mt-3 font-display text-lg leading-relaxed text-ink-soft">
        {lead}
        <em>{work}</em>
        {tail}
      </p>
      <p className="mt-2 font-sans text-sm leading-relaxed break-all text-muted">{url}</p>
      <Link
        to="/sources"
        className="mt-4 inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-feather uppercase hover:text-ink"
      >
        A note on sources
      </Link>
    </section>
  );
}
