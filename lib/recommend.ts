import { bandRange, offerPriceCents } from "./money";
import type {
  Catalog,
  CatalogDish,
  CatalogOffer,
  CatalogPairing,
  OfferLabel,
  RankedOffer,
  RecommendInput,
  RecommendResult,
} from "./types";

const HOUSE_WEIGHT = 1000;
const FEATURED_JUST_PICK = 180;
const FEATURED_NORMAL = 40;
const CROWD_SAFE = 80;
const INTERESTING_TAG = 55;
const STYLE_MATCH = 35;
const STYLE_CLASH = -90;
const DIVERSITY_PENALTY = 45;

const INTERESTING_TAGS = new Set([
  "skin-contact",
  "oxidative",
  "pet-nat",
  "field-blend",
  "amphora",
  "unusual",
]);

const CLAIM_SAFE = new Set(["unknown", "yes", "no"]);

export function recommend(input: RecommendInput, catalog: Catalog): RecommendResult {
  assertBandMatchesFormat(input);

  const candidates = catalog.offers.filter((offer) =>
    isCandidate(offer, input, catalog.eightySixedOfferIds),
  );
  const candidateIds = candidates.map((offer) => offer.id);

  if (candidates.length === 0) {
    return {
      ok: false,
      candidateIds,
      reason:
        "Nothing in that band is pourable tonight. Try another price or glass vs bottle.",
    };
  }

  const dish = input.dishId
    ? catalog.dishes.find((item) => item.id === input.dishId) ?? null
    : null;

  const house = catalog.pairings
    .filter((pairing) => input.dishId && pairing.dishId === input.dishId)
    .filter((pairing) => candidateIds.includes(pairing.offerId))
    .sort((a, b) => a.priority - b.priority);

  const houseByOffer = new Map(house.map((pairing) => [pairing.offerId, pairing]));

  const scored = candidates
    .map((offer) => ({
      offer,
      score: scoreOffer(offer, input, dish, houseByOffer.get(offer.id)),
      pairing: houseByOffer.get(offer.id) ?? null,
    }))
    .sort((a, b) => b.score - a.score || a.offer.id.localeCompare(b.offer.id));

  const picked = diversify(scored, 3);
  const labeled = labelPicks(picked, input);

  const shownIds = new Set(labeled.map((row) => row.offer.id));
  for (const row of labeled) {
    if (!candidateIds.includes(row.offer.id)) {
      throw new Error("Recommender emitted an ID outside the candidate set.");
    }
    if (catalog.eightySixedOfferIds.has(row.offer.id)) {
      throw new Error("Recommender emitted an 86'd offer.");
    }
  }
  if (shownIds.size !== labeled.length) {
    throw new Error("Recommender emitted duplicate offers.");
  }

  return { ok: true, candidateIds, shown: labeled };
}

export function displayName(offer: CatalogOffer): string {
  const { vintage, producer, cuvee } = offer.sku;
  return `${vintage} ${producer} ${cuvee}`.replace(/\s+/g, " ").trim();
}

export function spokenLine(row: RankedOffer): string {
  return row.sellLine;
}

function isCandidate(
  offer: CatalogOffer,
  input: RecommendInput,
  eightySixed: Set<string>,
): boolean {
  if (eightySixed.has(offer.id)) return false;
  const price = offerPriceCents(
    offer.glassPriceCents,
    offer.bottlePriceCents,
    input.format,
  );
  if (price == null) return false;
  const { min, max } = bandRange(input.priceBand);
  return price >= min && price <= max;
}

function scoreOffer(
  offer: CatalogOffer,
  input: RecommendInput,
  dish: CatalogDish | null,
  pairing: CatalogPairing | undefined,
): number {
  let score = 0;

  if (pairing) {
    score += HOUSE_WEIGHT - pairing.priority * 40;
  }

  if (offer.featured) {
    score += input.justPick ? FEATURED_JUST_PICK : FEATURED_NORMAL;
  }

  if (offer.crowdPleaser) score += CROWD_SAFE;

  const tags = new Set(offer.sku.styleTags);
  if ([...tags].some((tag) => INTERESTING_TAGS.has(tag))) {
    score += input.justPick ? 10 : INTERESTING_TAG;
  }

  if (dish) {
    score += styleScore(tags, offer.sku.color, dish.styleHints);
  }

  if (input.justPick && offer.section === "btg" && input.format === "glass") {
    score += 25;
  }

  return score;
}

