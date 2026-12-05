import { createFileRoute, redirect } from "@tanstack/react-router";
// Preserve shared links, not the retired fictional-model explorer.
export const Route = createFileRoute("/benchmarks")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "round1" });
  },
});
