import { bandRange, offerPriceCents } from "./money";
import { adjectiveById, deriveStyleProfile, styleLine } from "./style";
import { displayName } from "./recommend";
import { STYLE_AXES } from "./types";
import type {
  Catalog,
  CatalogOffer,
  SimilarMatch,
  SimilarResult,
  StyleAxis,
  StyleFamily,
  StyleProfile,
  StyleTarget,
} from "./types";

/**
 * How much each axis matters when a guest says "something like X". Sweetness is
 * weighted hardest because handing a dry drinker something off-dry is the one
 * mistake they will send back. Aroma is softest: it is the least reliable axis.
 */
const AXIS_WEIGHT: Record<StyleAxis, number> = {
  weight: 1.0,
  acid: 0.9,
  tannin: 1.0,
  sweetness: 1.6,
  oak: 0.7,
  aroma: 0.45,
};

/**
 * Crossing colour is usually not "similar" on the floor, even when the numbers
 * line up. A guest who asked for something like a Barolo does not want a white
 * that happens to share its acid.
 */
const FAMILY_GAP: Record<string, number> = {
  "white|orange": 1.6,
  "red|rose": 1.6,
  "white|rose": 2.0,
  "sparkling|white": 2.2,
  "orange|rose": 2.4,
  "red|orange": 3.0,
  "sparkling|rose": 2.6,
  "sparkling|orange": 3.2,
  "red|white": 4.5,
  "sparkling|red": 5.0,
};

const FORTIFIED_GAP = 5.5;

const SAME_GRAPE_BONUS = 0.9;
const SAME_REGION_BONUS = 0.4;
const SAME_COUNTRY_BONUS = 0.15;

/** Beyond this the wine is not "similar", it is just the least-bad option. */
export const STRETCH_THRESHOLD = 3.2;

function familyGap(a: StyleFamily, b: StyleFamily): number {
  if (a === b) return 0;
  if (a === "fortified" || b === "fortified") return FORTIFIED_GAP;
  const key = [a, b].sort().join("|");
  return FAMILY_GAP[key] ?? 2.5;
}

export function axisDistance(a: StyleProfile, b: StyleProfile): number {
  let total = 0;
  for (const axis of STYLE_AXES) {
    total += Math.abs(a.axes[axis] - b.axes[axis]) * AXIS_WEIGHT[axis];
  }
  return total;
}

function sharesGrape(a: StyleProfile, b: StyleProfile): boolean {
  if (a.grapes.length === 0 || b.grapes.length === 0) return false;
  const left = new Set(a.grapes.map((grape) => grape.toLowerCase()));
  return b.grapes.some((grape) => left.has(grape.toLowerCase()));
}

export function styleDistance(target: StyleProfile, candidate: StyleProfile): number {
  let distance = axisDistance(target, candidate) + familyGap(target.family, candidate.family);
  if (sharesGrape(target, candidate)) distance -= SAME_GRAPE_BONUS;
  if (target.region.toLowerCase() === candidate.region.toLowerCase()) {
    distance -= SAME_REGION_BONUS;
  } else if (target.country.toLowerCase() === candidate.country.toLowerCase()) {
    distance -= SAME_COUNTRY_BONUS;
  }
  return Math.max(0, distance);
}

const AXIS_PHRASE: Record<StyleAxis, { more: string; less: string }> = {
  weight: { more: "fuller", less: "lighter" },
  acid: { more: "fresher", less: "softer" },
  tannin: { more: "more grip", less: "less grip" },
  sweetness: { more: "sweeter", less: "drier" },
  oak: { more: "more oak", less: "less oak" },
  aroma: { more: "more perfumed", less: "quieter" },
};

function magnitude(delta: number): string {
  const size = Math.abs(delta);
  if (size >= 3) return "much ";
  if (size >= 2) return "";
  return "a touch ";
}

const FAMILY_NOUN: Record<StyleFamily, string> = {
  sparkling: "sparkling",
  white: "a white",
  orange: "a skin-contact white",
  rose: "a rosé",
  red: "a red",
  fortified: "fortified",
};

/**
 * Differences the candidate has relative to the target, biggest first. This is
 * what turns a match into something a server can actually say: the guest needs
 * to know how it differs, not just that a machine thinks it is close.
 *
 * Crossing colour is stated first because it is the difference a guest notices
 * before they taste anything.
 */
