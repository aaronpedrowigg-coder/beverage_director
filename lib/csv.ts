/**
 * Shared list CSV. One human-checked file is the ingest path. No OCR.
 *
 * Required: producer, cuvee, vintage, color, bottle_price, sell_line.
 * Vintage mistakes are how you sell the wrong year, so this parser never
 * "fixes" a cell. It only splits rows and reports what it cannot use.
 */

export const REQUIRED_COLUMNS = [
  "producer",
  "cuvee",
  "vintage",
  "color",
  "bottle_price",
  "sell_line",
] as const;

export const OPTIONAL_COLUMNS = [
  "region",
  "country",
  "grapes",
  "style_tags",
  "section",
  "glass_price",
  "bin",
  "pos_item_id",
  "featured",
  "crowd_pleaser",
] as const;

export type CsvRow = {
  producer: string;
  cuvee: string;
  vintage: string;
  color: string;
  region: string;
  country: string;
  grapes: string;
  style_tags: string;
  section: string;
  glass_price: string;
  bottle_price: string;
  bin: string;
  pos_item_id: string;
  sell_line: string;
  featured: string;
  crowd_pleaser: string;
  /** Spreadsheet row number, header = 1. */
  line: number;
};

export type ParseCsvResult =
  | { ok: true; rows: CsvRow[]; header: string[] }
  | { ok: false; error: string; rows: CsvRow[]; header: string[] };

export function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        current += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
      continue;
    }
    if (char === ",") {
      out.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  out.push(current.trim());
  return out;
}

export function splitTags(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(/[|,;/]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function dollarsToCents(value: string | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || /^(poa|n\/a|tba|tbc|-)$/i.test(trimmed)) return null;
  const cleaned = trimmed.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

export function truthy(value: string | undefined): boolean {
  const folded = (value ?? "").trim().toLowerCase();
  return folded === "1" || folded === "true" || folded === "yes" || folded === "y";
}

export function wineName(row: Pick<CsvRow, "producer" | "cuvee" | "vintage">): string {
  return `${row.producer} ${row.cuvee} ${row.vintage}`.replace(/\s+/g, " ").trim();
}

export function parseListCsv(csv: string): ParseCsvResult {
  const lines = csv.split(/\r?\n/);
  const nonempty = lines
    .map((line, index) => ({ line: line.trim(), number: index + 1 }))
    .filter((row) => row.line.length > 0 && !row.line.startsWith("#"));

  if (nonempty.length < 2) {
    return { ok: false, error: "Need a header and at least one row.", rows: [], header: [] };
  }

  const header = splitCsvLine(nonempty[0].line).map((cell) => cell.toLowerCase());
  const missing = REQUIRED_COLUMNS.filter((column) => !header.includes(column));
  if (missing.length > 0) {
    return {
      ok: false,
      error: `Missing column: ${missing.join(", ")}`,
      rows: [],
      header,
    };
  }

  const rows: CsvRow[] = nonempty.slice(1).map((row) => {
    const cells = splitCsvLine(row.line);
    const get = (key: string) => cells[header.indexOf(key)] ?? "";
    return {
      producer: get("producer"),
      cuvee: get("cuvee"),
      vintage: get("vintage"),
      color: get("color"),
      region: get("region"),
      country: get("country"),
      grapes: get("grapes"),
      style_tags: get("style_tags"),
      section: get("section"),
      glass_price: get("glass_price"),
      bottle_price: get("bottle_price"),
      bin: get("bin"),
      pos_item_id: get("pos_item_id"),
      sell_line: get("sell_line"),
      featured: get("featured"),
      crowd_pleaser: get("crowd_pleaser"),
      line: row.number,
    };
  });

  return { ok: true, rows, header };
}

/** Back-compat alias used by older tests. */
export function parseCsv(csv: string): { rows: CsvRow[]; error?: string } {
  const parsed = parseListCsv(csv);
  return parsed.ok
    ? { rows: parsed.rows }
    : { rows: parsed.rows, error: parsed.error };
}
