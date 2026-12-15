import { normalize, queryTerms } from "./normalize.ts";
import type { SearchGroup, SearchGroupId, SearchHit, SearchRecord } from "./types.ts";

export const GROUP_ORDER: { id: SearchGroupId; label: string }[] = [
  { id: "chapters", label: "Chapters" },
  { id: "missions", label: "Missions" },
  { id: "plates", label: "Plates" },
  { id: "crew", label: "Crew" },
  { id: "timeline", label: "Timeline" },
  { id: "bothstand", label: "Both Stand" },
  { id: "sources", label: "Sources" },
];

export const PER_GROUP = 5;
export const MIN_QUERY = 2;

/**
 * Whole-phrase matches rank first; a record that has every word of the query, though not as a
 * phrase, still comes up after them. Groups listed in `expanded` return every match; the rest
 * return the first PER_GROUP.
 */
export function searchRecords(
  records: SearchRecord[],
  raw: string,
  expanded: ReadonlySet<SearchGroupId> = new Set(),
): SearchGroup[] {
  const q = normalize(raw);
  if (q.length < MIN_QUERY) return [];
  const terms = queryTerms(q);
  const hits: SearchHit[] = [];
  for (const record of records) {
    const title = normalize(record.titleText);
    const body = normalize(record.body);
    if (title.includes(q)) hits.push({ ...record, rank: 0 });
    else if (body.includes(q)) hits.push({ ...record, rank: 1 });
    else if (terms.length > 1) {
      const all = (text: string) => terms.every((t) => text.includes(t));
      if (all(title)) hits.push({ ...record, rank: 2 });
      else if (all(`${title} ${body}`)) hits.push({ ...record, rank: all(body) ? 3 : 2 });
    }
  }
  const groups: SearchGroup[] = [];
  for (const group of GROUP_ORDER) {
    const mine = hits
      .filter((h) => h.group === group.id)
      .sort((a, b) => a.rank - b.rank || a.order - b.order);
    if (!mine.length) continue;
    groups.push({
      id: group.id,
      label: group.label,
      total: mine.length,
      hits: expanded.has(group.id) ? mine : mine.slice(0, PER_GROUP),
    });
  }
  return groups;
}

export function flattenHits(groups: SearchGroup[]): SearchHit[] {
  return groups.flatMap((g) => g.hits);
}

export function resultCount(groups: SearchGroup[]): number {
  return groups.reduce((n, g) => n + g.total, 0);
}
