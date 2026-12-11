import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, Landmark, TreeDeciduous } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageHero } from "@/components/PageHero";
import { gigs, fiverrGig, fiverrProfile, type Gig } from "@/data/fiverr";
import { photos } from "@/data/photos";
import { coverPageMeta } from "@/lib/og/cover";

export const Route = createFileRoute("/make-one")({
  head: () => coverPageMeta("/make-one"),
  component: MakeOnePage,
});

const icons: Record<Gig["icon"], typeof Landmark> = {
  museum: Landmark,
  tree: TreeDeciduous,
  book: BookOpen,
};

const promises = [
  "Source words stay as found.",
  "Corrections are tracked.",
  "Where records disagree, both are shown.",
  "You own your content and the finished site.",
];

function MakeOnePage() {
  return (
    <SiteShell>
      <PageHero
        kicker="Make one for your family"
        title="A site like this, for your family"
        dek="The curator builds memorial, family history and book companion sites through Fiverr."
        image={photos.locker.src}
        imageAlt={photos.locker.alt}
        compact
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="font-display text-xl leading-relaxed text-paper sm:text-2xl">
          This site was built to hold one family’s papers and say plainly what they do and do not
          show. The same care is available for yours.
        </p>

        <ul className="mt-10 divide-y divide-rule border-y border-rule">
          {gigs.map((g) => {
            const Icon = icons[g.icon];
            return (
              <li key={g.slug}>
                <a
                  href={fiverrGig(g.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex gap-4 py-6 sm:gap-6"
                >
                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.25}
                    className="mt-1 size-7 shrink-0 text-brass/70 transition-colors group-hover:text-brass sm:size-8"
                  />
                  <span className="block">
                    <span className="flex items-baseline gap-2 font-display text-xl text-paper group-hover:text-brass sm:text-2xl">
                      {g.title}
                      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 self-center" />
                      <span className="sr-only">(opens Fiverr)</span>
                    </span>
                    <span className="mt-1 block leading-relaxed text-fog">{g.line}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        <h2 className="kicker mt-14">How the record is kept</h2>
        <ul className="mt-4 space-y-2">
          {promises.map((p) => (
            <li key={p} className="flex items-baseline gap-3 leading-relaxed text-fog">
              <span
                aria-hidden="true"
                className="h-px w-4 shrink-0 translate-y-[-0.3em] bg-brass"
              />
              {p}
            </li>
          ))}
        </ul>

        <p className="mt-10 text-sm leading-relaxed text-muted">
          Messages, orders and payment all happen on Fiverr. Write to the curator there before
          ordering and tell them about your family.{" "}
          <a
            href={fiverrProfile}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brass underline-offset-4 hover:text-paper hover:underline"
          >
            See all gigs on Fiverr
          </a>
          {" · "}
          <Link
            to="/contact"
            className="text-brass underline-offset-4 hover:text-paper hover:underline"
          >
            Or write here
          </Link>
          .
        </p>
      </div>
    </SiteShell>
  );
}
