import { redirect } from "next/navigation";
import { ShiftBrief } from "@/components/ShiftBrief";
import { getSession } from "@/lib/auth";
import { buildBrief } from "@/lib/brief";
import { loadPublishedCatalog } from "@/lib/catalog";

export default async function PrintBriefPage() {
  const session = await getSession();
  if (!session) redirect("/");
  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) redirect("/");
  const brief = buildBrief(loaded.catalog, session.venueName);

  return (
    <main className="mx-auto max-w-xl bg-paper px-6 py-8 text-ink print:max-w-none">
      <ShiftBrief brief={brief} />
    </main>
  );
}
