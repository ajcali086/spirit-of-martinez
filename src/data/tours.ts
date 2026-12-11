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
    target: ['[data-tour="play-from-here"]'],
    label: "Start anywhere",
    title: "Play from any paragraph",
    body: "Tap Play from here under a paragraph, or double-tap the paragraph itself, and the reading starts at that spot.",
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
    target: ['[data-tour="history-link"]', '[data-tour="menu"]'],
    label: "Resume",
    title: "Pick up where you left off",
    body: "The site remembers your place, down to the paragraph. Open The History and press Resume reading. This guide is under Reading guide on every chapter.",
    last: "Start reading",
  },
];
