import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { type FormEvent, type ReactNode, useState } from "react";
import { SiteShell } from "@/components/layout/SiteShell";
import { NovelCover } from "@/components/NovelCover";
import { PageHero } from "@/components/PageHero";
import { NDA_VERSION, NOVEL, ndaClauses, ndaIntro, ndaTitle } from "@/data/betaNda";
import {
  applicationSchema,
  connections,
  focuses,
  formats,
  genres,
  timeframes,
  yearly,
} from "@/data/betaQuestions";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { photos } from "@/data/photos";
import { coverPageMeta } from "@/lib/og/cover";
import { BETA_INBOX, submitBetaApplication } from "@/lib/betaApply";

export const Route = createFileRoute("/beta_/apply")({
  head: () => coverPageMeta("/beta/apply"),
  component: ApplyPage,
});

type Errors = Partial<Record<string, string>>;
type State =
  | { at: "form" }
  | { at: "sending" }
  | { at: "sent"; copySent: boolean; email: string }
  | { at: "failed"; error: string };

const today = () =>
  new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

/** Reads the form into the shape the schema expects. */
function read(form: HTMLFormElement) {
  const f = new FormData(form);
  const one = (k: string) => String(f.get(k) ?? "");
  const many = (k: string) => f.getAll(k).map(String);
  return {
    name: one("name"),
    email: one("email"),
    location: one("location"),
    heard: one("heard"),
    connections: many("connections"),
    genres: many("genres"),
    yearly: one("yearly"),
    betaBefore: one("betaBefore"),
    betaDetail: one("betaDetail"),
    format: one("format"),
    focuses: many("focuses"),
    timeframe: one("timeframe"),
    why: one("why"),
    anything: one("anything"),
    signature: one("signature"),
    agree: f.get("agree") === "on",
    ndaVersion: NDA_VERSION,
    website: one("website"),
  };
}

/** The public Turnstile site key; the human check is off until it (and the server secret) are set. */
const SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || "";