export function describeDifferences(
  target: StyleProfile,
  candidate: StyleProfile,
): string[] {
  const familyNote =
    target.family === candidate.family
      ? []
      : [`${FAMILY_NOUN[candidate.family]}, not ${FAMILY_NOUN[target.family]}`];

  const axisNotes = STYLE_AXES.map((axis) => ({
    axis,
    delta: candidate.axes[axis] - target.axes[axis],
  }))
    .filter((row) => Math.abs(row.delta) >= 1)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .map((row) => {
      const phrase = row.delta > 0 ? AXIS_PHRASE[row.axis].more : AXIS_PHRASE[row.axis].less;
      return `${magnitude(row.delta)}${phrase}`.trim();
    });

  return [...familyNote, ...axisNotes].slice(0, 3);
}

function headlineFor(
  target: StyleTarget,
  differences: string[],
  sameGrape: boolean,
  stretch: boolean,
): string {
  const shape = differences.join(", ");

  // Saying "nothing close" is more useful than dressing up a bad match. A guest
  // who wanted sweet sherry should not be told a dry Riesling is like it.
  if (stretch) {
    return shape
      ? `Not really like ${target.label} — closest we pour, but ${shape}.`
      : `Nothing on the list is close to ${target.label}. This is the nearest.`;
  }

  const grapeNote = sameGrape ? "Same grape" : null;
  if (differences.length === 0) {
    return grapeNote
      ? `${grapeNote}, same shape as ${target.label}.`
      : `Drinks like ${target.label}.`;
  }
  return grapeNote
    ? `${grapeNote}. Like ${target.label} but ${shape}.`
    : `Like ${target.label} but ${shape}.`;
}

export type SimilarOptions = {
  /** Null means "any format", used when a guest is browsing rather than ordering. */
  format: "glass" | "bottle" | null;
  priceBand: import("./types").PriceBand | null;
  /** Optional food narrowing. Pairing is an option in this flow, not the door. */
  dishId?: string | null;
  limit?: number;
};

/**
 * Same discipline as the dish-first recommender: build the pourable candidate
 * set first, then rank inside it. The ranker can never name a wine that was not
 * a candidate, so it can never name an 86.
 */
function candidatesFor(catalog: Catalog, options: SimilarOptions, excludeOfferId?: string) {
  return catalog.offers.filter((offer) => {
    if (catalog.eightySixedOfferIds.has(offer.id)) return false;
    if (excludeOfferId && offer.id === excludeOfferId) return false;

    if (options.format) {
      const price = offerPriceCents(
        offer.glassPriceCents,
        offer.bottlePriceCents,
        options.format,
      );
      if (price == null) return false;
      if (options.priceBand) {
        const { min, max } = bandRange(options.priceBand);
        if (price < min || price > max) return false;
      }
    }

    if (options.dishId) {
      const paired = catalog.pairings.some(
        (pairing) => pairing.dishId === options.dishId && pairing.offerId === offer.id,
      );
      const dish = catalog.dishes.find((item) => item.id === options.dishId);
      // A dish filter narrows to house pairings when the venue has written any
      // for that dish; otherwise it is a no-op rather than a silent empty list.
      const hasHousePairings = catalog.pairings.some(
        (pairing) => pairing.dishId === options.dishId,
      );
      if (dish && hasHousePairings && !paired) return false;
    }

    return true;
  });
}

export function profileForOffer(offer: CatalogOffer): StyleProfile {
  return deriveStyleProfile(offer.sku);
}

/** Turns one of our own listings into a comparison target. */
export function offerTarget(offer: CatalogOffer): StyleTarget {
  return {
    id: `offer:${offer.id}`,
    label: displayName(offer),
    origin: "offer",
    profile: profileForOffer(offer),
    offerId: offer.id,
  };
}

