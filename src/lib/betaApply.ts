import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { NDA_VERSION, NOVEL, ndaPlainText, ndaTitle } from "@/data/betaNda";
import { type Application, applicationSchema } from "@/data/betaQuestions";
import { createLimiter, waitPhrase } from "@/lib/rateLimit";
import { verifyTurnstile } from "@/lib/turnstile";

export const BETA_INBOX = "beta@spiritofmartinez.com";

export type ApplyResult = { ok: true; copySent: boolean } | { ok: false; error: string };

/** Five applications an hour from one address; a looser cap across everyone as a flood guard. */
const perAddress = createLimiter({ limit: 5, windowMs: 60 * 60 * 1000 });
const everyone = createLimiter({ limit: 60, windowMs: 60 * 60 * 1000, maxKeys: 1 });
let honeypotHits = 0;

/**
 * Sends a beta reader's questionnaire and signed agreement to the beta inbox
 * through Resend, and a copy of the signed agreement to the reader.
 * Needs RESEND_API_KEY in the Vercel project; BETA_FROM and BETA_TO override
 * the sender and the inbox.
 */
export const submitBetaApplication = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => applicationSchema.parse(data))
  .handler(async ({ data }): Promise<ApplyResult> => {
    const ip = safe(() => getRequestIP({ xForwardedFor: true })) ?? "unknown";

    // Every attempt counts, bots included, before anything is sent.
    const own = ip === "unknown" ? ({ ok: true } as const) : perAddress.check(ip);
    const all = everyone.check("all");
    if (!own.ok || !all.ok) {
      const wait = !own.ok ? own.retryAfterMs : !all.ok ? all.retryAfterMs : 0;
      console.warn(`beta apply: rate limited (${!own.ok ? "address" : "flood guard"})`);
      return {
        ok: false,
        error: `Too many applications from this connection just now; try again in ${waitPhrase(wait)}.`,
      };
    }

    // A filled hidden field means a bot. Say yes and send nothing, but keep count.
    if (data.website) {
      honeypotHits += 1;
      console.warn(`beta apply: honeypot tripped (${honeypotHits} on this instance)`);
      return { ok: true, copySent: false };
    }

    // The human check is on once TURNSTILE_SECRET_KEY is set (with the site key on the page).
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (turnstileSecret) {
      const human = await verifyTurnstile({
        secret: turnstileSecret,
        token: data.turnstile ?? "",
        ip,
      });
      if (!human) {
        console.warn("beta apply: human check failed");
        return {
          ok: false,
          error: "We couldn’t confirm you’re human. Reload the page and try again.",
        };
      }
    }

    const key = process.env.RESEND_API_KEY;
    if (!key) {
      console.error("beta apply: RESEND_API_KEY is not set");
      return { ok: false, error: "The form can’t send right now." };
    }
    const inbox = process.env.BETA_TO || BETA_INBOX;
    const from = process.env.BETA_FROM || `${NOVEL} <${BETA_INBOX}>`;

    const signedAt = new Date().toISOString();
    const signed: Signed = {
      at: signedAt,
      ip,
      agent: safe(() => getRequestHeader("user-agent")) ?? "unknown",
    };

    const first = await send(key, {
      from,
      to: [inbox],
      reply_to: data.email,
      subject: `Beta reader: ${data.name} (${NOVEL})`,
      text: inboxText(data, signed),
      html: inboxHtml(data, signed),
    });
    if (!first) return { ok: false, error: "The form couldn’t send your application." };

    const copySent = await send(key, {
      from,
      to: [data.email],
      reply_to: inbox,
      subject: `Your signed agreement · ${NOVEL}`,
      text: copyText(data, signed),
      html: copyHtml(data, signed),
    });
    return { ok: true, copySent };
  });

type Signed = { at: string; ip: string; agent: string };

function safe<T>(f: () => T | undefined): T | undefined {
  try {
    return f();
  } catch {
    return undefined;
  }
}

