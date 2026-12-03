import { notFound } from "next/navigation";

// Catch-all so unknown URLs under a valid locale render [locale]/not-found.tsx (localised) with a 404 status.
export default function CatchAllPage() {
  notFound();
}
