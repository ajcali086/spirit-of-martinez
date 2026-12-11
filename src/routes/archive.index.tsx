import { useLayoutEffect } from "react";
import { Link, createFileRoute, useRouterState } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageHero } from "@/components/PageHero";
import { ObjectCatalog } from "@/components/ObjectCatalog";
import { SevenNumbers } from "@/components/SevenNumbers";
import { artifacts, decorations, openQuestions } from "@/data/archive";
import { photos } from "@/data/photos";
import { coverPageMeta } from "@/lib/og/cover";
import { SIZES, webpSrcSet } from "@/lib/srcset";

export const Route = createFileRoute("/archive/")({
  head: () => coverPageMeta("/archive"),
  component: ArchivePage,
});

function ArchivePage() {
  const hash = useRouterState({ select: (s) => s.location.hash });

  useLayoutEffect(() => {
    const id = hash.replace(/^#/, "");
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, [hash]);

  return (
    <SiteShell>
      <PageHero
        kicker="The footlocker"
        title="What the paperwork says, and what it cannot settle"
        dek="None of these documents agrees with all the others about exactly what happened, or exactly how many times it happened. The history stopped trying to resolve that. A family kept everything anyway."
        image="/images/footlocker.jpg"
        imageAlt="The locker arranged: B-15 jacket, crew plate, wallet, and gloves"
      />

      <SevenNumbers />

      <section data-tour="decorations" className="border-y border-rule bg-ink-soft">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="kicker">Decorations</h2>
          <ul className="mt-6 divide-y divide-rule border-y border-rule">
            {decorations.map((d) => (
              <li
                key={d.name}
                className="flex min-h-14 flex-col justify-center gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <span className="font-display text-xl text-paper">{d.name}</span>
                <span className="text-sm text-muted">{d.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-tour="objects" className="mx-auto max-w-6xl px-4 py-14 pb-28 sm:px-6">
        <h2 className="kicker">Objects</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {artifacts.map((a) => {
            const plate = a.photoId ? photos[a.photoId] : undefined;
            const inner = (
              <>
                {plate ? (
                  <span className="block w-16 shrink-0 overflow-hidden bg-ink-mid sm:w-20">
                    <picture>
                      <source
                        srcSet={webpSrcSet(plate.src) ?? `${plate.src}.webp`}
                        type="image/webp"
                        sizes={SIZES.objectThumb}
                      />
                      <img
                        src={`${plate.src}.jpg`}
                        alt=""
                        width={plate.width}
                        height={plate.height}
                        loading="lazy"
                        decoding="async"
                        sizes={SIZES.objectThumb}
                        className="aspect-[3/4] size-full object-cover outline-none"
                      />
                    </picture>
                  </span>
                ) : null}
                <span className="min-w-0">
                  <span className="block font-display text-xl text-paper group-hover:text-brass">
                    {a.title}
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-fog">
                    {a.body}
                  </span>
                </span>
              </>
            );
            return plate ? (
              <Link
                key={a.title}
                to="/archive/$id"
                params={{ id: plate.id }}
                className="group flex gap-4 border-l-2 border-brass pl-4"
              >
                {inner}
              </Link>
            ) : (
              <article key={a.title} className="flex gap-4 border-l-2 border-brass pl-4">
                {inner}
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-t border-rule bg-paper text-ink">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-sans text-[0.72rem] tracking-[0.22em] text-feather uppercase">
            The plates
          </h2>
          <p className="mt-3 max-w-2xl font-display text-2xl text-ink">
            Photographs and objects the family kept. Each one has its own address.
            The mission reports document targets, tonnage, losses, and times.
            These document a dirt strip, a wet street, a handshake, a name on the
            nose, and the papers that would not agree.
          </p>
          <div data-tour="catalog" className="mt-10">
            <ObjectCatalog />
          </div>
        </div>
      </section>

      <section data-tour="open-questions" className="border-t border-paper-deep bg-paper text-ink">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <h2 className="font-sans text-[0.72rem] tracking-[0.22em] text-feather uppercase">
            Questions left open
          </h2>
          <p className="mt-3 font-display text-2xl text-ink">
            These are not gaps awaiting a tidier draft. They are the points at which the surviving record stops.
          </p>
          <ul className="mt-10 space-y-8">
            {openQuestions.map((q) => (
              <li key={q.title}>
                <h3 className="font-display text-xl text-ink">{q.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft/80">{q.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}