function ApplyPage() {
  const send = useServerFn(submitBetaApplication);
  const [state, setState] = useState<State>({ at: "form" });
  const [errors, setErrors] = useState<Errors>({});
  const [betaBefore, setBetaBefore] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [checkDown, setCheckDown] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = applicationSchema.safeParse(read(form));
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0]);
        next[k] ??= issue.message;
      }
      setErrors(next);
      const first = form.querySelector<HTMLElement>(`[data-field="${Object.keys(next)[0]}"]`);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
      return;
    }
    if (SITE_KEY && !token) {
      setState({
        at: "failed",
        error: checkDown
          ? "The security check didn’t load. Reload the page."
          : "One moment, we’re still checking that you’re human. Press “Sign and send” again.",
      });
      return;
    }
    setErrors({});
    setState({ at: "sending" });
    try {
      const res = await send({ data: { ...parsed.data, turnstile: token || undefined } });
      if (res.ok) {
        setState({ at: "sent", copySent: res.copySent, email: parsed.data.email });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else setState({ at: "failed", error: res.error });
    } catch {
      setState({ at: "failed", error: "The form couldn’t send your application." });
    }
    setResetKey((n) => n + 1); // a token works once
  }

  return (
    <SiteShell>
      <PageHero
        kicker="Beta readers"
        title="Apply to read"
        dek={`A short questionnaire and a confidentiality agreement for ${NOVEL}.`}
        image="/images/archive/counter"
        imageAlt={photos.counter.alt}
        compact
      />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        {state.at === "sent" ? (
          <Sent copySent={state.copySent} email={state.email} />
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-14">
            <div className="flex items-start gap-5">
              <NovelCover
                sizes="96px"
                className="w-20 shrink-0 border border-rule shadow-lg shadow-black/40 sm:w-24"
              />
              <p className="leading-relaxed text-fog">
                It takes about ten minutes. Your answers and your signed agreement go straight to{" "}
                {BETA_INBOX}, and you’ll get a copy of the agreement by email.{" "}
                <Link to="/beta" className="text-brass hover:text-paper">
                  About the beta read
                </Link>
              </p>
            </div>

            {/* People never see this; bots fill it. */}
            <div aria-hidden="true" className="hidden">
              <label>
                Website <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <Section n="1" title="About you">
              <Text name="name" label="Full name" autoComplete="name" required errors={errors} />
              <Text
                name="email"
                label="Email"
                type="email"
                autoComplete="email"
                required
                errors={errors}
              />
              <Text
                name="location"
                label="City and state, or country"
                autoComplete="address-level2"
                errors={errors}
              />
              <Text name="heard" label="How did you hear about the novel?" errors={errors} />
            </Section>

            <Section n="2" title="You as a reader">
              <Choices
                name="connections"
                legend="Do any of these connect you to the story?"
                hint="Choose any that apply."
                options={connections}
                errors={errors}
              />
              <Choices
                name="genres"
                legend="What do you usually read?"
                hint="Choose any that apply."
                options={genres}
                errors={errors}
              />
              <Choices
                name="yearly"
                legend="About how many books do you read in a year?"
                options={yearly}
                single
                required
                errors={errors}
              />
              <Choices
                name="betaBefore"
                legend="Have you been a beta reader before?"
                options={["Yes", "No"]}
                single
                required
                errors={errors}
                onPick={setBetaBefore}
              />
              {betaBefore === "Yes" && (
                <Area
                  name="betaDetail"
                  label="Which books, or what kind?"
                  rows={3}
                  errors={errors}
                />
              )}
            </Section>

            <Section n="3" title="The read">
              <Choices
                name="format"
                legend="Which format would you like the manuscript in?"
                options={formats}
                single
                required
                errors={errors}
              />
              <Choices
                name="focuses"
                legend="What kind of feedback would you like to give?"
                hint="Choose at least one."
                options={focuses}
                required
                errors={errors}
              />
              <Choices
                name="timeframe"
                legend="About 106,000 words. How long would you need to read it and send notes?"
                options={timeframes}
                single
                required
                errors={errors}
              />
              <Area
                name="why"
                label="What draws you to the novel?"
                rows={5}
                required
                errors={errors}
              />
              <Area
                name="anything"
                label="Anything else we should know?"
                rows={3}
                errors={errors}
              />
            </Section>

            <Section n="4" title={ndaTitle}>
              <div
                tabIndex={0}
                role="region"
                aria-label={ndaTitle}
                className="max-h-96 overflow-y-auto border border-rule bg-ink-soft p-5 text-[0.95rem] leading-relaxed text-fog"
              >
                <p>{ndaIntro}</p>
                <ol className="mt-4 space-y-3">
                  {ndaClauses.map((c, i) => (
                    <li key={c.heading}>
                      <span className="text-paper">
                        {i + 1}. {c.heading}.
                      </span>{" "}
                      {c.body}
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-sm text-muted">Version {NDA_VERSION}</p>
              </div>

              <Text
                name="signature"
                label="Type your full legal name to sign"
                autoComplete="name"
                required
                errors={errors}
                className="font-display text-xl"
              />
              <div data-field="agree">
                <label className="flex min-h-11 cursor-pointer items-start gap-3 leading-relaxed text-paper">
                  <input
                    type="checkbox"
                    name="agree"
                    className="mt-1 size-5 shrink-0 accent-brass"
                    aria-invalid={!!errors.agree}
                  />
                  <span>
                    I have read the agreement above and I agree to it. My typed name is my
                    signature.
                  </span>
                </label>
                <Err msg={errors.agree} />
              </div>
              <p className="text-sm text-muted">Date: {today()}</p>
            </Section>

            {state.at === "failed" && (
              <p role="alert" className="border-l-2 border-red-400 pl-4 leading-relaxed text-paper">
                {state.error} If it keeps happening, email{" "}
                <a href={`mailto:${BETA_INBOX}`} className="text-brass hover:text-paper">
                  {BETA_INBOX}
                </a>
                .
              </p>
            )}
            {Object.keys(errors).length > 0 && (
              <p role="alert" className="text-sm text-red-300">
                Some answers need a look. They’re marked above.
              </p>
            )}

            {SITE_KEY ? (
              <TurnstileWidget
                siteKey={SITE_KEY}
                onToken={setToken}
                onUnavailable={() => setCheckDown(true)}
                resetKey={resetKey}
              />
            ) : null}

            <button
              type="submit"
              disabled={state.at === "sending"}
              className="inline-flex min-h-11 items-center bg-brass px-8 text-[0.75rem] tracking-[0.16em] text-ink uppercase hover:bg-paper disabled:opacity-60"
            >
              {state.at === "sending" ? "Sending…" : "Sign and send"}
            </button>
          </form>
        )}
      </div>
    </SiteShell>
  );
}

function Sent({ copySent, email }: { copySent: boolean; email: string }) {
  return (
    <div role="status" className="space-y-5">
      <h2 className="font-display text-3xl text-paper">Thank you.</h2>
      <p className="leading-relaxed text-fog">
        Your answers and signed agreement have been sent.{" "}
        {copySent
          ? `A copy of the agreement is on its way to ${email}.`
          : `If you’d like a copy of the agreement, write to ${BETA_INBOX}.`}{" "}
        Copies of the manuscript go out as the edition comes together.
      </p>
      <Link
        to="/beta"
        className="inline-flex min-h-11 items-center border border-brass px-6 text-[0.75rem] tracking-[0.16em] text-brass uppercase hover:bg-brass hover:text-ink"
      >
        Back to the beta page
      </Link>
    </div>
  );
}

/* ---------- small form pieces ---------- */

const labelCls = "block text-[0.7rem] tracking-[0.14em] text-brass uppercase";
const fieldCls =
  "mt-2 block w-full border border-rule bg-ink-soft px-3 py-2.5 text-paper outline-none focus:border-brass aria-[invalid=true]:border-red-400";

function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-7">
      <legend className="mb-6 flex w-full items-baseline gap-3 border-b border-rule pb-3">
        <span className="font-display text-lg text-brass">{n}</span>
        <span className="font-display text-2xl text-paper">{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

function Err({ msg }: { msg?: string }) {
  return msg ? <p className="mt-2 text-sm text-red-300">{msg}</p> : null;
}

function Req() {
  return (
    <span className="text-fog normal-case" aria-hidden="true">
      {" "}
      *
    </span>
  );
}

function Text({
  name,
  label,
  type = "text",
  autoComplete,
  required,
  errors,
  className = "",
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  errors: Errors;
  className?: string;
}) {
  return (
    <div data-field={name}>
      <label htmlFor={name} className={labelCls}>
        {label}
        {required && <Req />}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={!!errors[name]}
        className={`${fieldCls} min-h-11 ${className}`}
      />
      <Err msg={errors[name]} />
    </div>
  );
}

function Area({
  name,
  label,
  rows,
  required,
  errors,
}: {
  name: string;
  label: string;
  rows: number;
  required?: boolean;
  errors: Errors;
}) {
  return (
    <div data-field={name}>
      <label htmlFor={name} className={labelCls}>
        {label}
        {required && <Req />}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        required={required}
        aria-invalid={!!errors[name]}
        className={`${fieldCls} leading-relaxed`}
      />
      <Err msg={errors[name]} />
    </div>
  );
}

function Choices({
  name,
  legend,
  hint,
  options,
  single,
  required,
  errors,
  onPick,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: readonly string[];
  single?: boolean;
  required?: boolean;
  errors: Errors;
  onPick?: (v: string) => void;
}) {
  return (
    <fieldset data-field={name} aria-invalid={!!errors[name]}>
      <legend className={labelCls}>
        {legend}
        {required && <Req />}
      </legend>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
        {options.map((o) => (
          <label
            key={o}
            className="flex min-h-11 cursor-pointer items-center gap-3 leading-snug text-fog hover:text-paper"
          >
            <input
              type={single ? "radio" : "checkbox"}
              name={name}
              value={o}
              onChange={onPick ? (e) => onPick(e.currentTarget.value) : undefined}
              className="size-5 shrink-0 accent-brass"
            />
            {o}
          </label>
        ))}
      </div>
      <Err msg={errors[name]} />
    </fieldset>
  );
}
