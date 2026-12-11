import type { TourStep } from "@/components/GuideTour";

/**
 * The reading guide's steps. Each names the control it explains by a `data-tour` hook; a step
 * whose control is not on the page is skipped. The copy describes what the site actually does.
 */
export const READING_GUIDE_KEY = "som-reading-guide";

export const readingGuide: TourStep[] = [
  {
    id: "listen",
    target: ['[data-tour="play"]'],
    label: "Listen",
    title: "Every chapter has a reading",
    body: "Press play to hear this chapter read aloud. The voice is synthetic; the Synthetic label beside it explains how it was made.",
    tip: "Keyboard: Space plays and pauses",
  },
  {
    id: "follow",
    target: ['[data-tour="follow"]'],
    label: "Follow",
    title: "The page keeps your place",
    body: "While the reading plays, the line being read is lit and the page scrolls with it. Scroll on your own and following pauses. Tap Follow to catch up.",
    tip: "The player slips away while following. Tap anywhere to bring it back.",
  },
  {
    id: "start-anywhere",
    target: ['[data-tour="section-seek"]'],
    label: "Start anywhere",
    title: "Start from any section",
    body: "Tap any section title, such as this one, and the reading starts there. You can also double-tap any paragraph.",
  },
  {
    id: "text-size",
    target: ['[data-tour="text-size"]'],
    label: "Text size",
    title: "Make the words bigger",
    body: "Step the chapter text from 100% up to 150%. Your size is saved and used on every chapter.",
  },
  {
    id: "hide-player",
    target: ['[data-tour="hide-player"]'],
    label: "Put it away",
    title: "Hide the player",
    body: "Close the player when you want quiet. A small numbered button stays in the corner to bring your chapter back where it stopped.",
    tip: "Keyboard: Esc hides the player",
  },
  {
    id: "resume",
    target: ['[data-tour="nav-chapters"]', '[data-tour="menu"]'],
    label: "Resume",
    title: "Pick up where you left off",
    body: "The site remembers your place, down to the paragraph. Open The History and press Resume reading. This guide is under Reading guide on every chapter.",
    last: "Start reading",
  },
];

export const SITE_TOUR_KEY = "som-site-tour";

/** The whole site, from the start: what each room holds, then where the controls are. */
export const siteTour: TourStep[] = [
  {
    id: "welcome",
    target: [],
    label: "Welcome",
    title: "A family's record, laid out to explore",
    body: "This site is the historical companion to the novel Where Dust Meets Sky: the photographs, records and chapters behind the story of the B-17 Spirit of Martinez and the nine men who flew her. This short tour shows where things are.",
    tip: "Keyboard: arrow keys move through the guide, Esc closes it",
  },
  {
    id: "history",
    target: ['[data-tour="nav-chapters"]'],
    menu: true,
    label: "The History",
    title: "Start here: The History",
    body: "Fifteen chapters, read in order or opened anywhere, each with a reading you can listen to. New to the site? Begin with Chapter 9, Mission One.",
  },
  {
    id: "timeline",
    target: ['[data-tour="nav-timeline"]'],
    menu: true,
    label: "Timeline",
    title: "Timeline",
    body: "A chronology from 1902 to 1959. Each event links to the chapter, mission or record that tells more.",
  },
  {
    id: "missions",
    target: ['[data-tour="nav-missions"]'],
    menu: true,
    label: "Missions",
    title: "Missions",
    body: "All thirty-one sorties: twenty-eight combat missions and three food drops, with the captains' charts, clippings and a map.",
  },
  {
    id: "crew",
    target: ['[data-tour="nav-crew"]'],
    menu: true,
    label: "Crew",
    title: "The crew",
    body: "The nine men of 44-6838: where each came from, what he flew, and what came after.",
  },
  {
    id: "aircraft",
    target: ['[data-tour="nav-aircraft"]'],
    menu: true,
    label: "Aircraft",
    title: "The aircraft",
    body: "The B-17G itself: specifications, service record, the painted nose, and her fate.",
  },
  {
    id: "archive",
    target: ['[data-tour="nav-archive"]'],
    menu: true,
    label: "Archive",
    title: "The archive",
    body: "The family's footlocker: photographs, documents and keepsakes, each with its own page you can share, plus the questions the record leaves open.",
  },
  {
    id: "record",
    target: ['[data-tour="nav-sources"]'],
    menu: true,
    label: "The record",
    title: "Sources and disagreements",
    body: "Sources says where everything came from. Disagreements shows where the records disagree, and why the site states both.",
  },
  {
    id: "search",
    target: ['[data-tour="search"]'],
    label: "Search",
    title: "Search the archive",
    body: "Look up a name, a place, a mission or an object. Results come from across the whole site.",
  },
  {
    id: "music",
    target: ['[data-tour="music"]'],
    label: "Music",
    title: "Music while you browse",
    body: "Skywatch Silence plays from here, and keeps playing as you move between pages.",
  },
  {
    id: "guide",
    target: ['[data-tour="guide-dock"]'],
    label: "Your guide",
    title: "The guide is always here",
    body: "Open this button on any page for a short tour of that page, or to run this tour again.",
    last: "Start exploring",
  },
];

