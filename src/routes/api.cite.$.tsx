import { createFileRoute } from "@tanstack/react-router";
import { getRequestIP } from "@tanstack/react-start/server";
import { handleCite } from "@/lib/cite/api";

const serve = ({ request, params }: { request: Request; params: { _splat?: string } }) =>
  handleCite(request, params._splat ?? "", getRequestIP({ xForwardedFor: true }) ?? "unknown");

export const Route = createFileRoute("/api/cite/$")({
  server: { handlers: { GET: serve, OPTIONS: serve } },
});
