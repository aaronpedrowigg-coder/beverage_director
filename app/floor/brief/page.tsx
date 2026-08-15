import Link from "next/link";
import { redirect } from "next/navigation";
import { FloorShell } from "@/components/FloorShell";
import { ShiftBrief } from "@/components/ShiftBrief";
import { getSession } from "@/lib/auth";
import { buildBrief } from "@/lib/brief";
import { loadPublishedCatalog } from "@/lib/catalog";

export default async function BriefPage() {
  const session = await getSession();
  if (!session || session.role !== "floor") redirect("/floor");
  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) redirect("/floor");
  const brief = buildBrief(loaded.catalog, session.venueName);

  return (
    <FloorShell venueName={session.venueName} role="floor">
      <div className="mb-5">
        <Link className="tap inline-block text-sm" href="/print/brief">
          Print / WhatsApp sheet
        </Link>
      </div>
      <ShiftBrief brief={brief} />
    </FloorShell>
  );
}
