import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CiteThis } from "@/components/CiteThis";
import { ContinueTracker } from "@/components/ContinueTracker";
import { SiteShell } from "@/components/layout/SiteShell";
import { PhotoPlate } from "@/components/PhotoPlate";
import { SharePassage } from "@/components/SharePassage";
import { chaptersForPhoto } from "@/data/chapters";
import {
  entriesForPhoto,
  missionForNumber,
  missionsForPhoto,
  plateTitle,
  relatedByPerson,
} from "@/data/connections";
import { crewForPhoto, isCrewPlate } from "@/data/crew";
import { adjacentPhotos, citePhoto, isPhotoId, photos } from "@/data/photos";
import { pageMeta, plateOgImage } from "@/lib/og/pageMeta";

export const Route = createFileRoute("/archive/$id")({
  beforeLoad: ({ params }) => {
    if (!isPhotoId(params.id)) throw notFound();
  },
  component: ArchiveObjectPage,
  head: ({ params }) => {
    const photo = isPhotoId(params.id) ? photos[params.id] : undefined;
    if (!photo) return {};
    const cite = citePhoto(photo);
    const share = plateOgImage(photo);
    const head = pageMeta({
      title: `${photo.title} — The Spirit of Martinez`,
      description: photo.caption,
      path: `/archive/${photo.id}`,
      ...share,
    });
    return {
      ...head,
      meta: [
        ...head.meta,
        {
          name: "citation",
          content: `${cite.credit}. ${cite.title}${cite.dated}. ${cite.work}. ${cite.url}`,
        },
      ],
    };
  },
});

