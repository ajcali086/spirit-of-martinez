import { createFileRoute, Link } from "@tanstack/react-router";
import { Headphones } from "lucide-react";
import { ContinueCard } from "@/components/ContinueCard";
import { GuideVideo } from "@/components/GuideVideo";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageHero } from "@/components/PageHero";
import { chapters } from "@/data/chapters";
import { coverPageMeta } from "@/lib/og/cover";

export const Route = createFileRoute("/chapters/")({
  head: () => coverPageMeta("/chapters"),
  component: ChaptersIndex,
});

function ChaptersIndex() {
  return (
    <SiteShell>
      <PageHero
        kicker="The History"
        title="Fifteen chapters"
        dek="Read in order, or open any chapter the way a family opens a box — wherever the hand lands. Every chapter has a synthetic reading. It will keep playing while you move through the history. The historical companion to Where Dust Meets Sky, a novel."
        image="/images/footlocker.jpg"
        imageAlt="The locker arranged: B-15 jacket, crew plate, wallet, and gloves"
        compact
      />
      <ContinueCard />
      <p className="mx-auto max-w-3xl px-4 pt-10 text-fog sm:px-6 sm:pt-12">
        New here? Start with{" "}
        <Link
          to="/chapters/$slug"
          params={{ slug: "mission-one" }}
          className="text-brass underline-offset-4 hover:text-paper hover:underline"
        >
          Chapter 9, Mission One
        </Link>{" "}
        — Chemnitz, the first morning.
      </p>
      <GuideVideo
        className="mx-auto max-w-3xl px-4 pt-8 sm:px-6"
        heading="Reading the novel? A short guide"
      />
      <ol data-tour="chapter-list" className="mx-auto max-w-3xl px-4 pt-6 pb-12 sm:px-6 sm:pb-16">
        {chapters.map((ch) => (
          <li key={ch.slug} className="border-b border-rule">
            <Link
              to="/chapters/$slug"
              params={{ slug: ch.slug }}
              className="group flex min-h-20 flex-col gap-2 py-6 sm:flex-row sm:items-baseline sm:gap-8"
            >
              <span className="w-12 shrink-0 font-display text-2xl text-brass">
                {String(ch.number).padStart(2, "0")}
              </span>
              <span className="flex-1">
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-display text-2xl text-paper group-hover:text-brass">
                    {ch.title}
                  </span>
                  {ch.audio ? (
                    <span className="inline-flex items-center gap-1.5 font-sans text-[0.68rem] tracking-[0.18em] text-brass uppercase">
                      <Headphones className="size-3.5" aria-hidden />
                      Listen
                      <span className="sr-only">
                        . This chapter has a reading.
                      </span>
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">
                  {ch.kicker}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </SiteShell>
  );
}
