import { dollarsToCents, splitTags, wineName, type CsvRow } from "./csv";
import {
  canonicalGrape,
  deriveStyleProfile,
  isKnownColor,
  isKnownGrape,
  isKnownStyleTag,
  normaliseColor,
  normaliseStyleTag,
} from "./style";
import type { CatalogOffer, CatalogSku, StyleFamily } from "./types";

export type CoverageIssue = {
  code: string;
  severity: "block" | "warn";
  message: string;
  rows?: number[];
  values?: string[];
};

export type ListCoverage = {
  ok: boolean;
  rowCount: number;
  glassPourCount: number;
  serveCold: string[];
  families: Partial<Record<StyleFamily, number>>;
  unknownGrapes: string[];
  unknownColors: string[];
  unknownTags: string[];
  missingSellLines: number[];
  unusablePrices: number[];
  duplicates: string[];
  issues: CoverageIssue[];
};

const MIN_SELL_LINE = 8;

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function issue(
  code: string,
  severity: CoverageIssue["severity"],
  message: string,
  extra: Partial<CoverageIssue> = {},
): CoverageIssue {
  return { code, severity, message, ...extra };
}

export function analyseList(rows: Array<Omit<CsvRow, "line"> & { line?: number }>): ListCoverage {
  const normalised: CsvRow[] = rows.map((row, index) => ({
    producer: row.producer ?? "",
    cuvee: row.cuvee ?? "",
    vintage: row.vintage ?? "",
    color: row.color ?? "",
    region: row.region ?? "",
    country: row.country ?? "",
    grapes: row.grapes ?? "",
    style_tags: row.style_tags ?? "",
    section: row.section ?? "",
    glass_price: row.glass_price ?? "",
    bottle_price: row.bottle_price ?? "",
    bin: row.bin ?? "",
    pos_item_id: row.pos_item_id ?? "",
    sell_line: row.sell_line ?? "",
    featured: row.featured ?? "",
    crowd_pleaser: row.crowd_pleaser ?? "",
    line: row.line ?? index + 2,
  }));
  const unknownGrapes: string[] = [];
  const unknownColors: string[] = [];
  const unknownTags: string[] = [];
  const missingSellLines: number[] = [];
  const unusablePrices: number[] = [];
  const serveCold: string[] = [];
  const families: Partial<Record<StyleFamily, number>> = {};
  const seen = new Map<string, number>();
  const duplicates: string[] = [];
  const issues: CoverageIssue[] = [];

  for (const row of normalised) {
    const key = `${row.producer.toLowerCase()}|${row.cuvee.toLowerCase()}|${row.vintage.toLowerCase()}`;
    const previous = seen.get(key);
    if (previous) {
      duplicates.push(`${wineName(row)} (rows ${previous} and ${row.line})`);
    } else {
      seen.set(key, row.line);
    }

    if (!isKnownColor(row.color)) unknownColors.push(row.color || "(blank)");
    for (const grape of splitTags(row.grapes)) {
      if (!isKnownGrape(grape)) unknownGrapes.push(grape);
    }
    for (const tag of splitTags(row.style_tags)) {
      if (!isKnownStyleTag(tag)) unknownTags.push(tag);
    }

    const sell = row.sell_line.replace(/\s+/g, " ").trim();
    if (sell.length < MIN_SELL_LINE) missingSellLines.push(row.line);
    if (dollarsToCents(row.bottle_price) == null) unusablePrices.push(row.line);

    if (isKnownColor(row.color)) {
      const profile = deriveStyleProfile(asSku(row));
      families[profile.family] = (families[profile.family] ?? 0) + 1;
      if (profile.serveCold) serveCold.push(wineName(row));
    }
  }

  if (normalised.length === 0) {
    issues.push(issue("empty", "block", "The file has no wine rows."));
  }
  if (unknownColors.length > 0) {
    issues.push(
      issue("unknown_color", "block", "Colour has to be one the floor can filter on.", {
        values: uniqueSorted(unknownColors),
      }),
    );
  }
  if (missingSellLines.length > 0) {
    issues.push(
      issue("missing_sell_line", "block", "Every wine needs a sentence the floor can say.", {
        rows: missingSellLines,
      }),
    );
  }
  if (unusablePrices.length > 0) {
    issues.push(
      issue("unusable_price", "block", "Bottle price has to be a number, not POA.", {
        rows: unusablePrices,
      }),
    );
  }
  if (duplicates.length > 0) {
    issues.push(
      issue("duplicate_offer", "block", "Producer, cuvée and vintage already appear on this list.", {
        values: duplicates,
      }),
    );
  }
  if (unknownGrapes.length > 0) {
    issues.push(
      issue("unknown_grape", "warn", "No prior for these grapes — the profile will fall back to colour.", {
        values: uniqueSorted(unknownGrapes),
      }),
    );
  }
  if (unknownTags.length > 0) {
    issues.push(
      issue("unknown_tag", "warn", "These style tags are not in the vocabulary, so they will be ignored.", {
        values: uniqueSorted(unknownTags),
      }),
    );
  }

  const noTasteWords = normalised.filter((row) => {
    if (!isKnownColor(row.color) || dollarsToCents(row.bottle_price) == null) return false;
    const profile = deriveStyleProfile(asSku(row));
    return profile.axes.weight === 0 && profile.axes.acid === 0;
  });
  if (noTasteWords.length > 0) {
    issues.push(
      issue("no_taste", "warn", "These rows did not produce a usable structural profile.", {
        rows: noTasteWords.map((row) => row.line),
      }),
    );
  }

  const blocking = issues.filter((item) => item.severity === "block");
  return {
    ok: blocking.length === 0 && normalised.length > 0,
    rowCount: normalised.length,
    glassPourCount: normalised.filter((row) => dollarsToCents(row.glass_price) != null).length,
    serveCold,
    families,
    unknownGrapes: uniqueSorted(unknownGrapes),
    unknownColors: uniqueSorted(unknownColors),
    unknownTags: uniqueSorted(unknownTags),
    missingSellLines,
    unusablePrices,
    duplicates,
    issues,
  };
}

export function blockingIssues(report: ListCoverage): CoverageIssue[] {
  return report.issues.filter((item) => item.severity === "block");
}

export function isImportable(report: ListCoverage): boolean {
  return report.ok && blockingIssues(report).length === 0 && report.rowCount > 0;
}

export function asSku(row: CsvRow): CatalogSku {
  return {
    producer: row.producer,
    cuvee: row.cuvee,
    vintage: row.vintage,
    color: normaliseColor(row.color),
    region: row.region || "Unknown",
    country: row.country || "Unknown",
    grapes: splitTags(row.grapes).map((grape) => canonicalGrape(grape)),
    styleTags: splitTags(row.style_tags).map((tag) => normaliseStyleTag(tag)),
    vegan: "unknown",
    organic: "unknown",
    abvTenths: null,
  };
}

export function asOffer(row: CsvRow, id = `csv-${row.line}`): CatalogOffer | null {
  const bottle = dollarsToCents(row.bottle_price);
  if (bottle == null) return null;
  return {
    id,
    sku: asSku(row),
    binNumber: row.bin || null,
    section: row.section || "other",
    glassPriceCents: dollarsToCents(row.glass_price),
    bottlePriceCents: bottle,
    featured: /^(1|true|yes)$/i.test(row.featured),
    crowdPleaser: /^(1|true|yes)$/i.test(row.crowd_pleaser),
    sellLine: row.sell_line.replace(/\s+/g, " ").trim(),
    posItemId: row.pos_item_id || null,
  };
}