function styleScore(tags: Set<string>, color: string, hints: string[]): number {
  let score = 0;
  for (const hint of hints) {
    switch (hint) {
      case "spicy":
        if (tags.has("off-dry") || tags.has("aromatic") || tags.has("low-tannin")) {
          score += STYLE_MATCH;
        }
        if (tags.has("oaky") || tags.has("high-tannin")) score += STYLE_CLASH;
        break;
      case "fatty":
      case "rich":
        if (tags.has("high-acid") || tags.has("high-tannin") || tags.has("sparkling")) {
          score += STYLE_MATCH;
        }
        break;
      case "light":
      case "raw":
        if (color === "white" || color === "sparkling" || tags.has("light-red")) {
          score += STYLE_MATCH;
        }
        if (tags.has("heavy") || tags.has("oaky")) score += STYLE_CLASH;
        break;
      case "seafood":
        if (color === "white" || color === "sparkling" || tags.has("light-red")) {
          score += STYLE_MATCH;
        }
        if (color === "red" && !tags.has("light-red")) score += STYLE_CLASH;
        break;
      case "steak":
      case "grilled":
        if (color === "red" || tags.has("structured")) score += STYLE_MATCH;
        break;
      case "dessert":
        if (tags.has("sweet") || color === "fortified") score += STYLE_MATCH + 40;
        else score += STYLE_CLASH;
        break;
      case "cheese":
        if (tags.has("oxidative") || color === "fortified" || tags.has("structured")) {
          score += STYLE_MATCH;
        }
        break;
      default:
        break;
    }
  }
  return score;
}

type Scored = {
  offer: CatalogOffer;
  score: number;
  pairing: CatalogPairing | null;
};

function diversify(scored: Scored[], limit: number): Scored[] {
  const picked: Scored[] = [];
  const remaining = [...scored];

  while (picked.length < limit && remaining.length > 0) {
    remaining.sort((a, b) => {
      const aAdj = a.score - diversityPenalty(a.offer, picked);
      const bAdj = b.score - diversityPenalty(b.offer, picked);
      return bAdj - aAdj || a.offer.id.localeCompare(b.offer.id);
    });
    picked.push(remaining.shift()!);
  }
  return picked;
}

function diversityPenalty(offer: CatalogOffer, picked: Scored[]): number {
  if (picked.length === 0) return 0;
  const sameColor = picked.some((row) => row.offer.sku.color === offer.sku.color);
  const sameProducer = picked.some(
    (row) => row.offer.sku.producer === offer.sku.producer,
  );
  return (sameColor ? DIVERSITY_PENALTY : 0) + (sameProducer ? 70 : 0);
}

function labelPicks(picked: Scored[], input: RecommendInput): RankedOffer[] {
  if (picked.length === 0) return [];

  const interestingIndex = indexOfInteresting(picked);
  const spendIndex = indexOfSpend(picked, input);
  const used = new Set<number>();

  const assign = (index: number, label: OfferLabel): RankedOffer => {
    used.add(index);
    const row = picked[index];
    const source = row.pairing
      ? "house_pairing"
      : row.offer.featured
        ? "featured"
        : "rules";
    return {
      offer: row.offer,
      label,
      sellLine: sanitizeSellLine(row.pairing?.sellLine ?? row.offer.sellLine),
      source,
      score: row.score,
    };
  };

  const result: RankedOffer[] = [];
  const safeIndex = picked.findIndex((_, index) => index !== interestingIndex && index !== spendIndex);
  result.push(assign(safeIndex === -1 ? 0 : safeIndex, "safe"));

  if (picked.length > 1) {
    const nextInteresting =
      interestingIndex !== -1 && !used.has(interestingIndex)
        ? interestingIndex
        : picked.findIndex((_, index) => !used.has(index));
    if (nextInteresting !== -1) result.push(assign(nextInteresting, "interesting"));
  }

  if (picked.length > 2) {
    const nextSpend =
      spendIndex !== -1 && !used.has(spendIndex)
        ? spendIndex
        : picked.findIndex((_, index) => !used.has(index));
    if (nextSpend !== -1) result.push(assign(nextSpend, "spend"));
  }

  const housePriority = (id: string) =>
    picked.find((row) => row.offer.id === id)?.pairing?.priority ?? 99;

  return result.sort((a, b) => {
    const aHouse = a.source === "house_pairing" ? 1 : 0;
    const bHouse = b.source === "house_pairing" ? 1 : 0;
    if (aHouse !== bHouse) return bHouse - aHouse;
    if (aHouse && bHouse) return housePriority(a.offer.id) - housePriority(b.offer.id);
    return 0;
  });
}

function indexOfInteresting(picked: Scored[]): number {
  return picked.findIndex((row) =>
    row.offer.sku.styleTags.some((tag) => INTERESTING_TAGS.has(tag)),
  );
}

function indexOfSpend(picked: Scored[], input: RecommendInput): number {
  let best = -1;
  let bestPrice = -1;
  picked.forEach((row, index) => {
    const price =
      offerPriceCents(
        row.offer.glassPriceCents,
        row.offer.bottlePriceCents,
        input.format,
      ) ?? -1;
    if (price > bestPrice) {
      bestPrice = price;
      best = index;
    }
  });
  return best;
}

function sanitizeSellLine(line: string): string {
  return line.replace(/\s+/g, " ").trim();
}

function assertBandMatchesFormat(input: RecommendInput) {
  const glass = input.priceBand.startsWith("glass_");
  if (input.format === "glass" && !glass) {
    throw new Error("Glass format requires a glass price band.");
  }
  if (input.format === "bottle" && glass) {
    throw new Error("Bottle format requires a bottle price band.");
  }
}

export function claimOrUnknown(value: string): "unknown" | "yes" | "no" {
  return CLAIM_SAFE.has(value) ? (value as "unknown" | "yes" | "no") : "unknown";
}
