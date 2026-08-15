import { redirect } from "next/navigation";
import { EightySixBoard } from "@/components/EightySixBoard";
import { FloorShell } from "@/components/FloorShell";
import { getSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";

export default async function EightySixPage() {
  const session = await getSession();
  if (!session || session.role !== "floor") redirect("/floor");
  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) redirect("/floor");

  return (
    <FloorShell venueName={session.venueName} role="floor">
      <p className="mb-4 text-paper-dim">
        One thumb. Instant. If it is gone, it cannot be recommended.
      </p>
      <EightySixBoard
        offers={loaded.catalog.offers}
        eightySixedIds={[...loaded.catalog.eightySixedOfferIds]}
      />
    </FloorShell>
  );
}
