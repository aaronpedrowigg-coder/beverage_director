import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyseList, blockingIssues, isImportable } from "./coverage";
import { parseCsv, parseListCsv } from "./csv";
import { adjectivesFor, canonicalGrape, deriveStyleProfile, familyFromColor } from "./style";
import type { CatalogSku } from "./types";

function sku(partial: Partial<CatalogSku> & Pick<CatalogSku, "color">): CatalogSku {
  return {
    producer: "Test",
    cuvee: "Wine",
    vintage: "2024",
    region: "Test",
    country: "AU",
    grapes: [],
    styleTags: [],
    vegan: "unknown",
    organic: "unknown",
    abvTenths: null,
    ...partial,
  };
}

describe("grape and tag normalisation", () => {
  it("maps Ploussard to poulsard", () => {
    expect(canonicalGrape("Ploussard")).toBe("poulsard");
  });

  it("maps Garnacha and Mataro onto grapes we already know", () => {
    expect(canonicalGrape("Garnacha")).toBe("grenache");
    expect(canonicalGrape("Mataro")).toBe("mourvedre");
  });

  it("treats amber as orange so a Georgian skin-contact is not a mystery colour", () => {
    expect(familyFromColor("amber")).toBe("orange");
  });

  it("applies a spaced skin-contact tag the same as the hyphenated one", () => {
    const spaced = deriveStyleProfile(sku({ color: "amber", styleTags: ["skin contact"] }));
    const hyphen = deriveStyleProfile(sku({ color: "orange", styleTags: ["skin-contact"] }));
    expect(spaced.family).toBe("orange");
    expect(spaced.production).toContain("skin-contact");
    expect(spaced.axes.tannin).toBe(hyphen.axes.tannin);
  });
});

describe("production tags actually clamp the profile", () => {
  it("keeps pet-nat light, dry and racy", () => {
    const profile = deriveStyleProfile(
      sku({ color: "sparkling", grapes: ["Chenin Blanc"], styleTags: ["pet-nat"] }),
    );
    expect(profile.axes.acid).toBeGreaterThanOrEqual(3);
    expect(profile.axes.weight).toBeLessThanOrEqual(2);
    expect(profile.axes.oak).toBeLessThanOrEqual(1);
    expect(profile.production).toContain("pet-nat");
  });

  it("keeps carbonic gamay light and aromatic", () => {
    const profile = deriveStyleProfile(
      sku({ color: "red", grapes: ["Gamay"], styleTags: ["carbonic"] }),
    );
    expect(profile.axes.tannin).toBeLessThanOrEqual(2);
    expect(profile.axes.weight).toBeLessThanOrEqual(2);
    expect(profile.axes.aroma).toBeGreaterThanOrEqual(3);
  });

  it("does not call a clean biodynamic wine funky", () => {
    const profile = deriveStyleProfile(
      sku({ color: "white", grapes: ["Chardonnay"], styleTags: ["biodynamic", "low-sulphur"] }),
    );
    expect(profile.production).toEqual(expect.arrayContaining(["biodynamic", "low-sulphur"]));
    expect(adjectivesFor(profile).map((word) => word.id)).not.toContain("funky");
  });

  it("still calls skin-contact funky", () => {
    const profile = deriveStyleProfile(
      sku({ color: "orange", grapes: ["Rkatsiteli"], styleTags: ["skin-contact"] }),
    );
    expect(adjectivesFor(profile).map((word) => word.id)).toContain("funky");
  });
});

describe("serve cold", () => {
  it("flags a chilled gamay and not a Barossa shiraz", () => {
    const gamay = deriveStyleProfile(
      sku({ color: "red", grapes: ["Gamay"], styleTags: ["carbonic", "light-red"] }),
    );
    const shiraz = deriveStyleProfile(
      sku({ color: "red", grapes: ["Shiraz"], styleTags: ["heavy"] }),
    );
    expect(gamay.serveCold).toBe(true);
    expect(shiraz.serveCold).toBe(false);
  });

  it("does not badge whites — they are already served cold", () => {
    const white = deriveStyleProfile(sku({ color: "white", grapes: ["Riesling"] }));
    expect(white.serveCold).toBe(false);
  });
});

describe("list coverage", () => {
  it("accepts the template as-is", () => {
    const csv = readFileSync("docs/examples/list-template.csv", "utf8");
    const { rows } = parseCsv(csv);
    const report = analyseList(rows);
    expect(report.ok).toBe(true);
    expect(report.rowCount).toBe(8);
    expect(report.unknownColors).toEqual([]);
    expect(report.serveCold.some((name) => /Gamay/i.test(name))).toBe(true);
  });

  it("does not treat amber, skin contact or Ploussard as unknown after normalisation", () => {
    const report = analyseList([
      {
        producer: "Test",
        cuvee: "Ploussard",
        vintage: "2022",
        color: "amber",
        region: "Jura",
        country: "FR",
        grapes: "Ploussard",
        style_tags: "skin contact, natty",
        section: "orange",
        glass_price: "",
        bottle_price: "92",
        bin: "",
        pos_item_id: "POS-1",
        sell_line: "Amber Jura, serve it cool.",
        featured: "",
        crowd_pleaser: "",
      },
    ]);
    expect(report.unknownColors).toEqual([]);
    expect(report.unknownGrapes).toEqual([]);
    expect(report.unknownTags).toEqual([]);
    expect(report.ok).toBe(true);
  });

  it("blocks import when a row has no sell line or no price", () => {
    const report = analyseList([
      {
        producer: "Test",
        cuvee: "Wine",
        vintage: "NV",
        color: "white",
        region: "Rias Baixas",
        country: "Spain",
        grapes: "Albarino",
        style_tags: "mineral",
        section: "White",
        glass_price: "",
        bottle_price: "POA",
        bin: "",
        pos_item_id: "POS-1",
        sell_line: "",
        featured: "",
        crowd_pleaser: "",
      },
    ]);
    expect(report.ok).toBe(false);
    expect(blockingIssues(report).some((item) => item.code === "missing_sell_line")).toBe(true);
    expect(blockingIssues(report).some((item) => item.code === "unusable_price")).toBe(true);
    expect(isImportable(report)).toBe(false);
  });

  it("blocks duplicate producer/cuvee/vintage rows", () => {
    const row = {
      producer: "Test",
      cuvee: "Wine",
      vintage: "2024",
      color: "red",
      region: "Beaujolais",
      country: "France",
      grapes: "Gamay",
      style_tags: "carbonic, juicy",
      section: "Red",
      glass_price: "12",
      bottle_price: "58",
      bin: "1",
      pos_item_id: "POS-1",
      sell_line: "Chilled and juicy.",
      featured: "",
      crowd_pleaser: "true",
    };
    const report = analyseList([row, { ...row, pos_item_id: "POS-2" }]);
    expect(report.ok).toBe(false);
    expect(blockingIssues(report).some((item) => item.code === "duplicate_offer")).toBe(true);
  });

  it("flags the messy fixture without inventing a fix", () => {
    const csv = readFileSync("lib/fixtures/messy-list.csv", "utf8");
    const parsed = parseListCsv(csv);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const report = analyseList(parsed.rows);
    expect(report.ok).toBe(false);
    expect(report.unknownGrapes).toContain("Madeupgrape");
    expect(report.unknownTags).toContain("glou-glou");
    expect(report.unknownColors).toContain("gold");
  });
});
