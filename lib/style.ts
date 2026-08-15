import type { CatalogSku, StyleAxes, StyleFamily, StyleProfile } from "./types";
import { STYLE_AXES } from "./types";

/**
 * Every axis is 0–4 and describes what the wine does in the mouth, nothing else.
 * Commercial signals (crowd, unusual) and winemaking facts (skin-contact) are
 * deliberately kept off these axes so similarity stays a structural question.
 */
export const AXIS_SCALE = { min: 0, max: 4 } as const;

export const AXIS_COPY: Record<keyof StyleAxes, [string, string]> = {
  weight: ["feathery", "heavy"],
  acid: ["soft", "racy"],
  tannin: ["no grip", "fierce grip"],
  sweetness: ["bone dry", "luscious"],
  oak: ["no oak", "oak-driven"],
  aroma: ["quiet", "loud"],
};

export const AXIS_LABEL: Record<keyof StyleAxes, string> = {
  weight: "Body",
  acid: "Acid",
  tannin: "Tannin",
  sweetness: "Sweetness",
  oak: "Oak",
  aroma: "Aroma",
};

/**
 * House priors per grape. This is the venue's own cheat sheet, not a wine
 * encyclopedia: it only needs to cover grapes the venue actually pours, and a
 * manager can override any of it per SKU. Explicit tags always win over priors.
 */
const GRAPE_PRIORS: Record<string, Partial<StyleAxes>> = {
  // Whites
  "sauvignon blanc": { weight: 1, acid: 4, tannin: 0, oak: 0, aroma: 3 },
  "pinot grigio": { weight: 1, acid: 3, tannin: 0, oak: 0, aroma: 1 },
  "pinot bianco": { weight: 1, acid: 3, tannin: 0, oak: 0, aroma: 1 },
  riesling: { weight: 1, acid: 4, tannin: 0, oak: 0, aroma: 3 },
  chardonnay: { weight: 2, acid: 3, tannin: 0, oak: 2, aroma: 2 },
  semillon: { weight: 2, acid: 4, tannin: 0, oak: 0, aroma: 1 },
  roussanne: { weight: 3, acid: 2, tannin: 0, oak: 1, aroma: 2 },
  viognier: { weight: 3, acid: 1, tannin: 0, oak: 1, aroma: 4 },
  "grüner veltliner": { weight: 2, acid: 3, tannin: 0, oak: 0, aroma: 2 },
  albariño: { weight: 1, acid: 4, tannin: 0, oak: 0, aroma: 2 },
  zibibbo: { weight: 2, acid: 2, tannin: 0, oak: 0, aroma: 4 },
  albanello: { weight: 2, acid: 3, tannin: 0, oak: 0, aroma: 2 },
  "xarel-lo": { weight: 2, acid: 3, tannin: 0, oak: 0, aroma: 2 },
  prosecco: { weight: 1, acid: 3, tannin: 0, oak: 0, aroma: 2 },
  palomino: { weight: 2, acid: 3, tannin: 0, oak: 1, aroma: 3 },

  // Light and mid reds
  "pinot noir": { weight: 1, acid: 3, tannin: 1, oak: 1, aroma: 2 },
  poulsard: { weight: 1, acid: 3, tannin: 1, oak: 0, aroma: 2 },
  frappato: { weight: 1, acid: 3, tannin: 1, oak: 0, aroma: 3 },
  gamay: { weight: 1, acid: 3, tannin: 1, oak: 0, aroma: 3 },
  cinsault: { weight: 1, acid: 3, tannin: 1, oak: 0, aroma: 2 },
  dolcetto: { weight: 2, acid: 2, tannin: 1, oak: 0, aroma: 2 },
  grenache: { weight: 2, acid: 2, tannin: 1, oak: 1, aroma: 3 },

  // Structured reds
  sangiovese: { weight: 2, acid: 4, tannin: 3, oak: 1, aroma: 2 },
  nebbiolo: { weight: 2, acid: 4, tannin: 4, oak: 1, aroma: 3 },
  tempranillo: { weight: 3, acid: 2, tannin: 2, oak: 2, aroma: 2 },
  mourvèdre: { weight: 3, acid: 3, tannin: 3, oak: 1, aroma: 2 },
  syrah: { weight: 3, acid: 3, tannin: 3, oak: 1, aroma: 3 },
  "cabernet sauvignon": { weight: 3, acid: 3, tannin: 3, oak: 2, aroma: 2 },
  merlot: { weight: 3, acid: 2, tannin: 2, oak: 2, aroma: 2 },
  malbec: { weight: 3, acid: 2, tannin: 2, oak: 2, aroma: 2 },

  // Big reds
  shiraz: { weight: 4, acid: 2, tannin: 3, oak: 2, aroma: 3 },
  zinfandel: { weight: 4, acid: 2, tannin: 2, oak: 2, aroma: 3 },
};

const FAMILY_BY_COLOR: Record<string, StyleFamily> = {
  sparkling: "sparkling",
  white: "white",
  orange: "orange",
  rose: "rose",
  red: "red",
  fortified: "fortified",
};

