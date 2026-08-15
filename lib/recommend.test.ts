import { describe, expect, it } from "vitest";
import { GUEST_CASES } from "./fixtures/guest-cases";
import { testCatalog } from "./fixtures/test-catalog";
import { projectEightySix } from "./availability";
import { bandRange, offerPriceCents } from "./money";
import { recommend } from "./recommend";

const catalog = testCatalog();

describe("ID-constrained recommender", () => {
  it("never names an 86'd wine, even if it is a house pairing", () => {
    const result = recommend(
      { dishId: "dish-oysters", justPick: false, format: "glass", priceBand: "glass_16" },
      catalog,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.candidateIds).not.toContain("offer-shiraz-86");
    expect(result.shown.map((row) => row.offer.id)).not.toContain("offer-shiraz-86");
  });

  it("never emits an ID that was not in the candidate set", () => {
    const result = recommend(
      { dishId: "dish-sirloin", justPick: false, format: "bottle", priceBand: "bottle_80" },
      catalog,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const allowed = new Set(result.candidateIds);
    for (const row of result.shown) {
      expect(allowed.has(row.offer.id)).toBe(true);
    }
  });

  it("will not recommend a bottle-only wine as a glass", () => {
    const result = recommend(
      { dishId: null, justPick: true, format: "glass", priceBand: "glass_16" },
      catalog,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shown.map((row) => row.offer.id)).not.toContain("offer-chianti");
    expect(result.shown.map((row) => row.offer.id)).not.toContain("offer-barolo");
  });

  it("keeps every shown price inside the requested band", () => {
    const input = {
      dishId: null,
      justPick: true as const,
      format: "bottle" as const,
      priceBand: "bottle_80" as const,
    };
    const result = recommend(input, catalog);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { min, max } = bandRange(input.priceBand);
    for (const row of result.shown) {
      const price = offerPriceCents(
        row.offer.glassPriceCents,
        row.offer.bottlePriceCents,
        input.format,
      );
      expect(price).not.toBeNull();
      expect(price!).toBeGreaterThanOrEqual(min);
      expect(price!).toBeLessThanOrEqual(max);
    }
  });

  it("puts the higher-priority house pairing first when two are pourable", () => {
    const result = recommend(
      { dishId: "dish-sirloin", justPick: false, format: "bottle", priceBand: "bottle_80" },
      catalog,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shown[0]?.offer.id).toBe("offer-chianti");
    expect(result.shown.map((row) => row.offer.id)).toContain("offer-wrong-vintage");
  });

  it("ranks a live house pairing first when it is still pourable", () => {
    const result = recommend(
      { dishId: "dish-sirloin", justPick: false, format: "bottle", priceBand: "bottle_80" },
      catalog,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shown[0]?.offer.id).toBe("offer-chianti");
    expect(result.shown[0]?.source).toBe("house_pairing");
    expect(result.shown[0]?.sellLine).toMatch(/Steak/i);
  });

  it("uses the listing vintage, not a neighbouring year", () => {
    const result = recommend(
      { dishId: null, justPick: false, format: "bottle", priceBand: "bottle_80" },
      catalog,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const chard = result.shown.find((row) => row.offer.id === "offer-wrong-vintage");
    if (chard) {
      expect(chard.offer.sku.vintage).toBe("2022");
      expect(chard.sellLine).not.toMatch(/2021/);
    }
  });

  it("returns a clear miss instead of inventing a wine", () => {
    const empty = testCatalog({
      offers: catalog.offers.filter(
        (offer) => offer.glassPriceCents == null || offer.glassPriceCents > 1400,
      ),
    });
    const result = recommend(
      { dishId: null, justPick: true, format: "glass", priceBand: "glass_12" },
      empty,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.candidateIds).toEqual([]);
    expect(result.reason).toMatch(/Nothing in that band/i);
  });

  it("projects 86 from the latest append-only event", () => {
    const gone = projectEightySix([
      { offerId: "a", type: "eighty_sixed", createdAt: "2026-08-14T10:00:00Z" },
      { offerId: "a", type: "restored", createdAt: "2026-08-14T18:00:00Z" },
      { offerId: "b", type: "eighty_sixed", createdAt: "2026-08-14T19:00:00Z" },
    ]);
    expect(gone.has("a")).toBe(false);
    expect(gone.has("b")).toBe(true);
  });
});

describe("guest utterance fixtures", () => {
  for (const guest of GUEST_CASES) {
    it(`${guest.id}: ${guest.utterance}`, () => {
      const result = recommend(guest.input, catalog);
      if (result.ok) {
        expect(result.shown.length).toBeGreaterThanOrEqual(guest.expect.minShown ?? 0);
        expect(result.shown.length).toBeLessThanOrEqual(guest.expect.maxShown ?? 3);
        for (const row of result.shown) {
          expect(catalog.eightySixedOfferIds.has(row.offer.id)).toBe(false);
          expect(result.candidateIds).toContain(row.offer.id);
        }
        if (guest.expect.requireHouseIfAvailable) {
          const liveHouse = catalog.pairings.filter(
            (pairing) =>
              pairing.dishId === guest.input.dishId &&
              result.candidateIds.includes(pairing.offerId),
          );
          if (liveHouse.length > 0) {
            expect(result.shown.some((row) => row.source === "house_pairing")).toBe(true);
          }
        }
      } else {
        expect(guest.expect.emptyOk || (guest.expect.minShown ?? 1) === 0).toBe(true);
        expect(result.ok).toBe(false);
      }
    });
  }
});
