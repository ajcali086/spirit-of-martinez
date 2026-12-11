import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/SiteShell";
import { PhotoPlate } from "@/components/PhotoPlate";
import {
  BGDB_CREW_URL,
  bgdbMissionUrl,
  eighthMissionUrl,
  hasCaptainsChart,
  missionChapter,
  missionPeople,
  missions,
  parseMissionsHash,
} from "@/data/missions";
import { photosForMission, plateTitle } from "@/data/connections";
import { cn } from "@/lib/utils";
import { coverPageMeta } from "@/lib/og/cover";
import { GraphicAccent } from "@/components/GraphicAccent";
import { MissionMap } from "@/components/MissionMap";
import { SIZES, webpSrcSet } from "@/lib/srcset";

export const Route = createFileRoute("/missions")({
  head: () => coverPageMeta("/missions"),
  component: MissionsPage,
});

function MissionsPage() {
  const hash = useRouterState({ select: (s) => s.location.hash });
  const [filter, setFilter] = useState<"charts" | "all" | "combat" | "humanitarian" | "map">("charts");
  const list = useMemo(() => {
    if (filter === "charts") return missions.filter(hasCaptainsChart);
    if (filter === "all" || filter === "map") return missions;
    return missions.filter((m) => m.kind === filter);
  }, [filter]);

  useEffect(() => {
    const parsed = parseMissionsHash(hash);
    if (!parsed) return;
    if (parsed.view === "map") {
      setFilter("map");
      return;
    }
    if (parsed.number >= 29) setFilter("humanitarian");
    else if (parsed.number > 14) setFilter("all");
    requestAnimationFrame(() => {
      document.getElementById(`m-${parsed.number}`)?.scrollIntoView({ block: "center" });
    });
  }, [hash]);

  return (
    <SiteShell>
      <section className="relative overflow-hidden border-b border-rule">
        <picture>
          <source
            srcSet={
              webpSrcSet(
                filter === "humanitarian"
                  ? "/images/chowhound-banner.jpg"
                  : "/images/missions-banner.jpg",
              ) ??
              (filter === "humanitarian"
                ? "/images/chowhound-banner.webp"
                : "/images/missions-banner.webp")
            }
            type="image/webp"
            sizes={SIZES.banner}
          />
          <img
            src={
              filter === "humanitarian"
                ? "/images/chowhound-banner.jpg"
                : "/images/missions-banner.jpg"
            }
            alt={
              filter === "humanitarian"
                ? "A modern composite of the food drops: the mill at Utrecht, bomb bay doors open, a ration crate, food for liberated peoples"
                : "A modern composite of the tour: pay card, evasion pamphlet, a captains’ chart to Bamberg, a B-17, a Reichsbank note, the Lucky Bastard Club cartoon"
            }
            width={1500}
            height={599}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            sizes={SIZES.banner}
            className="h-72 w-full bg-ink-mid object-cover object-center sm:h-auto sm:object-contain"
          />
        </picture>
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-ink/15" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-4 pb-6 pt-16 sm:px-6 sm:pb-10">
          <p className="kicker">The board</p>
          <h1 data-tour="page-title" className="mt-2 font-display text-3xl leading-[1.05] font-semibold text-paper sm:mt-3 sm:text-5xl md:text-6xl">
            Thirty-one sorties
          </h1>
          <p className="mt-3 max-w-2xl font-display text-base leading-relaxed text-fog sm:mt-4 sm:text-xl">
            Twenty-eight combat missions, three humanitarian drops. Joyce numbered
            the scrapbook to twenty-eight. The food carries no number at all.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {filter !== "map" ? (
          <GraphicAccent
            name="ship"
            width={1500}
            height={503}
            className="mb-10 h-24 w-auto max-w-full sm:h-32"
          />
        ) : null}
        <div data-tour="mission-filters" className="flex flex-wrap gap-2">
          {(
            [
              ["charts", "Captains’ charts"],
              ["all", "All 31"],
              ["combat", "Combat"],
              ["humanitarian", "Food drops"],
              ["map", "Map"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={cn(
                "min-h-11 px-4 text-[0.72rem] tracking-[0.16em] uppercase transition-colors",
                filter === id
                  ? "bg-brass text-ink"
                  : "border border-rule text-fog hover:text-paper",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {filter !== "map" ? (
          <>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Fourteen captains’ charts survive in the locker, missions one through
          fourteen without a gap. The list opens on those. The rest of the tour
          is in the crew record. Each combat sortie links to two modern
          compilations: the 95th Bomb Group database, and the Eighth Air Force
          day page in the Imperial War Museums American Archive. Neither is a
          wartime paper issued at Horham. The three food drops have no matching
          8th AF day page. The crew listing in the group database is titled{" "}
          <a
            href={BGDB_CREW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brass underline-offset-4 hover:text-paper hover:underline"
          >
            F.J. Calicura, 31
          </a>
          . That figure belongs among the{" "}
          <Link
            to="/archive"
            hash="seven-numbers"
            className="text-brass underline-offset-4 hover:text-paper hover:underline"
          >
            seven counts
          </Link>
          . Each morning also opens the chapter that already tells it.
        </p>

        <PhotoPlate id="chart7" className="mt-10" />
          </>
        ) : null}

        {filter === "map" ? (
          <MissionMap />
        ) : (
        <ol data-tour="mission-list" className="mt-8 divide-y divide-rule border-y border-rule">
          {list.map((m) => {
            const chapter = missionChapter(m);
            const people = missionPeople(m);
            return (
              <li
                key={`${m.number}-${m.date}`}
                id={`m-${m.number}`}
                className="grid scroll-mt-28 gap-3 py-6 sm:grid-cols-[4.5rem_1fr_11rem] sm:gap-6"
              >
                <p
                  className={
                    m.kind === "humanitarian"
                      ? "font-display text-lg tracking-widest text-brass uppercase"
                      : "font-display text-3xl text-brass"
                  }
                >
                  {m.kind === "humanitarian" ? "Food" : String(m.number).padStart(2, "0")}
                </p>
                <div>
                  <h2 className="font-display text-2xl text-paper">{m.target}</h2>
                  <p className="mt-1 text-[0.72rem] tracking-[0.12em] text-muted uppercase">
                    {m.dateLabel}
                    {m.kind === "humanitarian" ? " · Humanitarian" : ""}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-fog">{m.notes}</p>
                  {m.clipping ? (
                    <p className="mt-2 font-display text-sm text-brass italic">
                      “{m.clipping}”
                    </p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap items-center gap-x-5">
                    <Link
                      to="/chapters/$slug"
                      params={{ slug: chapter.slug }}
                      hash={chapter.hash}
                      className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-brass uppercase hover:text-paper"
                    >
                      {chapter.label}
                    </Link>
                    <Link
                      to="/missions"
                      hash={`map-${m.number}`}
                      className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-brass uppercase hover:text-paper"
                    >
                      Map
                    </Link>
                    <Link
                      to="/aircraft"
                      className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-brass uppercase hover:text-paper"
                    >
                      The aircraft
                    </Link>
                    {photosForMission(m.number).map((id) => (
                      <Link
                        key={id}
                        to="/archive/$id"
                        params={{ id }}
                        className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-brass uppercase hover:text-paper"
                      >
                        {plateTitle(id)}
                      </Link>
                    ))}
                    {people.map((p) => (
                      <Link
                        key={p.id}
                        to="/crew/$id"
                        params={{ id: p.id }}
                        className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-brass uppercase hover:text-paper"
                      >
                        {p.name}
                      </Link>
                    ))}
                    <a
                      href={bgdbMissionUrl(m.record)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-brass uppercase hover:text-paper"
                    >
                      95th Bomb Group database
                    </a>
                    {m.eighth && m.eighthSlug ? (
                      <a
                        href={eighthMissionUrl(m.eighthSlug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center text-[0.68rem] tracking-[0.16em] text-brass uppercase hover:text-paper"
                      >
                        8th Air Force mission {m.eighth}
                      </a>
                    ) : null}
                  </div>
                </div>
                <p className="text-sm leading-snug text-muted sm:text-right">
                  <Link
                    to="/aircraft"
                    className="hover:text-brass"
                  >
                    {m.aircraft}
                  </Link>
                </p>
              </li>
            );
          })}
        </ol>
        )}
      </div>
    </SiteShell>
  );
}