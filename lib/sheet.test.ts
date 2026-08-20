import { describe, expect, it } from "vitest";
import { testCatalog } from "./fixtures/test-catalog";
import { pairDish } from "./pairing";
import { buildWineSheet, nearestReferences } from "./sheet";
import { deriveStyleProfile } from "./style";
import type { CatalogOffer } from "./types";

const catalog = testCatalog();

function offerById(id: string): CatalogOffer {
  const found = catalog.offers.find((row) => row.id === id);
  if (!found) throw new Error(`Test offer ${id} missing`);
  return found;
}

function sheet(id: string) {
  return buildWineSheet(offerById(id), catalog);
}

function dish(id: string) {
  const found = catalog.dishes.find((row) => row.id === id);
  if (!found) throw new Error(`Test dish ${id} missing`);
  return found;
}

describe("the three facets are always there", () => {
  it("answers taste, similarity and pairing in one call", () => {
    const result = sheet("offer-chianti");
    expect(result.taste.words.length).toBeGreaterThan(0);
    expect(result.taste.sellLine.length).toBeGreaterThan(0);
    expect(result.similar.onList.length).toBeGreaterThan(0);
    expect(result.similar.references.length).toBeGreaterThan(0);
    expect(result.pairs.length).toBeGreaterThan(0);
  });

  it("fills every facet for every wine on the list", () => {
    for (const offer of catalog.offers) {
      const result = buildWineSheet(offer, catalog);
      expect(result.taste.words.length, `${result.name} taste`).toBeGreaterThan(0);
      expect(result.similar.onList.length, `${result.name} similar`).toBeGreaterThan(0);
      expect(result.pairs.length, `${result.name} pairs`).toBeGreaterThan(0);
    }
  });

  it("carries the POS id and bin through, since that is the seam", () => {
    const result = sheet("offer-chianti");
    expect(result.posItemId).toBe("POS-R8");
    expect(result.binNumber).toBe("R8");
  });
});

describe("similarity inside a sheet keeps the 86 guarantee", () => {
  it("never offers an 86'd wine as something similar", () => {
    for (const offer of catalog.offers) {
      const result = buildWineSheet(offer, catalog);
      const ids = result.similar.onList.map((row) => row.offerId);
      expect(ids).not.toContain("offer-shiraz-86");
    }
  });

  it("never suggests the wine itself", () => {
    const result = sheet("offer-chianti");
    expect(result.similar.onList.map((row) => row.offerId)).not.toContain(
      "offer-chianti",
    );
  });

  it("still answers for a wine that has gone 86, so a stand-in is findable", () => {
    const result = sheet("offer-shiraz-86");
    expect(result.eightySixed).toBe(true);
    expect(result.similar.onList.length).toBeGreaterThan(0);
    for (const row of result.similar.onList) {
      expect(catalog.eightySixedOfferIds.has(row.offerId)).toBe(false);
    }
  });

  it("names off-list wines a guest would recognise", () => {
    const result = sheet("offer-menetou");
    expect(result.similar.references.join(" ")).toMatch(/Sancerre|Sauvignon/i);
  });

  it("does not claim a reference is close when it is not", () => {
    const refs = nearestReferences(offerById("offer-skin"));
    // A skin-contact amber should not be described as Champagne or Port.
    expect(refs.map((row) => row.label).join(" ")).not.toMatch(/Champagne|Port/i);
  });
});

describe("pairing puts the house first", () => {
  it("lists the house pairing before anything the engine derived", () => {
    const result = sheet("offer-chianti");
    expect(result.pairs[0].source).toBe("house");
    expect(result.pairs[0].dishName).toBe("Sirloin");
    expect(result.pairs[0].because).toMatch(/Chianti/i);
  });

  it("does not repeat a dish the house already covered", () => {
    const result = sheet("offer-chianti");
    const sirloins = result.pairs.filter((row) => row.dishId === "dish-sirloin");
    expect(sirloins).toHaveLength(1);
  });

  it("gives a reason a server can actually say", () => {
    const result = sheet("offer-barolo");
    for (const pair of result.pairs) {
      expect(pair.because.length).toBeGreaterThan(0);
    }
  });
});

