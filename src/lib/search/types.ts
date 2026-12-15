export type SearchGroupId =
  | "chapters"
  | "missions"
  | "plates"
  | "crew"
  | "timeline"
  | "bothstand"
  | "sources";

export type SearchRecord = {
  group: SearchGroupId;
  /** Catalog order. Lower sorts first inside a rank. */
  order: number;
  /** Small-caps line. "Chapter 09". */
  type: string;
  title: string;
  /** Title, caption, kicker — outranks body. */
  titleText: string;
  body: string;
  href: string;
  /** Deep-link chip, without the pilcrow or hash mark. "9.1", "m-1". */
  chip?: string;
};

export type SearchHit = SearchRecord & {
  /** 0 phrase in title, 1 phrase in body, 2 every word in title, 3 every word in body. */
  rank: 0 | 1 | 2 | 3;
};

export type SearchGroup = {
  id: SearchGroupId;
  label: string;
  /** Every match in the group. */
  total: number;
  /** The matches shown: the first few, or all when the group is expanded. */
  hits: SearchHit[];
};