function ArchiveObjectPage() {
  const { id } = Route.useParams();
  if (!isPhotoId(id)) throw notFound();
  const photo = photos[id];
  const { prev, next, index, total } = adjacentPhotos(id);
  const kind = photo.kind === "photograph" ? "Photograph" : "Object";
  const cite = citePhoto(photo);
  const inBook = chaptersForPhoto(photo.id);
  const onRoster = crewForPhoto(photo.id);
  const wholeCrew = isCrewPlate(photo.id);
  const alsoMissions = missionsForPhoto(photo.id).flatMap((n) => {
    const m = missionForNumber(n);
    return m ? [{ n, target: m.target }] : [];
  });
  const alsoRelated = relatedByPerson(photo.id);
  const alsoEntries = entriesForPhoto(photo.id);

  return (
    <SiteShell>
      <ContinueTracker kind="plate" slug={photo.id} />
      <article className="bg-paper text-ink">
        <header className="border-b border-paper-deep">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
            <Link
              to="/archive"
              className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-feather uppercase hover:text-ink"
            >
              The footlocker
            </Link>
            <p className="mt-6 font-sans text-[0.68rem] tracking-[0.22em] text-feather uppercase">
              {kind} · {String(index + 1).padStart(2, "0")} of {total}
            </p>
            <h1 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
              {photo.title}
            </h1>
            {photo.date ? (
              <p className="mt-3 font-sans text-sm tracking-wide text-ink-soft">
                {photo.date}
              </p>
            ) : null}
          </div>
        </header>

        <div
          data-continue-root="plate"
          className="mx-auto max-w-3xl px-4 py-10 sm:px-6"
        >
          <PhotoPlate id={photo.id} tone="paper" className="mt-0" />

          <section className="mt-12 border-t border-paper-deep pt-8">
            <h2 className="font-sans text-[0.68rem] tracking-[0.22em] text-feather uppercase">
              What is visible
            </h2>
            <p className="mt-3 font-display text-xl leading-relaxed text-ink">
              {photo.alt}
            </p>
          </section>

          {inBook.length > 0 ? (
            <section className="mt-10 border-t border-paper-deep pt-8">
              <h2 className="font-sans text-[0.68rem] tracking-[0.22em] text-feather uppercase">
                In the history
              </h2>
              <ul className="mt-3 space-y-3">
                {inBook.map((ch) => (
                  <li key={`${ch.slug}-${ch.paragraphId}`}>
                    <Link
                      to="/chapters/$slug"
                      params={{ slug: ch.slug }}
                      hash={ch.paragraphId}
                      className="inline-flex min-h-11 items-baseline gap-2 font-display text-xl text-ink hover:text-brass-dim"
                    >
                      <span className="font-sans text-[0.68rem] tracking-[0.16em] text-feather uppercase">
                        Chapter {ch.number}
                      </span>
                      {ch.title}
                    </Link>
                    <div>
                      <SharePassage
                        photoId={photo.id}
                        slug={ch.slug}
                        paragraphId={ch.paragraphId}
                        text={ch.text}
                        chapterNumber={ch.number}
                        chapterTitle={ch.title}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {onRoster.length > 0 || wholeCrew ? (
            <section className="mt-10 border-t border-paper-deep pt-8">
              <h2 className="font-sans text-[0.68rem] tracking-[0.22em] text-feather uppercase">
                On the roster
              </h2>
              <ul className="mt-3 space-y-2">
                {wholeCrew ? (
                  <li>
                    <Link
                      to="/crew"
                      className="inline-flex min-h-11 items-baseline gap-2 font-display text-xl text-ink hover:text-brass-dim"
                    >
                      Nine strangers
                    </Link>
                  </li>
                ) : null}
                {onRoster.map((m) => (
                  <li key={m.id}>
                    <Link
                      to="/crew/$id"
                      params={{ id: m.id }}
                      className="inline-flex min-h-11 items-baseline gap-2 font-display text-xl text-ink hover:text-brass-dim"
                    >
                      <span className="font-sans text-[0.68rem] tracking-[0.16em] text-feather uppercase">
                        {m.role}
                      </span>
                      {m.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {alsoMissions.length > 0 || alsoRelated.length > 0 || alsoEntries.length > 0 ? (
            <section className="mt-10 border-t border-paper-deep pt-8">
              <h2 className="font-sans text-[0.68rem] tracking-[0.22em] text-feather uppercase">
                Also
              </h2>
              <ul className="mt-3 space-y-2">
                {alsoMissions.map(({ n, target }) => (
                  <li key={`m-${n}`}>
                    <Link
                      to="/missions"
                      hash={`map-${n}`}
                      className="inline-flex min-h-11 items-baseline gap-2 font-display text-xl text-ink hover:text-brass-dim"
                    >
                      Mission {n} — {target}
                    </Link>
                  </li>
                ))}
                {alsoRelated.map(({ via, photos: ids }) => (
                  <li key={`r-${via}`}>
                    <p className="pt-2 font-sans text-[0.68rem] tracking-[0.16em] text-feather uppercase">
                      More of {via} in the footlocker
                    </p>
                    <ul>
                      {ids.map((id) => (
                        <li key={id}>
                          <Link
                            to="/archive/$id"
                            params={{ id }}
                            className="inline-flex min-h-11 items-baseline gap-2 font-display text-xl text-ink hover:text-brass-dim"
                          >
                            {plateTitle(id)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
                {alsoEntries.map((entry) => (
                  <li key={`b-${entry.id}`}>
                    <Link
                      to="/both-stand"
                      hash={entry.id}
                      className="inline-flex min-h-11 items-baseline gap-2 font-display text-xl text-ink hover:text-brass-dim"
                    >
                      <span className="font-sans text-[0.68rem] tracking-[0.16em] text-feather uppercase">
                        Left standing
                      </span>
                      {entry.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {photo.source ? (
            <section className="mt-10 border-t border-paper-deep pt-8">
              <h2 className="font-sans text-[0.68rem] tracking-[0.22em] text-feather uppercase">
                In the record
              </h2>
              <a
                href={photo.source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center font-sans text-[0.68rem] tracking-[0.16em] text-brass-dim uppercase hover:text-ink"
              >
                {photo.source.label}
              </a>
            </section>
          ) : null}

          {/* A quiet door to the corrections queue: the caption is frozen, and changes only by a correction. */}
          <p className="mt-10 border-t border-paper-deep pt-6">
            <a
              href="/admin/index.html#/collections/corrections/new"
              data-suggest-correction
              className="inline-flex min-h-11 items-center font-sans text-[0.68rem] tracking-[0.16em] text-feather uppercase hover:text-ink"
            >
              Suggest a correction
            </a>
          </p>

          <CiteThis
            credit={cite.credit}
            title={cite.title}
            dated={cite.dated}
            work={cite.work}
            url={cite.url}
            displayUrl={cite.displayUrl}
            shareTitle={`${photo.title} — The Spirit of Martinez`}
          />
        </div>

        <nav className="border-t border-rule bg-ink-soft text-paper">
          <div className="mx-auto grid max-w-3xl gap-0 sm:grid-cols-2">
            {prev ? (
              <Link
                to="/archive/$id"
                params={{ id: prev.id }}
                className="flex min-h-24 flex-col justify-center gap-1 border-b border-rule px-6 py-6 sm:border-r sm:border-b-0"
              >
                <span className="flex items-center gap-2 text-[0.68rem] tracking-[0.16em] text-muted uppercase">
                  <ArrowLeft className="size-3.5" /> Previous
                </span>
                <span className="font-display text-xl text-paper">
                  {String(index).padStart(2, "0")} · {prev.title}
                </span>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}
            {next ? (
              <Link
                to="/archive/$id"
                params={{ id: next.id }}
                className="flex min-h-24 flex-col justify-center gap-1 px-6 py-6 text-right"
              >
                <span className="flex items-center justify-end gap-2 text-[0.68rem] tracking-[0.16em] text-muted uppercase">
                  Next <ArrowRight className="size-3.5" />
                </span>
                <span className="font-display text-xl text-paper">
                  {String(index + 2).padStart(2, "0")} · {next.title}
                </span>
              </Link>
            ) : null}
          </div>
        </nav>
      </article>
    </SiteShell>
  );
}