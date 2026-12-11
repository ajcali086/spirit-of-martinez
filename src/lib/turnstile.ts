/** Server side of Cloudflare Turnstile: asks Cloudflare whether a token from the page is genuine. */
export const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(opts: {
  secret: string;
  token: string;
  ip?: string;
  fetchImpl?: typeof fetch;
}): Promise<boolean> {
  if (!opts.token) return false;
  const body = new URLSearchParams({ secret: opts.secret, response: opts.token });
  if (opts.ip && opts.ip !== "unknown") body.set("remoteip", opts.ip);
  try {
    const res = await (opts.fetchImpl ?? fetch)(TURNSTILE_VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return false;
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false; // can't confirm: treat as not verified
  }
}