export function findSimilar(
  target: StyleTarget,
  catalog: Catalog,
  options: SimilarOptions,
): SimilarResult {
  const candidates = candidatesFor(catalog, options, target.offerId);
  const candidateIds = candidates.map((offer) => offer.id);

  if (candidates.length === 0) {
    return {
      ok: false,
      target,
      candidateIds,
      reason:
        "Nothing pourable to compare against in that band. Widen the price or try glass instead of bottle.",
    };
  }

  const scored: { match: SimilarMatch; houseSignal: number }[] = candidates
    .map((offer) => {
      const profile = profileForOffer(offer);
      const distance = styleDistance(target.profile, profile);
      const differences = describeDifferences(target.profile, profile);
      const sameGrape = sharesGrape(target.profile, profile);
      const stretch = distance > STRETCH_THRESHOLD;
      return {
        match: {
          offer,
          profile,
          distance,
          sameGrape,
          sameRegion:
            target.profile.region.toLowerCase() === profile.region.toLowerCase(),
          differences,
          stretch,
          headline: headlineFor(target, differences, sameGrape, stretch),
        },
        // House signal only breaks ties. It must never pull a worse match above
        // a closer one, which is why it is compared after distance.
        houseSignal: (offer.featured ? 2 : 0) + (offer.crowdPleaser ? 1 : 0),
      };
    })
    .sort((a, b) => {
      if (Math.abs(a.match.distance - b.match.distance) > 0.001) {
        return a.match.distance - b.match.distance;
      }
      if (a.houseSignal !== b.houseSignal) return b.houseSignal - a.houseSignal;
      return a.match.offer.id.localeCompare(b.match.offer.id);
    });

  // One producer should not take all three slots when the list has alternatives.
  const matches: SimilarMatch[] = [];
  const seenProducers = new Set<string>();
  const limit = options.limit ?? 3;
  for (const skipRepeatProducers of [true, false]) {
    for (const { match } of scored) {
      if (matches.length >= limit) break;
      if (matches.some((row) => row.offer.id === match.offer.id)) continue;
      const producer = match.offer.sku.producer.toLowerCase();
      if (skipRepeatProducers && seenProducers.has(producer)) continue;
      seenProducers.add(producer);
      matches.push(match);
    }
  }

  for (const match of matches) {
    if (!candidateIds.includes(match.offer.id)) {
      throw new Error("Similarity emitted an ID outside the candidate set.");
    }
    if (catalog.eightySixedOfferIds.has(match.offer.id)) {
      throw new Error("Similarity emitted an 86'd offer.");
    }
    if (target.offerId && match.offer.id === target.offerId) {
      throw new Error("Similarity returned the target wine to itself.");
    }
  }

  return { ok: true, target, candidateIds, matches };
}

/**
 * Adjective search is a filter, not a distance: "show me the crunchy reds" has
 * a right answer set, and ordering inside it should follow house signals rather
 * than invented precision.
 */
export function findByAdjective(
  adjectiveId: string,
  catalog: Catalog,
  options: SimilarOptions,
): SimilarResult {
  const adjective = adjectiveById(adjectiveId);
  if (!adjective) {
    return {
      ok: false,
      target: null,
      candidateIds: [],
      reason: "Unknown style word.",
    };
  }

  const candidates = candidatesFor(catalog, options);
  const candidateIds = candidates.map((offer) => offer.id);

  const hits = candidates
    .map((offer) => ({ offer, profile: profileForOffer(offer) }))
    .filter((row) => adjective.matches(row.profile));

  const target: StyleTarget = {
    id: `adjective:${adjective.id}`,
    label: adjective.word,
    origin: "adjective",
    profile: {
      family: "red",
      axes: { weight: 0, acid: 0, tannin: 0, sweetness: 0, oak: 0, aroma: 0 },
      production: [],
      grapes: [],
      region: "",
      country: "",
    },
  };

  if (hits.length === 0) {
    return {
      ok: false,
      target,
      candidateIds,
      reason: `Nothing pourable is ${adjective.word} in that band. Try another word or widen the price.`,
    };
  }

  const matches: SimilarMatch[] = hits
    .sort((a, b) => {
      const houseA = (a.offer.featured ? 2 : 0) + (a.offer.crowdPleaser ? 1 : 0);
      const houseB = (b.offer.featured ? 2 : 0) + (b.offer.crowdPleaser ? 1 : 0);
      return houseB - houseA || a.offer.id.localeCompare(b.offer.id);
    })
    .slice(0, options.limit ?? 3)
    .map((row) => ({
      offer: row.offer,
      profile: row.profile,
      distance: 0,
      sameGrape: false,
      sameRegion: false,
      differences: [],
      stretch: false,
      headline: `${capitalise(adjective.word)} — ${adjective.gloss}. ${styleLine(row.profile)}.`,
    }));

  for (const match of matches) {
    if (catalog.eightySixedOfferIds.has(match.offer.id)) {
      throw new Error("Adjective search emitted an 86'd offer.");
    }
  }

  return { ok: true, target, candidateIds, matches };
}

/**
 * What to pour instead when something goes 86. Same engine, framed for the
 * moment it actually gets used: a table already ordered the wine that just ran
 * out, and the format and price need to hold.
 */
export function substitutesFor(
  offer: CatalogOffer,
  catalog: Catalog,
  format: "glass" | "bottle",
): SimilarResult {
  return findSimilar(offerTarget(offer), catalog, {
    format,
    priceBand: null,
    limit: 3,
  });
}

function capitalise(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
