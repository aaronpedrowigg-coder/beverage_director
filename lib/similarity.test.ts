import { describe, expect, it } from "vitest";
import { REFERENCE_CASES } from "./fixtures/reference-cases";
import { testCatalog } from "./fixtures/test-catalog";
import { bandRange, offerPriceCents } from "./money";
import {
  findByAdjective,
  findSimilar,
  offerTarget,
  styleDistance,
  substitutesFor,
} from "./similarity";
import { adjectivesFor, deriveStyleProfile } from "./style";
import { findReference, referenceTarget } from "./references";
import type { CatalogOffer } from "./types";

const catalog = testCatalog();

function offerById(id: string): CatalogOffer {
  const found = catalog.offers.find((row) => row.id === id);
  if (!found) throw new Error(`Test offer ${id} missing`);
  return found;
}

function target(query: string) {
  const reference = findReference(query);
  if (!reference) throw new Error(`No reference for ${query}`);
  return referenceTarget(reference);
}

describe("style derivation", () => {
  it("gives nebbiolo firm tannin and high acid without being told", () => {
    const profile = deriveStyleProfile(offerById("offer-barolo").sku);
    expect(profile.family).toBe("red");
    expect(profile.axes.tannin).toBeGreaterThanOrEqual(4);
    expect(profile.axes.acid).toBeGreaterThanOrEqual(4);
  });

  it("lets an explicit light-red tag override the grape prior", () => {
    const profile = deriveStyleProfile(offerById("offer-pinot-glass").sku);
    expect(profile.axes.weight).toBeLessThanOrEqual(2);
    expect(profile.axes.tannin).toBeLessThanOrEqual(2);
  });

  it("keeps a sparkling or rosé listing free of tannin", () => {
    const profile = deriveStyleProfile({
      ...offerById("offer-barolo").sku,
      color: "sparkling",
    });
    expect(profile.axes.tannin).toBe(0);
  });

  it("treats skin contact as tannic texture, not as a red", () => {
    const profile = deriveStyleProfile(offerById("offer-skin").sku);
    expect(profile.family).toBe("orange");
    expect(profile.axes.tannin).toBeGreaterThanOrEqual(2);
    expect(profile.production).toContain("skin-contact");
  });

  it("ignores the grape prior on fortified wine, where winemaking decides", () => {
    // Palomino's prior describes a bone-dry fino. Letting it win made a sweet
    // East India Solera read as light and dry, so a guest asking for Port was
    // told the one sticky on the list was "not really like" it.
    const profile = deriveStyleProfile(offerById("offer-dessert").sku);
    expect(profile.family).toBe("fortified");
    expect(profile.axes.weight).toBeGreaterThanOrEqual(3);
    expect(profile.axes.sweetness).toBeGreaterThanOrEqual(3);
  });

  it("lets a dry tag override the sticky default on a fortified listing", () => {
    const profile = deriveStyleProfile({
      ...offerById("offer-dessert").sku,
      styleTags: ["dry", "oxidative"],
    });
    expect(profile.axes.sweetness).toBe(0);
  });

  it("never lets a sales signal reach the structural profile", () => {
    const profile = deriveStyleProfile(offerById("offer-shiraz-86").sku);
    expect(profile.production).not.toContain("crowd");
    expect(profile.production).toHaveLength(0);
  });

  it("only emits adjectives its own numbers support", () => {
    const grippy = deriveStyleProfile(offerById("offer-barolo").sku);
    const words = adjectivesFor(grippy).map((adjective) => adjective.word);
    expect(words).toContain("grippy");
    expect(words).not.toContain("plush");

    const light = deriveStyleProfile(offerById("offer-house-white").sku);
    const lightWords = adjectivesFor(light).map((adjective) => adjective.word);
    expect(lightWords).toContain("crisp");
    expect(lightWords).not.toContain("grippy");
  });
});