/** Short guides for the main rooms, keyed by path. The chapter reader has its own (readingGuide). */
export const pageGuides: Record<string, TourStep[]> = {
  "/chapters": [
    {
      id: "history-title",
      target: ['[data-tour="page-title"]'],
      label: "The History",
      title: "Fifteen chapters",
      body: "The historical companion to the novel, free to read. Every chapter has a synthetic reading you can listen to as you go.",
    },
    {
      id: "history-continue",
      target: ['[data-tour="continue"]'],
      label: "Continue",
      title: "Pick up where you stopped",
      body: "The site remembers your place in the last chapter you read. This card takes you straight back.",
    },
    {
      id: "history-list",
      target: ['[data-tour="chapter-list"]'],
      label: "Chapters",
      title: "Choose a chapter",
      body: "Read in order, or open any chapter the way a family opens a box. Chapters marked Listen have a reading.",
    },
    {
      id: "history-video",
      target: ['[data-tour="guide-video"]'],
      label: "Video",
      title: "A short video guide",
      body: "Reading the novel alongside the site? This 83-second video shows how the two fit together.",
    },
  ],
  "/timeline": [
    {
      id: "timeline-title",
      target: ['[data-tour="page-title"]'],
      label: "Timeline",
      title: "A chronology, 1902 to 1959",
      body: "Figures someone had a reason to write down, set in the order they happened.",
    },
    {
      id: "timeline-era",
      target: ['[data-tour="timeline-era"]'],
      label: "Eras",
      title: "Grouped by period",
      body: "Each era runs down the page as a line of dated events. Scroll to move forward through time.",
    },
    {
      id: "timeline-read-on",
      target: ['[data-tour="read-on"]'],
      label: "Read on",
      title: "Follow an event further",
      body: "Where an event has more to tell, Read on takes you to the chapter, mission or record behind it.",
    },
  ],
  "/missions": [
    {
      id: "missions-title",
      target: ['[data-tour="page-title"]'],
      label: "Missions",
      title: "Thirty-one sorties",
      body: "Twenty-eight combat missions and three humanitarian food drops over Utrecht.",
    },
    {
      id: "missions-filters",
      target: ['[data-tour="mission-filters"]'],
      label: "Filters",
      title: "Change the view",
      body: "The board opens on the captains' charts. Switch to all thirty-one, just combat, just the food drops, or a map of the targets.",
    },
    {
      id: "missions-list",
      target: ['[data-tour="mission-list"]'],
      label: "Missions",
      title: "Each morning in turn",
      body: "Every mission gives its target, date and notes, and links to the chapter that already tells that morning.",
    },
  ],
  "/crew": [
    {
      id: "crew-title",
      target: ['[data-tour="page-title"]'],
      label: "Crew",
      title: "Nine strangers",
      body: "The crew of 44-6838, from their orders in Tampa to the airfield at Horham.",
    },
    {
      id: "crew-counts",
      target: ['[data-tour="nine-counts"]'],
      label: "Nine counts",
      title: "Nine men, four totals",
      body: "The group's database gives different mission counts for the nine men. This box explains why.",
    },
    {
      id: "crew-member",
      target: ['[data-tour="crew-member"]'],
      label: "Crew record",
      title: "Open a man's record",
      body: "Select a name for his full page: serial number, missions, and what came after the war.",
    },
  ],
  "/aircraft": [
    {
      id: "aircraft-title",
      target: ['[data-tour="page-title"]'],
      label: "Aircraft",
      title: "The Spirit of Martinez",
      body: "B-17G 44-6838, assigned to the 335th Bomb Squadron, 95th Bomb Group, at Horham.",
    },
    {
      id: "aircraft-specs",
      target: ['[data-tour="specs"]'],
      label: "Specifications",
      title: "The aircraft in numbers",
      body: "Type, crew, service and more. Below are photographs of her nose and her crew, and the story of her fate.",
    },
  ],
  "/archive": [
    {
      id: "archive-title",
      target: ['[data-tour="page-title"]'],
      label: "Archive",
      title: "The footlocker",
      body: "What a family kept, and what the paperwork cannot settle.",
    },
    {
      id: "archive-numbers",
      target: ['[data-tour="seven-numbers"]'],
      label: "Seven counts",
      title: "Seven records, seven counts",
      body: "Different documents give different totals for the same flights. Select a number to see which records support it.",
    },
    {
      id: "archive-objects",
      target: ['[data-tour="objects"]'],
      label: "Objects",
      title: "Keepsakes with their own pages",
      body: "Select an object that shows a photograph to open its page.",
    },
    {
      id: "archive-catalog",
      target: ['[data-tour="catalog"]'],
      label: "The plates",
      title: "Every photograph, every object",
      body: "Browse the whole collection here and filter or search it. Each plate has its own address you can share.",
    },
    {
      id: "archive-open",
      target: ['[data-tour="open-questions"]'],
      label: "Open questions",
      title: "Where the record stops",
      body: "Questions the surviving papers cannot answer, stated plainly rather than guessed at.",
    },
  ],
};

/** The guide for a path, if that page has one. */
export function guideForPath(pathname: string): TourStep[] | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return pageGuides[clean] ?? null;
}
