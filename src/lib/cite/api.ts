/**
 * The HTTP face of the citation core: plain Requests in, plain Responses out, so it can be tested
 * without a server. Two surfaces share it: a small REST API (/api/cite/...) and an MCP endpoint
 * (/api/mcp) so an AI assistant can look up and check the book's words instead of guessing them.
 * Read-only, open to any origin, rate limited per caller.
 */
import { createLimiter, waitPhrase } from "../rateLimit.ts";
import { getPassage, searchPassages, verifyQuote } from "./cite.ts";

const limiter = createLimiter({ limit: 120, windowMs: 60_000 });

const BASE_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, mcp-session-id, mcp-protocol-version",
  "x-content-type-options": "nosniff",
};

function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      ...BASE_HEADERS,
      "content-type": "application/json; charset=utf-8",
      ...(status === 200 ? { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } : { "cache-control": "no-store" }),
      ...extra,
    },
  });
}

const preflight = () => new Response(null, { status: 204, headers: BASE_HEADERS });

function limited(ip: string): Response | null {
  const r = limiter.check(ip);
  if (r.ok) return null;
  return json(
    { error: `Too many requests. Try again in ${waitPhrase(r.retryAfterMs)}.` },
    429,
    { "retry-after": String(Math.ceil(r.retryAfterMs / 1000)) },
  );
}

export const INDEX = {
  name: "Spirit of Martinez citations",
  about:
    "Look up, search and check quotes against the text of the book. Every passage has a stable id, a fingerprint, the evidence for it and where sources disagree.",
  endpoints: {
    passage: "/api/cite/passage/{chapter-slug}/{passage-id}",
    search: "/api/cite/search?q=...&limit=5",
    verify: "/api/cite/verify?passage={chapter-slug}/{passage-id}&quote=...",
    mcp: "/api/mcp (JSON-RPC over POST; tools: search_passages, get_passage, verify_quote)",
  },
  verdicts: {
    exact: "the quote is in the passage, character for character",
    close: "same words; only spacing, quote marks or dashes differ",
    superseded: "the quote matches the passage as first ingested; a later correction changed those words",
    "not-found": "the quote is not in that passage",
    "unknown-passage": "no such passage id",
  },
};

/** Accept "chapter/p-id" (URL form) as well as "chapter#p-id" (stored form). */
export const toKey = (s: string) => {
  const t = decodeURIComponent(s).trim();
  if (t.startsWith("plate:") || t.includes("#")) return t;
  const i = t.indexOf("/");
  return i === -1 ? t : `${t.slice(0, i)}#${t.slice(i + 1)}`;
};

export function handleCite(request: Request, rest: string, ip: string): Response {
  if (request.method === "OPTIONS") return preflight();
  const blocked = limited(ip);
  if (blocked) return blocked;
  const url = new URL(request.url);
  const path = rest.replace(/^\/+|\/+$/g, "");

  if (path === "") return json(INDEX);

  if (path.startsWith("passage/")) {
    const p = getPassage(toKey(path.slice("passage/".length)));
    return p ? json(p) : json({ error: "No such passage." }, 404);
  }
  if (path === "search") {
    const q = url.searchParams.get("q") ?? "";
    if (!q.trim()) return json({ error: "Give a search in ?q=." }, 400);
    const limit = Number(url.searchParams.get("limit") ?? 5) || 5;
    return json({ query: q, results: searchPassages(q.slice(0, 300), limit) });
  }
  if (path === "verify") {
    const passage = url.searchParams.get("passage");
    const quote = url.searchParams.get("quote");
    if (!passage || quote === null) return json({ error: "Give ?passage= and ?quote=." }, 400);
    return json(verifyQuote(toKey(passage), quote.slice(0, 2000)));
  }
  return json({ error: "No such endpoint. See /api/cite." }, 404);
}

/* ---------------------------------------------------------------- MCP (JSON-RPC 2.0) */

const TOOLS = [
  {
    name: "search_passages",
    description:
      "Search the text of the book for passages that use the given words. Returns passage ids, text, links, evidence and disagreements.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Words or a phrase to find." },
        limit: { type: "number", description: "Results to return, 1 to 20 (default 5)." },
      },
      required: ["query"],
    },
  },
  {
    name: "get_passage",
    description: "Fetch one passage by id (for example 'chapter-slug#1.1-p0') with its fingerprint, evidence and disagreements.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
  },
  {
    name: "verify_quote",
    description:
      "Check whether a quotation really appears in a passage. Verdicts: exact, close, superseded, not-found, unknown-passage. Use this before attributing words to the book.",
    inputSchema: {
      type: "object",
      properties: { passage: { type: "string" }, quote: { type: "string" } },
      required: ["passage", "quote"],
    },
  },
] as const;

const text = (v: unknown, isError = false) => ({
  content: [{ type: "text", text: JSON.stringify(v, null, 2) }],
  isError,
});

function callTool(name: string, args: Record<string, unknown>) {
  const str = (k: string) => (typeof args[k] === "string" ? (args[k] as string) : "");
  switch (name) {
    case "search_passages": {
      if (!str("query").trim()) return text({ error: "query is required" }, true);
      const n = typeof args.limit === "number" ? args.limit : 5;
      return text(searchPassages(str("query").slice(0, 300), n));
    }
    case "get_passage": {
      const p = getPassage(toKey(str("id")));
      return p ? text(p) : text({ error: "No such passage." }, true);
    }
    case "verify_quote": {
      if (!str("passage") || typeof args.quote !== "string") return text({ error: "passage and quote are required" }, true);
      return text(verifyQuote(toKey(str("passage")), str("quote").slice(0, 2000)));
    }
    default:
      return null;
  }
}

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

function rpc(msg: Rpc): Record<string, unknown> | null {
  const id = msg.id ?? null;
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  const err = (code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (msg.method === undefined) return err(-32600, "Invalid request");
  if (msg.id === undefined) return null; // a notification
  switch (msg.method) {
    case "initialize":
      return ok({
        protocolVersion: "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: "spirit-of-martinez-citations", version: "0.1.0" },
        instructions:
          "Use verify_quote before quoting the book. Passage ids look like 'chapter-slug#1.1-p0'.",
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call": {
      const name = String(msg.params?.name ?? "");
      const result = callTool(name, (msg.params?.arguments as Record<string, unknown>) ?? {});
      return result ? ok(result) : err(-32602, `Unknown tool: ${name}`);
    }
    default:
      return err(-32601, "Method not found");
  }
}

export async function handleMcp(request: Request, ip: string): Promise<Response> {
  if (request.method === "OPTIONS") return preflight();
  if (request.method !== "POST")
    return json({ error: "POST JSON-RPC messages here. See /api/cite for the plain REST form." }, 405, { allow: "POST, OPTIONS" });
  const blocked = limited(ip);
  if (blocked) return blocked;
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 20_000) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Too large" } }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }
  const batch = Array.isArray(body);
  const replies = (batch ? (body as Rpc[]).slice(0, 20) : [body as Rpc])
    .map((m) => rpc(m && typeof m === "object" ? m : {}))
    .filter((r): r is Record<string, unknown> => r !== null);
  if (replies.length === 0) return new Response(null, { status: 202, headers: BASE_HEADERS });
  return json(batch ? replies : replies[0], 200, { "cache-control": "no-store" });
}
