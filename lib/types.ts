export const FORMATS = ["glass", "bottle"] as const;
export type Format = (typeof FORMATS)[number];

export const GLASS_BANDS = [
  "glass_12",
  "glass_16",
  "glass_20",
  "glass_splash",
] as const;

export const BOTTLE_BANDS = [
  "bottle_50",
  "bottle_80",
  "bottle_120",
  "bottle_splash",
] as const;

export const PRICE_BANDS = [...GLASS_BANDS, ...BOTTLE_BANDS] as const;
export type PriceBand = (typeof PRICE_BANDS)[number];

export const OFFER_LABELS = ["safe", "interesting", "spend"] as const;
export type OfferLabel = (typeof OFFER_LABELS)[number];

export const AVAILABILITY_TYPES = [
  "in_stock",
  "eighty_sixed",
  "restored",
  "last_bottles",
  "last_glass",
] as const;
export type AvailabilityType = (typeof AVAILABILITY_TYPES)[number];

export const OUTCOMES = ["sold", "declined", "eighty_sixed", "wrong"] as const;
export type OutcomeResult = (typeof OUTCOMES)[number];

export const STYLE_AXES = [
  "weight",
  "acid",
  "tannin",
  "sweetness",
  "oak",
  "aroma",
] as const;
export type StyleAxis = (typeof STYLE_AXES)[number];

/** Each axis is 0–4 and describes mouthfeel only. See lib/style.ts. */
export type StyleAxes = Record<StyleAxis, number>;

export const STYLE_FAMILIES = [
  "sparkling",
  "white",
  "orange",
  "rose",
  "red",
  "fortified",
] as const;
export type StyleFamily = (typeof STYLE_FAMILIES)[number];

export type StyleProfile = {
  family: StyleFamily;
  axes: StyleAxes;
  production: string[];
  grapes: string[];
  region: string;
  country: string;
  /** Light reds and oranges that belong in the fridge, not at room temp. */
  serveCold: boolean;
};

export type CatalogSku = {
  producer: string;
  cuvee: string;
  vintage: string;
  color: string;
  region: string;
  country: string;
  grapes: string[];
  styleTags: string[];
  vegan: string;
  organic: string;
  abvTenths: number | null;
};

export type CatalogOffer = {
  id: string;
  sku: CatalogSku;
  binNumber: string | null;
  section: string;
  glassPriceCents: number | null;
  bottlePriceCents: number;
  featured: boolean;
  crowdPleaser: boolean;
  sellLine: string;
  posItemId: string | null;
};

export type CatalogPairing = {
  dishId: string;
  offerId: string;
  priority: number;
  sellLine: string;
};

export type CatalogDish = {
  id: string;
  name: string;
  course: string;
  styleHints: string[];
};

export type Catalog = {
  offers: CatalogOffer[];
  eightySixedOfferIds: Set<string>;
  pairings: CatalogPairing[];
  dishes: CatalogDish[];
};

export type RecommendInput = {
  dishId: string | null;
  justPick: boolean;
  format: Format;
  priceBand: PriceBand;
};

export type RankedOffer = {
  offer: CatalogOffer;
  label: OfferLabel;
  sellLine: string;
  source: "house_pairing" | "featured" | "rules";
  score: number;
};

export type RecommendResult = {
  ok: true;
  candidateIds: string[];
  shown: RankedOffer[];
} | {
  ok: false;
  candidateIds: string[];
  reason: string;
};

/** What the guest named, resolved to structure we can measure against. */
export type StyleTarget = {
  id: string;
  label: string;
  origin: "offer" | "reference" | "adjective";
  profile: StyleProfile;
  /** Set when the target is a wine on our own list, so we never return it to itself. */
  offerId?: string;
};

export type SimilarMatch = {
  offer: CatalogOffer;
  profile: StyleProfile;
  distance: number;
  sameGrape: boolean;
  sameRegion: boolean;
  /** Plain-English deltas, e.g. "a bit more grip", "less oak". */
  differences: string[];
  /** True when nothing on the list is genuinely close and this is just nearest. */
  stretch: boolean;
  /** One line a server can say out loud. */
  headline: string;
};

export type SimilarResult = {
  ok: true;
  target: StyleTarget;
  candidateIds: string[];
  matches: SimilarMatch[];
} | {
  ok: false;
  target: StyleTarget | null;
  candidateIds: string[];
  reason: string;
};

/**
 * The three things the floor is asked about a wine, assembled together because
 * a server at a table gets asked all three in the same breath. See lib/sheet.ts.
 */
export type WineSheet = {
  offerId: string;
  name: string;
  producer: string;
  region: string;
  country: string;
  grapes: string[];
  binNumber: string | null;
  posItemId: string | null;
  glassPriceCents: number | null;
  bottlePriceCents: number;
  eightySixed: boolean;

  /** What it tastes like. */
  taste: {
    family: StyleFamily;
    axes: StyleAxes;
    production: string[];
    line: string;
    words: { word: string; gloss: string }[];
    sellLine: string;
    serveCold: boolean;
  };

  /** What it is similar to, on our list and off it. */
  similar: {
    onList: { offerId: string; name: string; because: string; stretch: boolean }[];
    references: string[];
  };

  /** What it pairs with on tonight's menu. House pairings first. */
  pairs: {
    dishId: string;
    dishName: string;
    source: "house" | "engine";
    because: string;
  }[];
};

export type SimilarInput = {
  targetId: string;
  format: Format | null;
  priceBand: PriceBand | null;
  /** Optional food filter. Pairing is an option here, not the entry point. */
  dishId: string | null;
};