describe("distance behaves like a floor decision", () => {
  it("puts a dry wine closer than a sweet one to a dry reference", () => {
    const sancerre = target("sancerre").profile;
    const dry = deriveStyleProfile(offerById("offer-menetou").sku);
    const sticky = deriveStyleProfile(offerById("offer-dessert").sku);
    expect(styleDistance(sancerre, dry)).toBeLessThan(styleDistance(sancerre, sticky));
  });

  it("does not call a white similar to a serious red", () => {
    const barolo = target("barolo").profile;
    const nebbiolo = deriveStyleProfile(offerById("offer-barolo").sku);
    const white = deriveStyleProfile(offerById("offer-house-white").sku);
    expect(styleDistance(barolo, nebbiolo)).toBeLessThan(
      styleDistance(barolo, white),
    );
  });

  it("rewards the same grape over a merely similar shape", () => {
    const sancerre = target("sancerre").profile;
    const sameGrape = deriveStyleProfile(offerById("offer-menetou").sku);
    const otherWhite = deriveStyleProfile(offerById("offer-wrong-vintage").sku);
    expect(styleDistance(sancerre, sameGrape)).toBeLessThan(
      styleDistance(sancerre, otherWhite),
    );
  });
});

describe("ID-constrained similarity", () => {
  it("never offers an 86'd wine as the closest match", () => {
    const result = findSimilar(target("barossa shiraz"), catalog, {
      format: "glass",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.candidateIds).not.toContain("offer-shiraz-86");
    expect(result.matches.map((row) => row.offer.id)).not.toContain("offer-shiraz-86");
  });

  it("never emits an ID outside the candidate set", () => {
    const result = findSimilar(target("chianti"), catalog, {
      format: "bottle",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const allowed = new Set(result.candidateIds);
    for (const row of result.matches) {
      expect(allowed.has(row.offer.id)).toBe(true);
    }
  });

  it("never returns the wine the server was asking about", () => {
    const result = findSimilar(offerTarget(offerById("offer-barolo")), catalog, {
      format: "bottle",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.matches.map((row) => row.offer.id)).not.toContain("offer-barolo");
  });

  it("will not offer a bottle-only wine as a glass", () => {
    const result = findSimilar(target("barolo"), catalog, {
      format: "glass",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const ids = result.matches.map((row) => row.offer.id);
    expect(ids).not.toContain("offer-barolo");
    expect(ids).not.toContain("offer-chianti");
  });

  it("keeps every match inside the requested price band", () => {
    const band = "bottle_80" as const;
    const result = findSimilar(target("chianti"), catalog, {
      format: "bottle",
      priceBand: band,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { min, max } = bandRange(band);
    for (const row of result.matches) {
      const price = offerPriceCents(
        row.offer.glassPriceCents,
        row.offer.bottlePriceCents,
        "bottle",
      );
      expect(price).not.toBeNull();
      expect(price!).toBeGreaterThanOrEqual(min);
      expect(price!).toBeLessThanOrEqual(max);
    }
  });

  it("says so instead of inventing a wine when nothing fits", () => {
    const empty = testCatalog({ offers: [] });
    const result = findSimilar(target("sancerre"), empty, {
      format: "glass",
      priceBand: "glass_12",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.candidateIds).toEqual([]);
    expect(result.reason).toMatch(/Nothing pourable/i);
  });

  it("finds the sticky we do pour when a guest asks for Port", () => {
    const result = findSimilar(target("port"), catalog, {
      format: "bottle",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // The list has a sweet fortified sherry, so this is a real match and must
    // not be hedged as a stretch.
    expect(result.matches[0].offer.id).toBe("offer-dessert");
    expect(result.matches[0].stretch).toBe(false);
  });

  it("admits when nothing on the list is close instead of overselling", () => {
    const noSticky = testCatalog({
      offers: catalog.offers.filter((offer) => offer.id !== "offer-dessert"),
    });
    const result = findSimilar(target("port"), noSticky, {
      format: "bottle",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.matches.every((row) => row.stretch)).toBe(true);
    expect(result.matches[0].headline).toMatch(/not really like|nothing on the list/i);
  });

  it("does not flag a genuinely close match as a stretch", () => {
    const result = findSimilar(target("barolo"), catalog, {
      format: "bottle",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.matches[0].stretch).toBe(false);
  });

  it("breaks ties on house signal rather than on row order", () => {
    const result = findSimilar(target("marlborough sav"), catalog, {
      format: "glass",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // House White and Menetou-Salon are both Sauvignon Blanc at the same
    // distance; the featured crowd-pleaser should lead.
    expect(result.matches[0].offer.id).toBe("offer-house-white");
  });

  it("does not let one producer take every slot", () => {
    const crowded = testCatalog({
      offers: catalog.offers.map((offer) =>
        offer.sku.color === "white"
          ? { ...offer, sku: { ...offer.sku, producer: "Monopoly Wines" } }
          : offer,
      ),
    });
    const result = findSimilar(target("sancerre"), crowded, {
      format: "glass",
      priceBand: null,
      limit: 2,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const producers = result.matches.map((row) => row.offer.sku.producer);
    expect(new Set(producers).size).toBeGreaterThan(1);
  });

  it("explains how the match differs so the server can say it", () => {
    const result = findSimilar(target("barolo"), catalog, {
      format: "bottle",
      priceBand: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const top = result.matches[0];
    expect(top.headline.length).toBeGreaterThan(0);
    expect(top.headline).toMatch(/Barolo/);
  });
});

describe("food pairing is an option, not the door", () => {
  it("narrows to house pairings when a dish is supplied", () => {
    const result = findSimilar(target("chianti"), catalog, {
      format: "bottle",
      priceBand: null,
      dishId: "dish-sirloin",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const paired = new Set(
      catalog.pairings
        .filter((pairing) => pairing.dishId === "dish-sirloin")
        .map((pairing) => pairing.offerId),
    );
    for (const row of result.matches) {
      expect(paired.has(row.offer.id)).toBe(true);
    }
  });

  it("still answers with no dish at all", () => {
    const result = findSimilar(target("chianti"), catalog, {
      format: "bottle",
      priceBand: null,
      dishId: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.matches.length).toBeGreaterThan(0);
  });

  it("never lets a dish filter surface an 86", () => {
    const result = findSimilar(target("sancerre"), catalog, {
      format: "glass",
      priceBand: null,
      dishId: "dish-oysters",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.matches.map((row) => row.offer.id)).not.toContain("offer-shiraz-86");
  });
});

describe("adjective search", () => {
  it("only returns wines the adjective honestly describes", () => {
    const result = findByAdjective("grippy", catalog, {
      format: null,
      priceBand: null,
      limit: 10,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const row of result.matches) {
      expect(row.profile.axes.tannin).toBeGreaterThanOrEqual(3);
    }
  });

  it("finds the skin-contact wine under funky", () => {
    const result = findByAdjective("funky", catalog, {
      format: null,
      priceBand: null,
      limit: 10,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.matches.map((row) => row.offer.id)).toContain("offer-skin");
  });

  it("never returns an 86'd wine", () => {
    for (const id of ["bold", "juicy", "crisp", "grippy", "plush"]) {
      const result = findByAdjective(id, catalog, {
        format: null,
        priceBand: null,
        limit: 10,
      });
      if (!result.ok) continue;
      expect(result.matches.map((row) => row.offer.id)).not.toContain("offer-shiraz-86");
    }
  });

  it("reports a miss rather than stretching the word", () => {
    const result = findByAdjective("off-dry", catalog, {
      format: "glass",
      priceBand: "glass_20",
    });
    if (!result.ok) {
      expect(result.reason).toMatch(/Nothing pourable/i);
    }
  });

  it("refuses an unknown style word", () => {
    const result = findByAdjective("quaffable", catalog, {
      format: null,
      priceBand: null,
    });
    expect(result.ok).toBe(false);
  });
});

describe("86 substitutes", () => {
  it("offers a pourable stand-in for the wine that just ran out", () => {
    const result = substitutesFor(offerById("offer-shiraz-86"), catalog, "glass");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.matches.length).toBeGreaterThan(0);
    const ids = result.matches.map((row) => row.offer.id);
    expect(ids).not.toContain("offer-shiraz-86");
    for (const id of ids) {
      expect(catalog.eightySixedOfferIds.has(id)).toBe(false);
    }
  });
});

describe("guest reference fixtures", () => {
  for (const guest of REFERENCE_CASES) {
    it(`${guest.id}: ${guest.utterance}`, () => {
      const reference = findReference(guest.query);
      expect(reference).not.toBeNull();
      if (!reference) return;
      expect(reference.id).toBe(guest.expect.referenceId);

      const result = findSimilar(referenceTarget(reference), catalog, {
        format: guest.expect.format,
        priceBand: null,
      });

      if (!result.ok) return;

      const ids = result.matches.map((row) => row.offer.id);
      expect(ids.length).toBeGreaterThan(0);

      for (const id of ids) {
        expect(catalog.eightySixedOfferIds.has(id)).toBe(false);
        expect(result.candidateIds).toContain(id);
      }

      for (const forbidden of guest.expect.never ?? []) {
        expect(ids).not.toContain(forbidden);
      }

      if (guest.expect.anyOf) {
        expect(ids.some((id) => guest.expect.anyOf!.includes(id))).toBe(true);
      }
    });
  }
});
