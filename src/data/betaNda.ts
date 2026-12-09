/**
 * The beta reader agreement. The form shows these clauses and the emails
 * carry the same text, so what a reader signed is what lands in the inbox.
 * Change NDA_VERSION whenever a clause changes.
 */

export const NOVEL = "Where Dust Meets Sky";
export const AUTHOR = "A. J. Calicura";
export const NDA_VERSION = "2026-12-09";

export const ndaTitle = "Beta Reader Confidentiality Agreement";

export const ndaIntro = `This agreement is between ${AUTHOR} (the “Author”) and the person who signs below (the “Reader”). The Author will share an unpublished manuscript of ${NOVEL} so the Reader can give feedback before publication.`;

export const ndaClauses: { heading: string; body: string }[] = [
  {
    heading: "Confidential material",
    body: `“Confidential Material” means the manuscript of ${NOVEL} in any draft or format, together with any notes, outlines, unpublished photographs, letters or archive material the Author shares with it. It does not include anything already public through no fault of the Reader.`,
  },
  {
    heading: "What the Reader agrees to",
    body: "The Reader will keep the Confidential Material private and use it only to read and give feedback to the Author. The Reader will not share, forward, post, publish, sell, print for others or summarise it publicly, and will not upload any part of it to an AI tool, website or online service. The Reader will keep their copy secure and will not make extra copies.",
  },
  {
    heading: "Feedback",
    body: "Feedback is given freely. The Author may use, adapt or ignore any feedback in the book or elsewhere, without payment or credit, though the Author may choose to thank readers in the acknowledgements.",
  },
  {
    heading: "Ownership",
    body: "The Author keeps all rights to the manuscript and the Confidential Material. Nothing in this agreement gives the Reader a licence to it beyond reading it for feedback.",
  },
  {
    heading: "Returning copies",
    body: "When the Author asks, or when the Reader stops taking part, the Reader will delete or destroy every copy of the Confidential Material they hold.",
  },
  {
    heading: "How long it lasts",
    body: `These duties begin when the Reader signs and last until ${NOVEL} is published, or three years from signing if it has not been published by then.`,
  },
  {
    heading: "General",
    body: "This agreement is governed by the laws of the State of California. Either party may end the Reader’s participation at any time; the duties above still apply to material already shared. The Reader’s typed name and agreement below count as their signature.",
  },
];

/** The whole agreement as plain text, for the emails. */
export function ndaPlainText(): string {
  return [
    ndaTitle.toUpperCase(),
    `Version ${NDA_VERSION}`,
    "",
    ndaIntro,
    "",
    ...ndaClauses.map((c, i) => `${i + 1}. ${c.heading}. ${c.body}`),
  ].join("\n");
}