async function send(key: string, body: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error("beta apply: Resend", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("beta apply: Resend unreachable", e);
    return false;
  }
}

/* ---------- email bodies ---------- */

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const list = (xs: readonly string[]) => (xs.length ? xs.join(", ") : "—");
const or = (s: string) => s || "—";

function answers(a: Application): [string, string][] {
  return [
    ["Name", a.name],
    ["Email", a.email],
    ["Location", or(a.location)],
    ["How they heard", or(a.heard)],
    ["Connections", list(a.connections)],
    ["Usually reads", list(a.genres)],
    ["Books a year", a.yearly],
    ["Beta read before", a.betaBefore + (a.betaDetail ? ` — ${a.betaDetail}` : "")],
    ["Preferred format", a.format],
    ["Feedback they’ll give", list(a.focuses)],
    ["Time to read", a.timeframe],
    ["What draws them", a.why],
    ["Anything else", or(a.anything)],
  ];
}

function signature(a: Application, s: Signed): [string, string][] {
  return [
    ["Signed by", a.signature],
    ["Agreed", "Yes, by ticking “I agree”"],
    ["Signed at", s.at],
    ["Agreement version", NDA_VERSION],
    ["IP address", s.ip],
    ["Browser", s.agent],
  ];
}

const rowsText = (rows: [string, string][]) => rows.map(([k, v]) => `${k}: ${v}`).join("\n");

const rowsHtml = (rows: [string, string][]) =>
  `<table cellpadding="6" style="border-collapse:collapse;font:14px/1.5 Georgia,serif">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="vertical-align:top;color:#7a6a4f;white-space:nowrap">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;

const ndaHtml = () =>
  `<div style="font:13px/1.55 Georgia,serif;color:#333;border-top:1px solid #ccc;margin-top:24px;padding-top:12px;white-space:pre-wrap">${esc(ndaPlainText())}</div>`;

function inboxText(a: Application, s: Signed) {
  return [
    `New beta reader application for ${NOVEL}.`,
    "",
    "QUESTIONNAIRE",
    rowsText(answers(a)),
    "",
    "SIGNATURE",
    rowsText(signature(a, s)),
    "",
    ndaPlainText(),
  ].join("\n");
}

function inboxHtml(a: Application, s: Signed) {
  return `<h2 style="font:20px Georgia,serif">Beta reader application · ${esc(NOVEL)}</h2>
<h3 style="font:15px Georgia,serif;margin-top:20px">Questionnaire</h3>${rowsHtml(answers(a))}
<h3 style="font:15px Georgia,serif;margin-top:20px">${esc(ndaTitle)} — signature</h3>${rowsHtml(signature(a, s))}
${ndaHtml()}`;
}

function copyText(a: Application, s: Signed) {
  return [
    `Dear ${a.name},`,
    "",
    `Thank you for applying to read ${NOVEL} before publication. This is your copy of the confidentiality agreement you signed. Keep it for your records; you don't need to do anything with it.`,
    "",
    rowsText(signature(a, s).slice(0, 4)),
    "",
    ndaPlainText(),
    "",
    `Questions? Reply to this email or write to ${BETA_INBOX}.`,
  ].join("\n");
}

function copyHtml(a: Application, s: Signed) {
  return `<p style="font:15px/1.6 Georgia,serif">Dear ${esc(a.name)},</p>
<p style="font:15px/1.6 Georgia,serif">Thank you for applying to read <em>${esc(NOVEL)}</em> before publication. This is your copy of the confidentiality agreement you signed. Keep it for your records; you don’t need to do anything with it.</p>
${rowsHtml(signature(a, s).slice(0, 4))}
${ndaHtml()}
<p style="font:14px/1.6 Georgia,serif;margin-top:20px">Questions? Reply to this email or write to ${BETA_INBOX}.</p>`;
}
