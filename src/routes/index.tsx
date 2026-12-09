import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { PhotoPlate } from "@/components/PhotoPlate";
import { GraphicAccent } from "@/components/GraphicAccent";
import { HomeMusic } from "@/components/HomeMusic";
import { BetaBand, BetaHeroLink } from "@/components/BetaOnRamp";
import { counts } from "@/data/archive";
import { chapters } from "@/data/chapters";
import { crew } from "@/data/crew";
import { missions } from "@/data/missions";
import { timelineEras } from "@/data/timeline";
import { cn } from "@/lib/utils";
import { coverPageMeta } from "@/lib/og/cover";
import { SiteImage } from "@/components/SiteImage";
import { SIZES } from "@/lib/srcset";

export const Route = createFileRoute("/")({
  head: () => coverPageMeta("/"),
  component: Home,
});

function Home() {
  const featured = [chapters[0], chapters[8], chapters[10], chapters[14]];

  return (
    <SiteShell>
      <section className="relative min-h-[calc(100dvh-4.5rem)] overflow-hidden border-b border-rule sm:min-h-[calc(100dvh-5rem)]">
        <SiteImage
          src="/images/cover-kept.jpg"
          alt="What was kept, laid out on a dark cloth: the crew under the Spirit of Martinez, a flight jacket, an open log, a map of Europe marked in string, a compass, and two smaller photographs"
          width={1500}
          height={844}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover object-[68%_center] sm:object-center"
        />
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-ink/10 sm:bg-linear-to-r sm:from-ink sm:via-ink/80 sm:via-42% sm:to-transparent" />
        <div className="relative flex min-h-[calc(100dvh-4.5rem)] flex-col justify-end px-4 py-10 sm:min-h-[calc(100dvh-5rem)] sm:justify-between sm:px-8 sm:py-10 lg:px-12">
          <p className="hidden text-right font-sans text-[0.68rem] leading-relaxed tracking-[0.28em] text-paper/90 uppercase sm:block">
            Martinez
            <br />
            California
            <br />
            <span className="tracking-[0.22em] text-fog">1938–1959</span>
          </p>
          <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,34rem)_1fr]">
            <div>
              <p className="kicker stagger-in">The</p>
              <h1 className="stagger-in mt-2 max-w-xl font-display text-5xl leading-[0.9] font-semibold text-paper sm:text-6xl lg:text-7xl">
                Spirit of Martinez
              </h1>
              <div className="stagger-in mt-5 h-px w-40 bg-brass" />
              <p className="stagger-in mt-4 font-sans text-[0.72rem] tracking-[0.22em] text-paper uppercase">
                What a family kept
              </p>
              <p className="stagger-in mt-4 max-w-md font-display text-lg leading-snug text-fog sm:text-xl">
                A B-17 named for Martinez. Nine men. Twenty-eight missions over
                Germany, then three food drops over Utrecht.
              </p>
              <div className="stagger-in mt-8 flex flex-wrap gap-3">
                <Link
                  to="/chapters"
                  className="inline-flex min-h-12 items-center gap-2 border border-brass px-5 text-sm tracking-[0.16em] text-brass uppercase transition-colors hover:bg-brass hover:text-ink"
                >
                  Read the history
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  to="/chapters/$slug"
                  params={{ slug: "mission-one" }}
                  className="inline-flex min-h-12 items-center px-2 text-sm tracking-[0.14em] text-fog uppercase hover:text-paper"
                >
                  Start at the first morning
                </Link>
              </div>
              <BetaHeroLink />
              <HomeMusic />
            </div>
            <div className="hidden text-right lg:block">
              <p className="ml-auto max-w-xs font-display text-2xl leading-snug text-paper italic">
                The papers disagree about the count.
              </p>
              <p className="mt-8 font-sans text-[0.65rem] leading-relaxed tracking-[0.2em] text-fog uppercase">
                U.S. Army Air Forces
                <br />
                B-17G · 44-6838
                <br />
                <span className="mt-3 inline-block tracking-[0.16em] text-paper/80">
                  Horham · 1945
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-rule">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <p className="kicker">Read + listen</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl text-paper sm:text-4xl">
            The text follows
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-fog">
            Every chapter has a synthetic reading that stays with you as you
            move. Start with{" "}
            <Link
              to="/chapters/$slug"
              params={{ slug: "mission-one" }}
              className="text-brass underline-offset-4 hover:underline"
            >
              Chapter 9
            </Link>
            {" "}
            — Chemnitz, the first morning.
          </p>
        </div>
      </section>

      <section className="border-b border-rule bg-ink-soft">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="kicker">Seven numbers</p>
              <h2 className="mt-3 font-display text-3xl text-paper sm:text-4xl">
                None of them a lie
              </h2>
            </div>
            <Link
              to="/archive"
              hash="seven-numbers"
              className="inline-flex min-h-11 shrink-0 items-center text-[0.72rem] tracking-[0.16em] text-brass uppercase"
            >
              Why the counts differ
            </Link>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fog">
            Ask how many missions he flew. The honest answer depends on which
            document is doing the counting.
          </p>
          <ol className="mt-8 grid grid-cols-2 gap-px bg-rule sm:grid-cols-4 lg:grid-cols-7">
            {counts.map((c, i) => {
              const last = i === counts.length - 1;
              return (
                <li
                  key={c.figure}
                  className={cn(
                    "bg-ink-soft px-4 py-5",
                    last && "col-span-2 flex items-baseline gap-3 lg:col-span-1 lg:block",
                  )}
                  aria-label={
                    c.figure === "~50" ? `About 50, ${c.label}` : `${c.figure}, ${c.label}`
                  }
                >
                  <p className="font-display text-3xl leading-none text-brass sm:text-4xl" aria-hidden>
                    {c.figure}
                  </p>
                  <p
                    className={cn(
                      "text-[0.72rem] leading-snug text-fog",
                      last ? "lg:mt-3" : "mt-3",
                    )}
                    aria-hidden
                  >
                    {last ? <span className="lg:hidden">· </span> : null}
                    {c.label}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section aria-labelledby="era-rail-heading" className="border-b border-rule">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="flex items-baseline justify-between gap-4">
            <p id="era-rail-heading" className="kicker">
              1902–1959
            </p>
            <Link
              to="/timeline"
              className="min-h-11 inline-flex items-center text-[0.72rem] tracking-[0.16em] text-brass uppercase"
            >
              Full chronology
            </Link>
          </div>
          <ol className="mt-8 grid gap-px border-t border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
            {timelineEras.map((era) => (
              <li key={era.id} className="bg-ink">
                <Link
                  to="/timeline"
                  hash={era.id}
                  className="group flex min-h-28 flex-col px-4 py-6 pr-20 transition-colors hover:bg-ink-soft sm:min-h-32 sm:px-5"
                >
                  <span className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-brass" aria-hidden />
                    <span className="text-[0.68rem] tracking-[0.18em] text-brass uppercase">
                      {era.label}
                    </span>
                  </span>
                  <span className="mt-3 font-display text-2xl leading-none text-paper group-hover:text-brass">
                    {era.span}
                  </span>
                  <span className="mt-3 text-sm leading-relaxed text-muted">
                    {era.line}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <p className="kicker">A family archive</p>
        <h2 className="mt-4 font-display text-3xl text-paper sm:text-4xl">
          The family kept the objects. The institutions kept the numbers. They do not always agree.
        </h2>
        <div className="mt-8 space-y-5 font-display text-lg leading-relaxed text-fog">
          <p>
            Frank Calicura learned to fly on a strip of dragged fill his eldest
            brother built beside the Southern Pacific tracks, four blocks from
            the house of seventeen children. The Army scored him a pilot on a
            stanine, not a logbook. In the last winter of the European war he
            took a Fortress named for Martinez over Chemnitz, Swinemünde,
            Hamburg, and Kiel — and then, with the same bomb bay, over a Dutch
            field marked with bedsheets.
          </p>
          <p>
            This site is the history that came out of the footlocker: certificates,
            a cartoon woodpecker, nine wallets stamped for the Pacific, a jacket
            with one bomb too many, and a scrapbook Joyce numbered in pencil
            after he came home.
          </p>
        </div>
        <Link
          to="/archive"
          className="mt-8 inline-flex min-h-11 items-center gap-2 text-[0.72rem] tracking-[0.16em] text-brass uppercase hover:text-paper"
        >
          Enter the archive
          <ArrowRight className="size-3.5" />
        </Link>
      </section>

      <BetaBand />

      <section className="border-y border-rule bg-ink-soft py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="kicker">Horham, 1945</p>
          <h2 className="mt-3 font-display text-3xl text-paper sm:text-4xl">
            The crew, under the name
          </h2>
          <PhotoPlate id="crew" className="mt-8 mb-0" />
        </div>
      </section>

      <section className="border-t border-rule bg-ink py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="kicker">The History</p>
              <h2 className="mt-3 font-display text-3xl text-paper sm:text-4xl">
                Fifteen chapters
              </h2>
            </div>
            <Link
              to="/chapters"
              className="inline-flex min-h-11 items-center text-[0.72rem] tracking-[0.16em] text-brass uppercase"
            >
              Read the history
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {featured.map((ch) => (
              <Link
                key={ch.slug}
                to="/chapters/$slug"
                params={{ slug: ch.slug }}
                className="group overflow-hidden bg-ink-soft transition-transform duration-150 ease-out hover:-translate-y-0.5"
              >
                <div className="aspect-16/9 overflow-hidden">
                  <SiteImage
                    src={ch.image}
                    alt={ch.imageAlt}
                    sizes={SIZES.chapterCard}
                    className={cn(
                      "size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]",
                      ch.imagePosition === "top" && "object-top",
                    )}
                  />
                </div>
                <div className="p-5">
                  <p className="text-[0.68rem] tracking-[0.2em] text-brass uppercase">
                    {ch.number === 9 ? "Start here · " : ""}
                    Chapter {String(ch.number).padStart(2, "0")} · {ch.years}
                    {ch.audio ? " · Listen" : ""}
                  </p>
                  <h3 className="mt-2 font-display text-2xl text-paper group-hover:text-brass">
                    {ch.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                    {ch.dek}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="kicker">Crew no. 8</p>
        <h2 className="mt-3 font-display text-3xl text-paper sm:text-4xl">
          Nine names on the same paper
        </h2>
        <ul className="mt-8 divide-y divide-rule border-y border-rule">
          {crew.map((m) => (
            <li key={m.id}>
              <Link
                to="/crew/$id"
                params={{ id: m.id }}
                className="flex min-h-14 flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <span className="font-display text-xl text-paper">{m.name}</span>
                <span className="text-[0.72rem] tracking-[0.14em] text-muted uppercase">
                  {m.role} · {m.hometown}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="relative overflow-hidden border-t border-rule">
        <SiteImage
          src="/images/chowhound-banner.jpg"
          alt="A modern composite of the food drops: the mill at Utrecht, bomb bay doors open, a ration crate, food for liberated peoples"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-ink/75" />
        <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <GraphicAccent
            name="ship"
            width={1500}
            height={503}
            className="h-16 w-auto max-w-full sm:h-24"
          />
          <p className="mt-6 font-display text-2xl leading-snug text-paper italic sm:text-3xl">
            “We should be the honored ones, in having the people at home asking
            us to name it after our town.”
          </p>
          <p className="mt-4 text-[0.7rem] tracking-[0.18em] text-brass uppercase">
            Frank Calicura to Ray Taylor · April 1945
          </p>
          <p className="mx-auto mt-8 max-w-lg text-sm leading-relaxed text-fog">
            {missions.filter((m) => m.kind === "humanitarian").length}{" "}
            mornings over Utrecht at the end of a tour that began at Chemnitz. The
            wallets had been stamped for the Pacific. The war these nine men
            had been fighting did not relocate.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
