/**
 * Citations that can be checked. Every passage of the book has a key ("chapter#id"), its words as
 * published, the fingerprint of its words as first ingested (src/data/published-text.json), and
 * the evidence and disagreements that bear on it. `verifyQuote` says whether a quote is really in
 * a passage, so a person, or a program quoting the book, can be held to the words.
 *
 * Read-only: nothing here writes to the model.
 */
import { createHash } from "node:crypto";
import { chapters, ingestedChapters } from "@/data/chapters";
import { textKeys } from "@/data/corrections.ts";
import { discrepancies } from "@/data/discrepancies";
import { ingestedPhotos, photos } from "@/data/photos";
import PUBLISHED from "@/data/published-text.json" with { type: "json" };
import { evidence, recordById } from "@/model/index";
import { SITE } from "@/lib/og/pageMeta";

const published = textKeys(chapters, photos);
const ingested = textKeys(ingestedChapters, ingestedPhotos);
const frozenPrints = PUBLISHED as Record<string, string>;

export const fingerprintOf = (text: string) =>
  createHash("sha256").update(text).digest("hex").slice(0, 16);

export type CitedEvidence = {
  id: string;
  type: "supports" | "contradicts" | "qualifies";
  record: { id: string; title: string | null };
  /** What the record says, when the museum holds a copy; otherwise the curator's one line. */
  says: string | null;
  quote: string;
};

export type CitedDisagreement = { id: string; title: string; close: string; url: string };

export type CitedPassage = {
  /** "chapter#id", or "plate:id" for a plate's caption. Stable: frozen IDs. */
  id: string;
  kind: "passage" | "caption";
  chapter: { slug: string; number: number; title: string } | null;
  /** The words as published, with any applied correction. */
  text: string;
  /** Fingerprint of the words as first ingested; the frozen text check holds it. */
  fingerprint: string;
  /** Fingerprint of `text`. Equals `fingerprint` until a correction is applied. */
  current_fingerprint: string;
  corrected: boolean;
  url: string;
  evidence: CitedEvidence[];
  disagreements: CitedDisagreement[];
};

const chapterBySlug = new Map(chapters.map((c) => [c.slug, c]));

/** Register entries that turn on a passage: its own paragraph, or any block of its section. */
function disagreementsFor(key: string): CitedDisagreement[] {
  const [slug, anchor] = key.split("#");
  return discrepancies
    .filter((d) => {
      if (!d.paragraph || d.paragraph.slug !== slug) return false;
      const a = d.paragraph.anchor;
      if (anchor === a || anchor.startsWith(`${a}/`)) return true;
      const section = ingestedChapters
        .find((c) => c.slug === slug)
        ?.sections.find((s) => s.id === a);
      return !!section?.blocks.some((b) => b.type === "p" && b.id === anchor);
    })
    .map((d) => ({
      id: d.id,
      title: d.title,
      close: d.close,
      url: `${SITE}/both-stand#${d.id}`,
    }));
}

function evidenceFor(key: string): CitedEvidence[] {
  const [slug, id] = key.split("#");
  return evidence
    .filter((e) => "passage" in e.claim && e.claim.chapter === slug && e.claim.passage === id)
    .map((e) => ({
      id: e.id,
      type: e.type,
      record: { id: e.record, title: recordById(e.record)?.title ?? null },
      says: e.says ?? e.note ?? null,
      quote: e.claim.quote,
    }));
}

export function getPassage(id: string): CitedPassage | null {
  const text = published.get(id);
  if (text === undefined) return null;
  const first = ingested.get(id) ?? text;
  const isCaption = id.startsWith("plate:");
  const slug = isCaption ? null : id.split("#")[0];
  const chapter = slug ? chapterBySlug.get(slug) : undefined;
  return {
    id,
    kind: isCaption ? "caption" : "passage",
    chapter: chapter ? { slug: chapter.slug, number: chapter.number, title: chapter.title } : null,
    text,
    fingerprint: frozenPrints[id] ?? fingerprintOf(first),
    current_fingerprint: fingerprintOf(text),
    corrected: text !== first,
    url: isCaption
      ? `${SITE}/archive/${id.slice("plate:".length)}`
      : `${SITE}/chapters/${slug}#${encodeURIComponent(id.split("#")[1].split("/")[0])}`,
    evidence: isCaption ? [] : evidenceFor(id),
    disagreements: isCaption ? [] : disagreementsFor(id),
  };
}

export const passageIds = (): string[] => [...published.keys()];

const STOP = new Set(["the", "and", "was", "that", "with", "for", "his", "her", "had", "were", "from", "this", "they", "but", "not", "are", "who", "what", "when", "did", "does", "how"]);
const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .match(/[a-z0-9]+/g) ?? [];

export type SearchHit = { score: number; passage: CitedPassage };

/** Passages that use the most of the query's words; a phrase present in full ranks first. */
export function searchPassages(query: string, limit = 5): SearchHit[] {
  const q = query.trim().toLowerCase();
  const terms = [...new Set(words(q).filter((w) => !STOP.has(w) && w.length > 1))];
  if (!terms.length) return [];
  const hits: { id: string; score: number }[] = [];
  for (const [id, text] of published) {
    const tokens = new Set(words(text));
    let score = terms.filter((t) => tokens.has(t)).length;
    if (score === 0) continue;
    if (q.length > 3 && text.toLowerCase().includes(q)) score += terms.length + 2;
    hits.push({ id, score });
  }
  return hits
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, Math.max(1, Math.min(limit, 20)))
    .map((h) => ({ score: h.score, passage: getPassage(h.id)! }));
}

export type Verdict =
  /** The quote is in the passage, character for character. */
  | "exact"
  /** Same words; only spacing, quote marks or dashes differ. */
  | "close"
  /** In the passage as first ingested, but a later correction changed those words. */
  | "superseded"
  | "not-found"
  | "unknown-passage";

export type Verification = {
  verdict: Verdict;
  passage: string;
  /** Character offsets of the quote in `text`, for "exact". */
  span?: { start: number; end: number };
  fingerprint?: string;
  current_fingerprint?: string;
  url?: string;
};

const flatten = (s: string) =>
  s
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

export function verifyQuote(id: string, quote: string): Verification {
  const p = getPassage(id);
  if (!p) return { verdict: "unknown-passage", passage: id };
  const base = {
    passage: id,
    fingerprint: p.fingerprint,
    current_fingerprint: p.current_fingerprint,
    url: p.url,
  };
  if (!quote.trim()) return { ...base, verdict: "not-found" };
  const at = p.text.indexOf(quote);
  if (at !== -1) return { ...base, verdict: "exact", span: { start: at, end: at + quote.length } };
  if (flatten(p.text).includes(flatten(quote))) return { ...base, verdict: "close" };
  const first = ingested.get(id);
  if (first && p.corrected && flatten(first).includes(flatten(quote)))
    return { ...base, verdict: "superseded" };
  return { ...base, verdict: "not-found" };
}
