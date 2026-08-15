import { redirect } from "next/navigation";
import { FloorShell } from "@/components/FloorShell";
import { PinPad } from "@/components/PinPad";
import { ManagerList } from "@/components/ManagerList";
import { getSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";
import { prisma } from "@/lib/db";

export default async function ManagerPage() {
  const session = await getSession();
  if (!session) {
    return (
      <main className="mx-auto min-h-dvh max-w-[430px] px-4 py-10">
        <p className="text-xs uppercase tracking-[0.18em] text-amber">Manager</p>
        <h1 className="mb-8 font-display text-4xl">Unlock</h1>
        <PinPad role="manager" />
      </main>
    );
  }
  if (session.role !== "manager") redirect("/floor");

  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) {
    return (
      <FloorShell venueName={session.venueName} role="manager">
        <p>No published list.</p>
      </FloorShell>
    );
  }

  const recs = await prisma.recommendationEvent.count({
    where: { venueId: session.venueId },
  });
  const sold = await prisma.outcome.count({
    where: { result: "sold", recommendation: { venueId: session.venueId } },
  });

  return (
    <FloorShell venueName={session.venueName} role="manager">
      <p className="mb-5 text-paper-dim">
        List v{loaded.listVersion} · {loaded.catalog.offers.length} SKUs ·{" "}
        {loaded.catalog.eightySixedOfferIds.size} 86&apos;d · {recs} recs · {sold} marked sold
      </p>
      <ManagerList
        offers={loaded.catalog.offers}
        eightySixedIds={[...loaded.catalog.eightySixedOfferIds]}
      />
    </FloorShell>
  );
}
