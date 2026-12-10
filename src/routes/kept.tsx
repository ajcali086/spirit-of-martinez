import { createFileRoute, redirect } from "@tanstack/react-router";

/** The concordance page is gone; old links and shares land in the chapters. */
export const Route = createFileRoute("/kept")({
  beforeLoad: () => {
    throw redirect({ to: "/chapters" });
  },
});