const FAMILY_BASE: Record<StyleFamily, StyleAxes> = {
  sparkling: { weight: 1, acid: 4, tannin: 0, sweetness: 1, oak: 0, aroma: 2 },
  white: { weight: 2, acid: 3, tannin: 0, sweetness: 0, oak: 1, aroma: 2 },
  orange: { weight: 2, acid: 3, tannin: 2, sweetness: 0, oak: 0, aroma: 3 },
  rose: { weight: 1, acid: 3, tannin: 0, sweetness: 0, oak: 0, aroma: 2 },
  red: { weight: 3, acid: 2, tannin: 2, sweetness: 0, oak: 1, aroma: 2 },
  fortified: { weight: 4, acid: 2, tannin: 1, sweetness: 3, oak: 2, aroma: 3 },
};

/** Winemaking facts. They belong on the label, not on a structural axis. */
export const PRODUCTION_TAGS = new Set([
  "skin-contact",
  "oxidative",
  "pet-nat",
  "amphora",
  "field-blend",
  "carbonic",
]);

/** Sales signals. Never let these leak into a similarity score. */
export const COMMERCIAL_TAGS = new Set(["crowd", "unusual"]);

type Constraint = {
  axis: keyof StyleAxes;
  atLeast?: number;
  atMost?: number;
  /** Omitted means the constraint applies to every family. */
  families?: StyleFamily[];
};

const GRIPPY_FAMILIES: StyleFamily[] = ["red", "orange"];
const CRISP_FAMILIES: StyleFamily[] = ["white", "sparkling", "rose", "fortified"];

/**
 * Legacy `styleTags` are a flat bag mixing structure, winemaking and sales
 * signals. These are the structural claims only, expressed as floors and
 * ceilings so an explicit tag always beats the grape prior.
 */
const TAG_CONSTRAINTS: Record<string, Constraint[]> = {
  "high-acid": [{ axis: "acid", atLeast: 4 }],
  crisp: [
    { axis: "acid", atLeast: 3 },
    { axis: "weight", atMost: 2 },
    { axis: "oak", atMost: 1 },
  ],
  "high-tannin": [{ axis: "tannin", atLeast: 4 }],
  "low-tannin": [{ axis: "tannin", atMost: 1 }],
  // "Structured" means firm and savoury, but it arrives at that differently by
  // colour: grip in a red, acid and texture in a white. Reading it as tannin
  // everywhere made an oaked Chardonnay come out "grippy".
  structured: [
    { axis: "tannin", atLeast: 3, families: GRIPPY_FAMILIES },
    { axis: "acid", atLeast: 3, families: CRISP_FAMILIES },
  ],
  textured: [{ axis: "weight", atLeast: 3 }],
  rich: [{ axis: "weight", atLeast: 3 }],
  heavy: [{ axis: "weight", atLeast: 4 }],
  oaky: [{ axis: "oak", atLeast: 3 }],
  "off-dry": [{ axis: "sweetness", atLeast: 2 }],
  sweet: [{ axis: "sweetness", atLeast: 3 }],
  // The fortified baseline assumes a sticky, because that is what venues
  // usually list. A dry fino or amontillado needs a way to say so.
  dry: [{ axis: "sweetness", atMost: 0 }],
  "light-red": [
    { axis: "weight", atMost: 2 },
    { axis: "tannin", atMost: 2 },
  ],
  aromatic: [{ axis: "aroma", atLeast: 3 }],
  "skin-contact": [
    { axis: "tannin", atLeast: 2 },
    { axis: "weight", atLeast: 2 },
  ],
  oxidative: [{ axis: "aroma", atLeast: 3 }],
  sparkling: [{ axis: "acid", atLeast: 3 }],
};

function clamp(value: number): number {
  return Math.min(AXIS_SCALE.max, Math.max(AXIS_SCALE.min, Math.round(value)));
}

export function familyFromColor(color: string): StyleFamily {
  return FAMILY_BY_COLOR[color.toLowerCase()] ?? "red";
}

/**
 * Derives a structural profile from the data a venue already has. Priors come
 * from the grape, then legacy tags clamp them. A manager-entered profile should
 * always win over this; deriving only keeps the list usable before anyone has
 * sat down to score 45 wines by hand.
 */
