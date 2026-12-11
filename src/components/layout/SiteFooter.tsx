import { Link } from "@tanstack/react-router";
import { GraphicAccent } from "@/components/GraphicAccent";
import { nav, record } from "@/data/nav";

export function SiteFooter() {
  return (
    <footer
      id="site-footer"
      className="mt-auto border-t border-rule bg-ink-soft pb-[var(--dock-h,0px)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <GraphicAccent
            name="tally"
            width={1500}
            height={537}
            align="start"
            className="h-12 w-auto max-w-[14rem] sm:h-14"
          />
          <p className="mt-3 text-sm leading-relaxed text-fog">
            Assembled from a family’s collection, the 95th Bomb Group’s crew record, and the
            contemporary press. Where they disagree, the disagreement is stated. A descendant’s
            account of what a family kept.
          </p>
        </div>
        <div className="flex flex-col gap-1 md:items-end">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.72rem] tracking-[0.16em] text-fog uppercase">
            {nav.map((item) => (
              <Link key={item.href} to={item.href} className="min-h-11 py-3 hover:text-brass">
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[0.68rem] tracking-[0.16em] text-muted uppercase">
            <span className="text-brass">{record.label}</span>
            {record.items.map((item) => (
              <Link key={item.href} to={item.href} className="min-h-11 py-3 hover:text-brass">
                {item.label}
              </Link>
            ))}
            <Link to="/contact" className="min-h-11 py-3 text-fog hover:text-brass">
              Contact
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-rule/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-4 sm:px-6">
          <p className="text-[0.7rem] tracking-wide text-fog">
            Martinez, California · 335th Bomb Squadron, 95th Bomb Group · Station 119, Horham
          </p>
          <div className="flex flex-wrap items-center gap-x-6">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("som-open-tour"))}
              className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-fog/70 uppercase hover:text-brass"
            >
              Site guide
            </button>
            <Link
              to="/make-one"
              className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-fog/70 uppercase hover:text-brass"
            >
              Make one for your family
            </Link>
            {/* The curator's workbench (public/admin/, Sveltia CMS): the CMS's whole public surface. */}
            <a
              href="/admin/index.html"
              data-admin
              className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-fog/70 uppercase hover:text-brass"
            >
              Curator sign-in
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
