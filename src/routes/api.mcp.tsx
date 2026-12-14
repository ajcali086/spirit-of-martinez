import { createFileRoute } from "@tanstack/react-router";
import { getRequestIP } from "@tanstack/react-start/server";
import { handleMcp } from "@/lib/cite/api";

const serve = ({ request }: { request: Request }) =>
  handleMcp(request, getRequestIP({ xForwardedFor: true }) ?? "unknown");

export const Route = createFileRoute("/api/mcp")({
  server: { handlers: { GET: serve, POST: serve, OPTIONS: serve } },
});
