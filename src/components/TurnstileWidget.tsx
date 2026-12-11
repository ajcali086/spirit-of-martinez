import { useEffect, useRef } from "react";

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let loading: Promise<Turnstile> | null = null;

function load(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error("no widget"));
    s.onerror = () => {
      loading = null;
      reject(new Error("blocked"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Cloudflare Turnstile, in its quiet mode: nothing shows unless Cloudflare needs more proof.
 * `onToken` gets a one-use token, or "" when it expires or the check cannot run. Bump `resetKey`
 * after each submit to fetch a fresh token.
 */
export function TurnstileWidget({
  siteKey,
  onToken,
  onUnavailable,
  resetKey,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  onUnavailable: () => void;
  resetKey: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | undefined>(undefined);
  const cb = useRef({ onToken, onUnavailable });
  cb.current = { onToken, onUnavailable };

  useEffect(() => {
    let gone = false;
    load()
      .then((t) => {
        if (gone || !box.current) return;
        id.current = t.render(box.current, {
          sitekey: siteKey,
          appearance: "interaction-only",
          callback: (token: string) => cb.current.onToken(token),
          "expired-callback": () => cb.current.onToken(""),
          "error-callback": () => {
            cb.current.onToken("");
            cb.current.onUnavailable();
          },
        });
      })
      .catch(() => cb.current.onUnavailable());
    return () => {
      gone = true;
      if (id.current) window.turnstile?.remove(id.current);
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetKey > 0 && id.current) {
      cb.current.onToken("");
      window.turnstile?.reset(id.current);
    }
  }, [resetKey]);

  return <div ref={box} className="min-h-0" />;
}
