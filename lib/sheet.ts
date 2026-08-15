import { dishesFor } from "./pairing";
import { REFERENCES, referenceProfile } from "./references";
import { displayName } from "./recommend";
import { findSimilar, offerTarget, styleDistance } from "./similarity";
import { adjectivesFor, deriveStyleProfile, styleLine } from "./style";
import type {
  Catalog,
  CatalogOffer,
  WineSheet,
} from "./types";

/** Past this a reference is not a useful comparison, just the least-bad one. */
const REFERENCE_THRESHOLD = 2.6;

const MAX_SIMILAR = 2;
const MAX_REFERENCES = 3;
const MAX_PAIRS = 3;

/**
 * Off-list wines this one resembles, closest first. This is the vocabulary a
 * server needs: a guest has never heard of the Frappato, but "it drinks like a
 * Beaujolais" lands immediately.
 */
export function nearestReferences(
  offer: CatalogOffer,
  limit = MAX_REFERENCES,
): { label: string; distance: number }[] {
  const profile = deriveStyleProfile(offer.sku);
  return REFERENCES.map((reference) => ({
    label: reference.label,
    distance: styleDistance(referenceProfile(reference), profile),
  }))
    .filter((row) => row.distance <= REFERENCE_THRESHOLD)
    .sort((a, b) => a.distance - b.distance || a.label.localeCompare(b.label))
    .slice(0, limit);
}

/**
 * Everything the floor needs about one wine in a single object: what it tastes
 * like, what it is similar to, and what it pairs with on tonight's menu.
 *
 * Assembled together on purpose. A server holding a bottle at a table is asked
 * all three questions in the same breath, so making them three separate lookups
 * is the wrong shape.
 */
export function buildWineSheet(offer: CatalogOffer, catalog: Catalog): WineSheet {
  const profile = deriveStyleProfile(offer.sku);
  const eightySixed = catalog.eightySixedOfferIds.has(offer.id);

  // Neighbours are drawn from anything pourable, in any format, because the
  // question here is "what is this like", not "what fits this price band".
  const similar = findSimilar(offerTarget(offer), catalog, {
    format: null,
    priceBand: null,
    limit: MAX_SIMILAR,
  });

  const house = catalog.pairings
    .filter((pairing) => pairing.offerId === offer.id)
    .sort((a, b) => a.priority - b.priority)
    .map((pairing) => {
      const dish = catalog.dishes.find((item) => item.id === pairing.dishId);
      return {
        dishId: pairing.dishId,
        dishName: dish?.name ?? "Off-menu",
        source: "house" as const,
        because: pairing.sellLine,
      };
    });

  const housedDishIds = new Set(house.map((row) => row.dishId));

  // House pairings first, always. The engine only fills the remaining slots.
  const derived = dishesFor(profile, catalog.dishes)
    .filter((row) => !housedDishIds.has(row.dish.id))
    .slice(0, Math.max(0, MAX_PAIRS - house.length))
    .map((row) => ({
      dishId: row.dish.id,
      dishName: row.dish.name,
      source: "engine" as const,
      because: row.reason.because,
    }));

  return {
    offerId: offer.id,
    name: displayName(offer),
    producer: offer.sku.producer,
    region: offer.sku.region,
    country: offer.sku.country,
    grapes: offer.sku.grapes,
    binNumber: offer.binNumber,
    posItemId: offer.posItemId,
    glassPriceCents: offer.glassPriceCents,
    bottlePriceCents: offer.bottlePriceCents,
    eightySixed,
    taste: {
      family: profile.family,
      axes: profile.axes,
      production: profile.production,
      line: styleLine(profile),
      words: adjectivesFor(profile).map((adjective) => ({
        word: adjective.word,
        gloss: adjective.gloss,
      })),
      sellLine: offer.sellLine,
    },
    similar: {
      onList: similar.ok
        ? similar.matches.map((match) => ({
            offerId: match.offer.id,
            name: displayName(match.offer),
            because: match.differences.length
              ? match.differences.join(", ")
              : "same shape",
            stretch: match.stretch,
          }))
        : [],
      references: nearestReferences(offer).map((row) => row.label),
    },
    pairs: [...house, ...derived],
  };
}

/**
 * Shortlist builder shared by all three directions. Whichever way a server came
 * in, they end up choosing from pourable wines and land on the same sheet.
 */
export function sheetsFor(
  offers: CatalogOffer[],
  catalog: Catalog,
): WineSheet[] {
  return offers.map((offer) => buildWineSheet(offer, catalog));
}
