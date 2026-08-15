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

  // 86'd wines stay selectable as a comparison target on purpose: "they ordered
  // the Poulsard and it's gone, what do I pour instead" is the whole point. The
  // engine still refuses to return an 86 as an answer.
  return (
    <FloorShell venueName={session.venueName} role="floor">
      <WineFirstFlow
        offers={loaded.catalog.offers}
        eightySixedIds={[...loaded.catalog.eightySixedOfferIds]}
        dishes={loaded.catalog.dishes}
      />
    </FloorShell>
  );
}
