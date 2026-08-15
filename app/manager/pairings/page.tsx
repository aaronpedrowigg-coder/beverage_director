import { redirect } from "next/navigation";
import { upsertPairing } from "@/app/actions/catalog";
import { FloorShell } from "@/components/FloorShell";
import { getSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";
import { displayName } from "@/lib/recommend";

export default async function PairingsPage() {
  const session = await getSession();
  if (!session || session.role !== "manager") redirect("/manager");
  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) redirect("/manager");

  return (
    <FloorShell venueName={session.venueName} role="manager">
      <p className="mb-5 text-paper-dim">
        House pairings beat the ranker. If the model and the chef disagree, the chef wins.
      </p>
      <form
        action={async (formData) => {
          "use server";
          await upsertPairing(formData);
        }}
        className="space-y-3 rounded-3xl border border-paper/10 bg-ink-50 p-4"
      >
        <label className="block space-y-1">
          <span className="text-xs uppercase tracking-[0.16em] text-paper-mute">Dish</span>
          <select name="dishId" className="tap w-full" required>
            {loaded.catalog.dishes.map((dish) => (
              <option key={dish.id} value={dish.id}>
                {dish.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-xs uppercase tracking-[0.16em] text-paper-mute">Wine on this list</span>
          <select name="offerId" className="tap w-full" required>
            {loaded.catalog.offers.map((offer) => (
              <option key={offer.id} value={offer.id}>
                {displayName(offer)}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-xs uppercase tracking-[0.16em] text-paper-mute">Priority</span>
          <input name="priority" type="number" min={1} max={5} defaultValue={1} className="tap w-full" />
        </label>
        <label className="block space-y-1">
          <span className="text-xs uppercase tracking-[0.16em] text-paper-mute">Sentence they can say</span>
          <textarea name="sellLine" required minLength={8} className="tap min-h-[88px] w-full" />
        </label>
        <button className="tap w-full bg-paper text-center font-semibold text-ink" type="submit">
          Save pairing
        </button>
      </form>

      <ul className="mt-8 space-y-4">
        {loaded.catalog.dishes.map((dish) => {
          const rows = loaded.catalog.pairings
            .filter((pairing) => pairing.dishId === dish.id)
            .sort((a, b) => a.priority - b.priority);
          return (
            <li key={dish.id}>
              <h2 className="font-display text-2xl">{dish.name}</h2>
              {rows.length === 0 ? (
                <p className="text-paper-mute">No house pairing. Ranker will guess from style tags.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {rows.map((pairing) => {
                    const offer = loaded.catalog.offers.find((item) => item.id === pairing.offerId);
                    return (
                      <li key={pairing.offerId} className="text-paper-dim">
                        {pairing.priority}. {offer ? displayName(offer) : pairing.offerId} — {pairing.sellLine}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </FloorShell>
  );
}