describe("pairing rules reflect how food and wine actually behave", () => {
  it("only sends a sweet wine to dessert", () => {
    const sticky = deriveStyleProfile(offerById("offer-dessert").sku);
    const dry = deriveStyleProfile(offerById("offer-chianti").sku);
    expect(pairDish(sticky, dish("dish-tart"))).not.toBeNull();
    expect(pairDish(dry, dish("dish-tart"))).toBeNull();
  });

  it("refuses a tannic red with chilli and accepts something softer", () => {
    const tannic = deriveStyleProfile(offerById("offer-barolo").sku);
    const soft = deriveStyleProfile(offerById("offer-grenache").sku);
    expect(pairDish(tannic, dish("dish-pork"))).toBeNull();
    expect(pairDish(soft, dish("dish-pork"))).not.toBeNull();
  });

  it("wants grip with a steak, not a delicate white", () => {
    const grippy = deriveStyleProfile(offerById("offer-barolo").sku);
    const white = deriveStyleProfile(offerById("offer-house-white").sku);
    expect(pairDish(grippy, dish("dish-sirloin"))).not.toBeNull();
    expect(pairDish(white, dish("dish-sirloin"))).toBeNull();
  });

  it("keeps a tannic red away from raw shellfish", () => {
    const tannic = deriveStyleProfile(offerById("offer-barolo").sku);
    expect(pairDish(tannic, dish("dish-oysters"))).toBeNull();
  });

  it("pairs a full low-acid white on weight rather than leaving it empty", () => {
    // A Condrieu has no cutting power at all, and before this rule existed it
    // matched nothing on the whole menu while its own house note said chicken.
    const condrieu = deriveStyleProfile({
      ...offerById("offer-house-white").sku,
      grapes: ["Viognier"],
      styleTags: [],
    });
    expect(condrieu.axes.weight).toBeGreaterThanOrEqual(3);
    expect(condrieu.axes.acid).toBeLessThanOrEqual(2);

    const richPlate = { id: "dish-chicken", name: "Roast chicken", course: "main", styleHints: ["rich"] };
    const matched = pairDish(condrieu, richPlate);
    expect(matched).not.toBeNull();
    expect(matched?.because).toMatch(/weight/i);
  });

  it("still keeps that wine away from a fatty plate", () => {
    // Weight alone does not earn a fatty dish. Duck is rich *and* fatty, and a
    // wine with neither acid nor tannin has nothing to cut it with.
    const condrieu = deriveStyleProfile({
      ...offerById("offer-house-white").sku,
      grapes: ["Viognier"],
      styleTags: [],
    });
    expect(pairDish(condrieu, dish("dish-duck"))).toBeNull();
  });
});

describe("colour constrains structure", () => {
  it("never gives a white wine tannin", () => {
    // "structured" on an oaked Chardonnay used to read as grip, which made it
    // come out "grippy" and matched it against no white reference at all.
    const profile = deriveStyleProfile({
      ...offerById("offer-wrong-vintage").sku,
      styleTags: ["oaky", "structured"],
    });
    expect(profile.family).toBe("white");
    expect(profile.axes.tannin).toBe(0);
  });

  it("reads structured as acid on a white and as grip on a red", () => {
    const white = deriveStyleProfile({
      ...offerById("offer-wrong-vintage").sku,
      styleTags: ["structured"],
    });
    const red = deriveStyleProfile({
      ...offerById("offer-chianti").sku,
      styleTags: ["structured"],
    });
    expect(white.axes.acid).toBeGreaterThanOrEqual(3);
    expect(white.axes.tannin).toBe(0);
    expect(red.axes.tannin).toBeGreaterThanOrEqual(3);
  });

  it("does not describe a white as grippy", () => {
    const profile = deriveStyleProfile({
      ...offerById("offer-wrong-vintage").sku,
      styleTags: ["oaky", "structured"],
    });
    const sheetForWhite = buildWineSheet(
      { ...offerById("offer-wrong-vintage"), sku: { ...offerById("offer-wrong-vintage").sku, styleTags: ["oaky", "structured"] } },
      catalog,
    );
    expect(profile.axes.tannin).toBe(0);
    expect(sheetForWhite.taste.words.map((word) => word.word)).not.toContain("grippy");
  });
});

describe("pub-menu pairing hints", () => {
  it("sends bubbles at fried food and keeps a heavy red away", () => {
    const bubbles = deriveStyleProfile(offerById("offer-house-white").sku);
    const sparkling = deriveStyleProfile({
      ...offerById("offer-house-white").sku,
      color: "sparkling",
      grapes: ["Prosecco"],
      styleTags: ["sparkling"],
    });
    const heavy = deriveStyleProfile(offerById("offer-shiraz-86").sku);
    const schnitzel = {
      id: "dish-schnitzel",
      name: "Chicken schnitzel",
      course: "main",
      styleHints: ["fried", "rich"],
    };
    expect(pairDish(sparkling, schnitzel)?.because).toMatch(/bubbles/i);
    expect(pairDish(heavy, schnitzel)).toBeNull();
    expect(bubbles.family).toBe("white");
  });

  it("wants acid next to citrus and refuses a low-acid white", () => {
    const racy = deriveStyleProfile(offerById("offer-menetou").sku);
    const flabby = deriveStyleProfile({
      ...offerById("offer-house-white").sku,
      grapes: ["Viognier"],
      styleTags: [],
    });
    const lime = {
      id: "dish-sorbet",
      name: "Sorbet",
      course: "dessert",
      styleHints: ["citrus"],
    };
    expect(pairDish(racy, lime)?.because).toMatch(/lime|acid/i);
    expect(pairDish(flabby, lime)).toBeNull();
  });

  it("pairs dry acid or bubbles with olives, not oak", () => {
    const racy = deriveStyleProfile(offerById("offer-menetou").sku);
    const oaky = deriveStyleProfile({
      ...offerById("offer-wrong-vintage").sku,
      styleTags: ["oaky"],
    });
    const olives = {
      id: "dish-olives",
      name: "Olives",
      course: "starter",
      styleHints: ["salty"],
    };
    expect(pairDish(racy, olives)?.score).toBeGreaterThan(0);
    expect(pairDish(oaky, olives)).toBeNull();
  });
});
