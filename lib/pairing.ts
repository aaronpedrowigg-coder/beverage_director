import type { CatalogDish, StyleProfile } from "./types";

/**
 * Why a wine works with a dish, scored from the structural axes.
 *
 * House pairings always outrank anything in here — the chef and the wine lead
 * already know the duck goes with the Grenache, and if this disagrees with them
 * the floor is right to ignore it. This exists so that a wine with no house
 * pairing written for it still has something honest to say.
 *
 * Every rule carries the sentence a server can repeat, because "it pairs" is
 * useless at a table and "the acid cuts the fat" is not.
 */
export type PairReason = { score: number; because: string };

const NO_MATCH: PairReason = { score: 0, because: "" };

function rule(score: number, because: string): PairReason {
  return { score, because };
}

/**
 * Hints come from `Dish.styleHints` — the venue's own shorthand for what a plate
 * does: seafood, raw, light, rich, fatty, steak, grilled, spicy, dessert, cheese,
 * plus pub-menu extras: fried, salty, smoky, citrus, gamey, creamy.
 */
function scoreHint(hint: string, profile: StyleProfile): PairReason {
  const { axes, family, production } = profile;

  switch (hint) {
    case "seafood":
    case "raw":
      if (family === "red" && axes.tannin >= 3) {
        return rule(-70, "tannin and raw fish fight");
      }
      if (axes.acid >= 3 && axes.weight <= 2 && axes.sweetness <= 1) {
        return rule(45, "acid and no weight, keeps it clean");
      }
      if (axes.oak >= 3) return rule(-40, "oak flattens delicate fish");
      return NO_MATCH;

    case "light":
      if (axes.weight <= 2 && axes.sweetness <= 1) {
        return rule(30, "light enough not to bury the plate");
      }
      if (axes.weight >= 4) return rule(-45, "too big for a light plate");
      return NO_MATCH;

    case "fatty":
      if (axes.acid >= 3) return rule(45, "acid cuts the fat");
      if (axes.tannin >= 3) return rule(40, "tannin scrubs the fat");
      if (axes.acid <= 1 && axes.tannin <= 1) {
        return rule(-40, "nothing in it to cut the fat");
      }
      return NO_MATCH;

    case "rich":
      if (axes.acid >= 3) return rule(35, "freshness against the richness");
      if (axes.weight >= 3 && axes.tannin >= 2) {
        return rule(30, "enough body to stand up to it");
      }
      // A full, low-acid white (Condrieu, oaked Chardonnay) has no cutting
      // power but matches a rich plate on sheer weight. Without this a Condrieu
      // paired with nothing on the menu, while its own house note says chicken.
      if (axes.weight >= 3) return rule(25, "weight for weight, it keeps up");
      return NO_MATCH;

    case "steak":
    case "grilled":
      if (axes.tannin >= 3 && axes.weight >= 2) {
        return rule(50, "tannin and protein, the classic trade");
      }
      if (family === "white" || family === "sparkling") {
        return rule(-50, "no grip for a piece of red meat");
      }
      return NO_MATCH;

    case "spicy":
      if (axes.sweetness >= 2) return rule(50, "a little sugar takes the heat down");
      if (axes.tannin >= 3) return rule(-55, "tannin makes chilli burn harder");
      if (axes.oak >= 3) return rule(-35, "oak and chilli turn bitter");
      if (axes.aroma >= 3 && axes.tannin <= 1) {
        return rule(35, "aromatic and soft, fruit against the fire");
      }
      return NO_MATCH;

    case "dessert":
      if (axes.sweetness >= 3) return rule(70, "sweet with sweet, the only rule");
      return rule(-80, "a dry wine next to pudding tastes sour");

    case "cheese":
      if (production.includes("oxidative") || family === "fortified") {
        return rule(55, "nutty and oxidative, made for cheese");
      }
      if (axes.tannin >= 3) return rule(30, "grip against a hard cheese");
      return NO_MATCH;

    case "gamey":
      if (axes.oak >= 3) return rule(-40, "oak flattens game");
      if (axes.aroma >= 3 && axes.acid >= 3) {
        return rule(45, "perfume and acid against the iron");
      }
      if (axes.tannin >= 3 && axes.weight >= 3) {
        return rule(40, "structure for the meat");
      }
      return NO_MATCH;

    case "fried":
      if (family === "sparkling") return rule(50, "bubbles cut through the crust");
      if (axes.acid >= 4) return rule(40, "acid cuts the fried crust");
      if (axes.weight >= 4) return rule(-35, "too heavy for fried food");
      if (axes.acid >= 3) return rule(25, "fresh enough for the fryer");
      return NO_MATCH;

    case "citrus":
      if (axes.acid >= 4) return rule(40, "acid for acid, it keeps up with the lime");
      if (axes.acid <= 1) return rule(-40, "goes flabby next to that much lime");
      return NO_MATCH;

    case "salty":
      if (axes.oak >= 3) return rule(-40, "oak and salt turn bitter");
      if (family === "sparkling") return rule(40, "bubbles and salt, the easy yes");
      if (axes.acid >= 3 && axes.sweetness <= 1) {
        return rule(35, "dry acid against the salt");
      }
      if (axes.sweetness >= 3) return rule(30, "sweet against salt, like sherry and olives");
      return NO_MATCH;

    case "smoky":
      if (axes.tannin >= 3) return rule(35, "grip stands up to the smoke");
      if (axes.oak >= 2 && axes.weight >= 2) {
        return rule(30, "a bit of oak next to the smoke");
      }
      return NO_MATCH;

    case "creamy":
      if (axes.acid >= 3) return rule(35, "freshness against the cream");
      if (axes.weight >= 3) return rule(25, "weight for the cream");
      return NO_MATCH;

    default:
      return NO_MATCH;
  }
}

/**
 * Combined verdict for one wine against one dish. Returns null when the engine
 * has nothing honest to say, which is better than inventing a reason.
 */
export function pairDish(
  profile: StyleProfile,
  dish: CatalogDish,
): PairReason | null {
  const reasons = dish.styleHints
    .map((hint) => scoreHint(hint, profile))
    .filter((reason) => reason.score !== 0);

  if (reasons.length === 0) return null;

  const score = reasons.reduce((sum, reason) => sum + reason.score, 0);
  if (score <= 0) return null;

  // Lead with the strongest positive reason; a server only says one sentence.
  const best = reasons
    .filter((reason) => reason.score > 0)
    .sort((a, b) => b.score - a.score)[0];
  if (!best) return null;

  return { score, because: best.because };
}

/** Dishes on tonight's menu this wine can carry, best first. */
export function dishesFor(
  profile: StyleProfile,
  dishes: CatalogDish[],
): { dish: CatalogDish; reason: PairReason }[] {
  return dishes
    .map((dish) => ({ dish, reason: pairDish(profile, dish) }))
    .filter(
      (row): row is { dish: CatalogDish; reason: PairReason } => row.reason !== null,
    )
    .sort((a, b) => b.reason.score - a.reason.score || a.dish.name.localeCompare(b.dish.name));
}
