/** The six rooms a first-time visitor needs. */
export const nav = [
  { href: "/chapters", label: "The History" },
  { href: "/timeline", label: "Timeline" },
  { href: "/missions", label: "Missions" },
  { href: "/crew", label: "Crew" },
  { href: "/aircraft", label: "Aircraft" },
  { href: "/archive", label: "Archive" },
] as const;

/**
 * How the evidence is handled, for the reader who wants to check. Kept out
 * of the main row; the header shows these quietly, the footer and the
 * Sources page list them in full.
 */
export const record = {
  label: "The record",
  items: [
    {
      href: "/sources",
      label: "Sources",
      line: "Who supplied each piece of evidence, and how close they stood to it.",
    },
    {
      href: "/both-stand",
      label: "Disagreements",
      line: "Where the records disagree, and are left in disagreement.",
    },
    {
      href: "/kept",
      label: "The Word ‘Kept’",
      line: "Every sentence in the chapters that uses the word.",
    },
  ],
} as const;

export const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);
