import { formatCents } from "./money";
import { displayName } from "./recommend";
import type { Catalog, CatalogOffer } from "./types";

export type ShiftBrief = {
  generatedFor: string;
  btg: { name: string; price: string; sellLine: string; eightySixed: boolean }[];
  eightySix: { name: string; section: string }[];
  push: { name: string; reason: string; sellLine: string }[];
  pairings: { dish: string; wine: string; sellLine: string }[];
};

export function buildBrief(
  catalog: Catalog,
  venueName: string,
  now = new Date(),
): ShiftBrief {
  const eighty = catalog.eightySixedOfferIds;
  const btg = catalog.offers
    .filter((offer) => offer.section === "btg" || offer.glassPriceCents != null)
    .sort((a, b) => (a.glassPriceCents ?? 0) - (b.glassPriceCents ?? 0))
    .map((offer) => ({
      name: displayName(offer),
      price: offer.glassPriceCents ? formatCents(offer.glassPriceCents) : "—",
      sellLine: offer.sellLine,
      eightySixed: eighty.has(offer.id),
    }));

  const eightySix = catalog.offers
    .filter((offer) => eighty.has(offer.id))
    .map((offer) => ({ name: displayName(offer), section: offer.section }));

  const push = catalog.offers
    .filter((offer) => offer.featured && !eighty.has(offer.id))
    .map((offer) => ({
      name: displayName(offer),
      reason: "Move this tonight",
      sellLine: offer.sellLine,
    }));

  const mains = catalog.dishes.filter((dish) => dish.course === "main");
  const pairings = mains.flatMap((dish) => {
    const live = catalog.pairings
      .filter((pairing) => pairing.dishId === dish.id && !eighty.has(pairing.offerId))
      .sort((a, b) => a.priority - b.priority)[0];
    if (!live) return [];
    const offer = catalog.offers.find((item) => item.id === live.offerId);
    if (!offer) return [];
    return [{ dish: dish.name, wine: displayName(offer), sellLine: live.sellLine }];
  });

  return {
    generatedFor: `${venueName} · ${formatServiceDate(now)}`,
    btg,
    eightySix,
    push,
    pairings,
  };
}

export function formatServiceDate(now: Date, timeZone = "Australia/Melbourne"): string {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
}

export function offerSearchHaystack(offer: CatalogOffer): string {
  return [
    offer.sku.producer,
    offer.sku.cuvee,
    offer.sku.vintage,
    offer.sku.region,
    offer.binNumber ?? "",
    offer.posItemId ?? "",
  ]
    .join(" ")
    .toLowerCase();
}
