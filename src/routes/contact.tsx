import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageHero } from "@/components/PageHero";
import { CONTACT_EMAIL, contactHref } from "@/data/contact";
import { coverPageMeta } from "@/lib/og/cover";

export const Route = createFileRoute("/contact")({
  head: () => coverPageMeta("/contact"),
  component: ContactPage,
});

const reasons: { title: string; body: string; subject: string }[] = [
  {
    title: "Something looks wrong",
    body: "A date, a name, a spelling, a number. Say which chapter or plate, and what the paper in your hands says.",
    subject: "A correction",
  },
  {
    title: "You have something from the 95th Bomb Group",
    body: "A letter, a photograph, a name on the back of a print. This archive began as one family’s footlocker, and it is better with yours beside it.",
    subject: "Something from the 95th",
  },
  {
    title: "Reusing a plate or a passage",
    body: "A talk, a class, an article, a book. Say where it will appear and which plate or passage you mean.",
    subject: "Permission to reuse",
  },
];

function ContactPage() {
  return (
    <SiteShell>
      <PageHero
        kicker="Write to us"
        title="Contact"
        dek="Questions, corrections and family stories are welcome."
        image="/images/footlocker.jpg"
        imageAlt="The locker arranged: B-15 jacket, crew plate, wallet, and gloves"
        compact
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="font-display text-xl leading-relaxed text-paper sm:text-2xl">
          The archive is kept by one descendant, and every message is read by a person.
        </p>
        <p className="mt-6">
          <a
            href={contactHref()}
            className="inline-flex min-h-12 items-center bg-brass px-6 text-sm tracking-[0.12em] break-all text-ink hover:bg-paper"
          >
            {CONTACT_EMAIL}
          </a>
        </p>

        <h2 className="mt-14 kicker">What people write about</h2>
        <ul className="mt-4 divide-y divide-rule border-y border-rule">
          {reasons.map((r) => (
            <li key={r.title} className="py-5">
              <a href={contactHref(r.subject)} className="group block">
                <span className="font-display text-xl text-paper group-hover:text-brass">
                  {r.title}
                </span>
                <span className="mt-1 block leading-relaxed text-fog">{r.body}</span>
              </a>
            </li>
          ))}
          <li className="py-5">
            <Link to="/make-one" className="group block">
              <span className="font-display text-xl text-paper group-hover:text-brass">
                You’d like a site like this for your family
              </span>
              <span className="mt-1 block leading-relaxed text-fog">
                The curator builds them for other families, through Fiverr.
              </span>
            </Link>
          </li>
          <li className="py-5">
            <Link to="/beta" className="group block">
              <span className="font-display text-xl text-paper group-hover:text-brass">
                You’d like to read the novel early
              </span>
              <span className="mt-1 block leading-relaxed text-fog">
                <em>Where Dust Meets Sky</em> has its own page and a short application.
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </SiteShell>
  );
}
