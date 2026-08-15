import { redirect } from "next/navigation";
import { FloorShell } from "@/components/FloorShell";
import { FloorWineBrowser, type WineOption } from "@/components/FloorWineBrowser";
import { PinPad } from "@/components/PinPad";
import { getSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";
import { displayName } from "@/lib/recommend";

export const dynamic = "force-dynamic";

/** The floor lands here: a wine, and the three questions asked about it. */
export default async function FloorPage() {
  const session = await getSession();
  if (!session) {
    return (
      <main className="mx-auto min-h-dvh max-w-[430px] px-4 py-10">
        <p className="text-xs uppercase tracking-[0.18em] text-brand">Floor</p>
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

  // 86'd wines stay searchable by name on purpose: "they ordered this and it's
  // gone, what's close" is the question that matters mid-service.
  const wines: WineOption[] = loaded.catalog.offers
    .map((offer) => ({
      id: offer.id,
      name: displayName(offer),
      eightySixed: loaded.catalog.eightySixedOfferIds.has(offer.id),
      search: [displayName(offer), offer.sku.region, ...offer.sku.grapes]
        .join(" ")
        .toLowerCase(),
    }))
    .sort((a, b) => {
      if (a.eightySixed !== b.eightySixed) return a.eightySixed ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  return (
    <FloorShell venueName={session.venueName} role="floor">
      <FloorWineBrowser dishes={loaded.catalog.dishes} wines={wines} />
    </FloorShell>
  );
}