export function deriveStyleProfile(sku: CatalogSku): StyleProfile {
  const family = familyFromColor(sku.color);
  const axes: StyleAxes = { ...FAMILY_BASE[family] };

  // Fortified is the one family where the grape tells you almost nothing:
  // fortification, solera and sweetening decide the wine. Palomino's prior
  // describes a bone-dry fino, which is the opposite of a sweet solera sticky.
  const grapePriorsApply = family !== "fortified";

  const priors = grapePriorsApply
    ? sku.grapes
        .map((grape) => GRAPE_PRIORS[grape.trim().toLowerCase()])
        .filter((prior): prior is Partial<StyleAxes> => Boolean(prior))
    : [];

  for (const axis of STYLE_AXES) {
    const votes = priors
      .map((prior) => prior[axis])
      .filter((value): value is number => typeof value === "number");
    if (votes.length > 0) {
      axes[axis] = clamp(votes.reduce((sum, value) => sum + value, 0) / votes.length);
    }
  }

  for (const tag of sku.styleTags) {
    for (const constraint of TAG_CONSTRAINTS[tag] ?? []) {
      if (constraint.families && !constraint.families.includes(family)) continue;
      const current = axes[constraint.axis];
      if (constraint.atLeast != null) {
        axes[constraint.axis] = clamp(Math.max(current, constraint.atLeast));
      }
      if (constraint.atMost != null) {
        axes[constraint.axis] = clamp(Math.min(axes[constraint.axis], constraint.atMost));
      }
    }
  }

  // Colour is a harder fact than a descriptive tag, so it gets the last word.
  // Nothing without skin contact has meaningful tannin, whatever it was tagged.
  if (family === "sparkling" || family === "rose" || family === "white") {
    axes.tannin = 0;
  }
  if (family === "sparkling" || family === "rose") {
    axes.weight = Math.min(axes.weight, 2);
  }

  return {
    family,
    axes,
    production: sku.styleTags.filter((tag) => PRODUCTION_TAGS.has(tag)),
    grapes: sku.grapes,
    region: sku.region,
    country: sku.country,
  };
}

/**
 * A closed vocabulary. Each adjective is a predicate over the axes, so the word
 * on screen can never contradict the numbers behind it and no model has to
 * write tasting copy.
 */
export type Adjective = {
  id: string;
  word: string;
  gloss: string;
  matches: (profile: StyleProfile) => boolean;
};

export const ADJECTIVES: Adjective[] = [
  {
    id: "light",
    word: "light",
    gloss: "barely there, easy to drink cold",
    matches: ({ axes }) => axes.weight <= 1,
  },
  {
    id: "crisp",
    word: "crisp",
    gloss: "fresh and dry, cuts through salt",
    matches: ({ axes }) => axes.acid >= 3 && axes.weight <= 2 && axes.sweetness <= 1,
  },
  {
    id: "taut",
    word: "taut",
    gloss: "tight and mineral, no oak in the way",
    matches: ({ axes }) => axes.acid >= 4 && axes.oak <= 1 && axes.weight <= 2,
  },
  {
    id: "crunchy",
    word: "crunchy",
    gloss: "light red, high acid, chill it",
    matches: ({ family, axes }) =>
      (family === "red" || family === "rose") &&
      axes.weight <= 2 &&
      axes.acid >= 3 &&
      axes.tannin <= 2,
  },
  {
    id: "juicy",
    word: "juicy",
    gloss: "fruit forward, nothing to argue with",
    matches: ({ axes }) =>
      axes.tannin <= 2 && axes.acid >= 2 && axes.weight >= 2 && axes.sweetness <= 1,
  },
  {
    id: "grippy",
    word: "grippy",
    gloss: "dries the mouth, wants fat or salt",
    matches: ({ axes }) => axes.tannin >= 3,
  },
  {
    id: "structured",
    word: "structured",
    gloss: "acid and tannin together, needs food",
    matches: ({ axes }) => axes.tannin >= 3 && axes.acid >= 3,
  },
  {
    id: "plush",
    word: "plush",
    gloss: "soft and round, no edges",
    matches: ({ axes }) => axes.weight >= 3 && axes.tannin <= 2 && axes.acid <= 2,
  },
  {
    id: "bold",
    word: "bold",
    gloss: "big and warming, the 'big red' answer",
    matches: ({ axes }) => axes.weight >= 4,
  },
  {
    id: "creamy",
    word: "creamy",
    gloss: "oak and texture, butter and toast",
    matches: ({ axes }) => axes.oak >= 3 && axes.weight >= 2,
  },
  {
    id: "perfumed",
    word: "perfumed",
    gloss: "you smell it before you taste it",
    matches: ({ axes }) => axes.aroma >= 4,
  },
  {
    id: "off-dry",
    word: "off-dry",
    gloss: "a touch of sugar, good against chilli",
    matches: ({ axes }) => axes.sweetness === 2,
  },
  {
    id: "sweet",
    word: "sweet",
    gloss: "properly sweet, pour it after dinner",
    matches: ({ axes }) => axes.sweetness >= 3,
  },
  {
    id: "funky",
    word: "funky",
    gloss: "made oddly on purpose; only for guests who asked",
    matches: ({ production }) => production.length > 0,
  },
];

const ADJECTIVE_BY_ID = new Map(ADJECTIVES.map((adjective) => [adjective.id, adjective]));

export function adjectiveById(id: string): Adjective | null {
  return ADJECTIVE_BY_ID.get(id) ?? null;
}

/** Words that honestly describe this wine, strongest first. */
export function adjectivesFor(profile: StyleProfile): Adjective[] {
  return ADJECTIVES.filter((adjective) => adjective.matches(profile));
}

/** A short structural summary for the floor, e.g. "light · racy · no grip". */
export function styleLine(profile: StyleProfile): string {
  const words = adjectivesFor(profile)
    .slice(0, 3)
    .map((adjective) => adjective.word);
  if (words.length > 0) return words.join(" · ");
  return `${AXIS_LABEL.weight} ${profile.axes.weight}/4`;
}
