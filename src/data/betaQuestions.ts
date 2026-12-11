import { z } from "zod";
import { configureZod } from "@/lib/zodConfig";

configureZod();

/** The beta reader questionnaire: choices, and the schema the server checks. */

export const connections = [
  "Martinez or Contra Costa County",
  "Italian-American family",
  "A family who served in WWII",
  "Aviation or the Eighth Air Force",
  "I read a lot of WWII history",
  "None of these",
] as const;

export const genres = [
  "Historical fiction",
  "Literary fiction",
  "Family sagas",
  "Military history",
  "Memoir and biography",
  "Mystery and thrillers",
  "Romance",
  "Other",
] as const;

export const yearly = ["Fewer than 6", "6 to 12", "13 to 30", "More than 30"] as const;

export const formats = ["PDF", "EPUB (ebook)", "Kindle", "Word document", "Printed copy"] as const;

export const focuses = [
  "Story and plot",
  "Characters",
  "Pacing",
  "Historical accuracy",
  "Setting and place",
  "Line-level notes (typos, wording)",
] as const;

export const timeframes = ["Within 4 weeks", "4 to 8 weeks", "8 weeks or more"] as const;

const text = (max: number) => z.string().trim().max(max);

export const applicationSchema = z.object({
  name: text(120).min(2, "Please enter your name."),
  email: z.string().trim().max(200).email("Please enter a valid email."),
  location: text(120),
  heard: text(300),
  connections: z.array(z.enum(connections)).max(connections.length),
  genres: z.array(z.enum(genres)).max(genres.length),
  yearly: z.enum(yearly, { message: "Please choose how many books you read." }),
  betaBefore: z.enum(["Yes", "No"], { message: "Please say whether you have beta read before." }),
  betaDetail: text(1000),
  format: z.enum(formats, { message: "Please choose a format." }),
  focuses: z.array(z.enum(focuses)).min(1, "Choose at least one kind of feedback."),
  timeframe: z.enum(timeframes, { message: "Please choose a timeframe." }),
  why: text(3000).min(10, "Tell us a little about what draws you to the novel."),
  anything: text(3000),
  signature: text(120).min(2, "Type your full legal name to sign."),
  agree: z.literal(true, { message: "You must agree to the confidentiality agreement." }),
  ndaVersion: text(40),
  /** Hidden field; people leave it empty, bots tend to fill it. */
  website: text(200),
  /** Cloudflare Turnstile's one-use token, when the human check is switched on. */
  turnstile: z.string().max(4096).optional(),
});

export type Application = z.infer<typeof applicationSchema>;
