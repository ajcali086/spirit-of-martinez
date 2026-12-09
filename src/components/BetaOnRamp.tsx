import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { AUTHOR, NOVEL } from "@/data/betaNda";
import { photos } from "@/data/photos";
import { webpSrcSet } from "@/lib/srcset";

/**
 * The home page's ways into the beta read. Set to false when the beta read
 * closes and both the hero link and the band disappear.
 */
export const BETA_OPEN = true;

/** A quiet line under the hero's buttons. */
export function BetaHeroLink() {
  if (!BETA_OPEN) return null;
  return (
    <Link
      to="/beta"
      className="stagger-in group mt-6 flex w-fit min-h-11 flex-col items-start gap-1 border-l-2 border-brass py-1 pl-3 sm:flex-row sm:items-center sm:gap-3"
    >
      <span className="text-[0.65rem] tracking-[0.22em] text-brass uppercase">
        Beta readers wanted
      </span>
      <span className="inline-flex items-center gap-2 font-display text-base text-paper italic group-hover:text-brass">
        {NOVEL}
        <ArrowRight className="size-3.5 text-brass transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

const facts = [
  "A novel, about 108,000 words",
  "Advance copy before publication",
  "No deadline to apply",
];

/** The full invitation, as a paper-toned band between museum rooms. */
export function BetaBand() {
  if (!BETA_OPEN) return null;
  const p = photos.counter;
  return (
    <section aria-labelledby="beta-band-heading" className="border-y border-rule bg-paper text-ink">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-14">
        <Link to="/beta" className="group block" tabIndex={-1} aria-hidden="true">
          <img
            src={`${p.src}.jpg`}
            srcSet={webpSrcSet(p.src)}
            sizes="(min-width: 768px) 480px, 100vw"
            alt=""
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-cover grayscale-[15%] transition-opacity group-hover:opacity-90"
          />
          <span className="mt-2 block text-[0.65rem] tracking-[0.16em] text-ink/60 uppercase">
            {p.title} · Calicura Bros., Martinez
          </span>
        </Link>

        <div>
          <p className="text-[0.7rem] tracking-[0.2em] text-brass-dim uppercase">
            Beta readers wanted
          </p>
          <h2
            id="beta-band-heading"
            className="mt-3 font-display text-4xl leading-[0.95] font-semibold sm:text-5xl"
          >
            {NOVEL}
          </h2>
          <p className="mt-2 text-[0.72rem] tracking-[0.18em] text-ink/70 uppercase">
            A novel by {AUTHOR}
          </p>
          <div className="mt-5 h-px w-32 bg-brass" />
          <p className="mt-5 max-w-lg font-display text-lg leading-snug sm:text-xl">
            This site is the history. The novel tells it as a story: an Italian immigrant family,
            the Spirit of Martinez, and a town in wartime. Read it before it’s published, and help
            shape the final edition.
          </p>
          <ul className="mt-6 space-y-1.5 text-sm text-ink/80">
            {facts.map((f) => (
              <li key={f} className="flex items-baseline gap-2">
                <span aria-hidden="true" className="text-brass-dim">
                  —
                </span>
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              to="/beta/apply"
              className="inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm tracking-[0.16em] text-paper uppercase transition-colors hover:bg-brass-dim"
            >
              Apply to read
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/beta"
              className="inline-flex min-h-12 items-center text-sm tracking-[0.14em] text-ink/75 uppercase underline-offset-4 hover:text-ink hover:underline"
            >
              About the beta read
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
