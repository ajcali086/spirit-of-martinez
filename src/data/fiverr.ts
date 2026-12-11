/** The curator's Fiverr gigs. Orders, messages and payment all happen on Fiverr. */
export const FIVERR_USER = "acali08";

export const fiverrProfile = `https://www.fiverr.com/${FIVERR_USER}`;
export const fiverrGig = (slug: string) => `https://www.fiverr.com/${FIVERR_USER}/${slug}`;

export type Gig = {
  slug: string;
  icon: "museum" | "tree" | "book";
  title: string;
  line: string;
};

export const gigs: Gig[] = [
  {
    slug: "build-a-digital-museum-website-for-your-family-history",
    icon: "museum",
    title: "A digital museum for your family",
    line: "Chapters, captioned photographs and documents, a timeline and a map: the kind of site you are standing in.",
  },
  {
    slug: "turn-your-family-tree-research-into-a-family-history-website",
    icon: "tree",
    title: "Your family tree, as a website",
    line: "Ancestor profiles, a records gallery, a timeline and a map of the places your family lived, with every fact traced to its source.",
  },
  {
    slug: "build-a-companion-website-for-your-memoir-or-history-book",
    icon: "book",
    title: "A companion site for your book",
    line: "The photographs, documents and stories that did not fit between the covers, with a timeline, narrated excerpts and a reader sign-up.",
  },
];
