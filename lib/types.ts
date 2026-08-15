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
