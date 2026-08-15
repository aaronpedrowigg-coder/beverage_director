import { redirect } from "next/navigation";
import { RecommendFlow } from "@/components/RecommendFlow";
import { FloorShell } from "@/components/FloorShell";
import { PinPad } from "@/components/PinPad";
import { getSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";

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

  return (
    <FloorShell venueName={session.venueName} role="floor">
      <RecommendFlow dishes={loaded.catalog.dishes} />
    </FloorShell>
  );
}
