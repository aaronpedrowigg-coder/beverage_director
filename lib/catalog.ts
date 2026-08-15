import { prisma } from "./db";
import { projectEightySix } from "./availability";
import { parseStringArray } from "./json";
import type { Catalog, CatalogOffer } from "./types";

export async function loadPublishedCatalog(venueId: string): Promise<{
  catalog: Catalog;
  listId: string;
  listVersion: number;
} | null> {
  const list = await prisma.wineList.findFirst({
    where: { venueId, status: "published" },
    orderBy: { version: "desc" },
    include: {
      offers: { include: { sku: true, pairings: true } },
    },
  });
  if (!list) return null;

  const events = await prisma.availabilityEvent.findMany({
    where: { venueId },
    orderBy: { createdAt: "asc" },
  });

  const dishes = await prisma.dish.findMany({
    where: { venueId, active: true },
    orderBy: { sortOrder: "asc" },
  });

  const pairings = list.offers.flatMap((offer) =>
    offer.pairings.map((pairing) => ({
      dishId: pairing.dishId,
      offerId: pairing.offerId,
      priority: pairing.priority,
      sellLine: pairing.sellLine,
    })),
  );

  const offers: CatalogOffer[] = list.offers.map((offer) => ({
    id: offer.id,
    binNumber: offer.binNumber,
    section: offer.section,
    glassPriceCents: offer.glassPriceCents,
    bottlePriceCents: offer.bottlePriceCents,
    featured: offer.featured,
    crowdPleaser: offer.crowdPleaser,
    sellLine: offer.sellLine,
    posItemId: offer.posItemId,
    sku: {
      producer: offer.sku.producer,
      cuvee: offer.sku.cuvee,
      vintage: offer.sku.vintage,
      color: offer.sku.color,
      region: offer.sku.region,
      country: offer.sku.country,
      grapes: parseStringArray(offer.sku.grapes),
      styleTags: parseStringArray(offer.sku.styleTags),
      vegan: offer.sku.vegan,
      organic: offer.sku.organic,
      abvTenths: offer.sku.abvTenths,
    },
  }));

  return {
    listId: list.id,
    listVersion: list.version,
    catalog: {
      offers,
      eightySixedOfferIds: projectEightySix(events),
      pairings,
      dishes: dishes.map((dish) => ({
        id: dish.id,
        name: dish.name,
        course: dish.course,
        styleHints: parseStringArray(dish.styleHints),
      })),
    },
  };
}

export async function loadVenueSnapshot(venueId: string) {
  const loaded = await loadPublishedCatalog(venueId);
  const venue = await prisma.venue.findUnique({ where: { id: venueId } });
  if (!venue || !loaded) return null;
  return { venue, ...loaded };
}
