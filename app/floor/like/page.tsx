import { redirect } from "next/navigation";
import { FloorShell } from "@/components/FloorShell";
import { PinPad } from "@/components/PinPad";
import { WineFirstFlow } from "@/components/WineFirstFlow";
import { getSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function WineFirstPage() {
  const session = await getSession();
  if (!session) {
    return (
      <main className="mx-auto min-h-dvh max-w-[430px] px-4 py-10">
        <p className="text-xs uppercase tracking-[0.18em] text-amber">Floor</p>
        <h1 className="mb-8 font-display text-4xl">Unlock</h1>
        <PinPad role="floor" />
      </main>
    );
  }
  if (session.role === "manager") redirect("/manager");

  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) {
    return (
      <FloorShell venueName={session.venueName} role="floor">
        <p>No published list. Manager needs to seed or import one.</p>
      </FloorShell>
    );
  }

  const pourable = loaded.catalog.offers.filter(
    (offer) => !loaded.catalog.eightySixedOfferIds.has(offer.id),
  );

  return (
    <FloorShell venueName={session.venueName} role="floor">
      <WineFirstFlow offers={pourable} dishes={loaded.catalog.dishes} />
    </FloorShell>
  );
}
