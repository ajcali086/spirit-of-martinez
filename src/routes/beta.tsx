import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/SiteShell";
import { GuideVideo } from "@/components/GuideVideo";
import { NovelCover } from "@/components/NovelCover";
import { NOVEL_BLURB, NOVEL_TAGLINE } from "@/data/novelBlurb";
import { PageHero } from "@/components/PageHero";
import { counts } from "@/data/archive";
import { chapters } from "@/data/chapters";
import { missions } from "@/data/missions";
import { photoList, photos } from "@/data/photos";
import type { PhotoId } from "@/data/types";
import { coverPageMeta } from "@/lib/og/cover";
import { webpSrcSet } from "@/lib/srcset";

export const Route = createFileRoute("/beta")({
  head: () => coverPageMeta("/beta"),
  component: BetaPage,
});

const NOVEL = "Where Dust Meets Sky";
const EMAIL = "beta@spiritofmartinez.com";

const duties = [
  "Read an advance copy, about 106,000 words.",
  "Share honest, constructive feedback.",
  "Comment on story, characters, pacing and historical clarity.",
];

/** The three plates the flyer shows, each under its own archive title. */
const plates: PhotoId[] = ["crew", "counter", "nose"];

const combat = missions.filter((m) => m.kind === "combat").length;
const food = missions.length - combat;
const pictures = photoList.filter((p) => p.kind === "photograph").length;
const objects = photoList.length - pictures;
const readings = chapters.filter((c) => c.audio).length;

const rooms: { to: string; title: string; body: string }[] = [
  {
    to: "/aircraft",
    title: "The aircraft",
    body: "The Spirit of Martinez, B-17G 44-6838, and her service record.",
  },
  {
    to: "/crew",
    title: "The crew",
    body: "Nine men, their training, and their combat service in the Eighth Air Force.",
  },
  {
    to: "/missions",
    title: "The missions",
    body: `${combat} combat missions over Germany and ${food} food drops over Utrecht.`,
  },
  {
    to: "/archive",
    title: "The archive",
    body: `${pictures} photographs and ${objects} objects from the Calicura family collection.`,
  },
  {
    to: "/chapters",
    title: "The history",
    body: `The novel’s historical companion, free to read: ${chapters.length} chapters, ${readings} with a reading, and a chronology on the timeline.`,
  },
];

const method = [
  "The family collection: photographs, letters, objects.",
  "Institutional military records.",
  "Contemporary newspapers.",
  "The captains’ mission charts.",
];

function BetaPage() {
  return (
    <SiteShell>
      <PageHero
        kicker="Beta readers wanted"
        title={NOVEL}
        dek="A novel by A. J. Calicura. Read it before publication."
        image="/images/archive/crew"
        imageAlt={photos.crew.alt}
        compact
      />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col items-start gap-8 sm:flex-row sm:gap-10">
          <div className="mx-auto w-3/5 max-w-[14rem] shrink-0 sm:mx-0 sm:w-56">
            <NovelCover
              sizes="(min-width: 640px) 224px, 60vw"
              className="block w-full border border-rule shadow-2xl shadow-black/50"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display text-xl leading-relaxed text-paper sm:text-2xl">
              {NOVEL_TAGLINE}
            </p>
            <p className="mt-5 leading-relaxed text-fog">
              Help shape the final edition of <em>{NOVEL}</em>, a historical novel of an Italian
              immigrant family, the Spirit of Martinez, and a community in wartime. This site is its
              historical companion: the records, photographs and chapters the novel grew from.
            </p>
          </div>
        </div>

        <div className="mt-12 space-y-5 border-t border-rule pt-10">
          <h2 className="kicker">About the novel</h2>
          {NOVEL_BLURB.map((para) => (
            <p key={para.slice(0, 24)} className="leading-relaxed text-fog">
              {para}
            </p>
          ))}
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {plates.map((id) => {
            const p = photos[id];
            return (
              <li key={id}>
                <Link
                  to="/archive/$id"
                  params={{ id }}
                  className="group block outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
                >
                  <img
                    src={`${p.src}.jpg`}
                    srcSet={webpSrcSet(p.src)}
                    sizes="(min-width: 640px) 240px, 100vw"
                    alt={p.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full bg-ink-mid object-cover transition-opacity group-hover:opacity-80"
                  />
                  <span className="mt-2 block text-[0.7rem] tracking-[0.14em] text-brass uppercase group-hover:text-paper">
                    {p.title}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <GuideVideo className="mt-12" heading="How to read it alongside the site" />
      </div>

      <section className="border-y border-rule bg-ink-soft">
        <div className="mx-auto grid max-w-3xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 sm:py-16">
          <div>
            <h2 className="kicker">What beta readers do</h2>
            <ul className="mt-4 space-y-3">
              {duties.map((d) => (
                <li key={d} className="border-l-2 border-brass pl-4 leading-relaxed text-fog">
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="kicker">Applications open</h2>
            <p className="mt-4 leading-relaxed text-fog">
              A short questionnaire and a confidentiality agreement, signed online. Copies go out as
              the edition comes together.
            </p>
            <Link
              to="/beta/apply"
              className="mt-6 inline-flex min-h-11 items-center bg-brass px-6 text-[0.75rem] tracking-[0.16em] text-ink uppercase hover:bg-paper"
            >
              Apply to read
            </Link>
            <p className="mt-3 text-sm text-muted">
              Questions?{" "}
              <a href={`mailto:${EMAIL}`} className="text-brass hover:text-paper">
                {EMAIL}
              </a>
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="kicker">Explore the archive</h2>
        <ul className="mt-4 divide-y divide-rule border-y border-rule">
          {rooms.map((r) => (
            <li key={r.to}>
              <Link to={r.to} className="group block py-4">
                <span className="font-display text-xl text-paper group-hover:text-brass">
                  {r.title}
                </span>
                <span className="mt-1 block leading-relaxed text-fog">{r.body}</span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="mt-14 kicker">Seven records. Seven different counts.</h2>
        <dl className="mt-4 grid grid-cols-2 gap-px border border-rule bg-rule sm:grid-cols-4">
          {counts.map((c, i) => (
            <div
              key={c.label}
              // Seven counts: the last takes the cell an even grid would leave empty.
              className={`bg-ink p-4 ${i === counts.length - 1 ? "col-span-2" : ""}`}
            >
              <dt className="font-display text-3xl text-paper">{c.figure}</dt>
              <dd className="mt-1 text-sm leading-snug text-fog">{c.label}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">
          Different records, different counts.{" "}
          <Link to="/both-stand" className="text-brass hover:text-paper">
            The archive shows why.
          </Link>
        </p>

        <h2 className="mt-14 kicker">How the record is built</h2>
        <ul className="mt-4 space-y-2">
          {method.map((m) => (
            <li key={m} className="leading-relaxed text-fog">
              {m}
            </li>
          ))}
        </ul>
        <p className="mt-4 font-display text-lg text-paper">
          Disagreements are stated. Inferences are labelled. Gaps remain open.{" "}
          <Link to="/sources" className="text-base text-brass hover:text-paper">
            A note on sources
          </Link>
        </p>
      </div>

      <section className="border-t border-rule bg-paper text-ink">
        <figure className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <blockquote className="font-display text-xl leading-relaxed sm:text-2xl">
            “For twenty-eight missions Frank had carried iron over Europe. The last thing the Spirit
            of Martinez put out over enemy ground was food.”
          </blockquote>
          <figcaption className="mt-4 text-[0.7rem] tracking-[0.16em] uppercase">
            {NOVEL}, Prologue
          </figcaption>
        </figure>
      </section>
    </SiteShell>
  );
}
