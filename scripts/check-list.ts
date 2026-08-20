/**
 * Check a venue CSV against the style vocabulary before anyone imports it.
 * Run: npx tsx scripts/check-list.ts docs/examples/list-template.csv
 */
import { readFileSync } from "node:fs";
import { analyseList, blockingIssues, isImportable } from "../lib/coverage";
import { parseListCsv } from "../lib/csv";
import { knownGrapeCount } from "../lib/style";

function main() {
  const path = process.argv[2];
  if (!path) {
    console.error("Usage: npx tsx scripts/check-list.ts path/to/list.csv");
    process.exit(1);
  }

  const csv = readFileSync(path, "utf8");
  const parsed = parseListCsv(csv);
  if (!parsed.ok) {
    console.error(parsed.error);
    process.exit(1);
  }

  const report = analyseList(parsed.rows);
  console.log(`${path}: ${report.rowCount} rows · ${knownGrapeCount()} grape priors`);
  console.log(
    `glasses ${report.glassPourCount} · serve-cold ${report.serveCold.length} · importable ${isImportable(report) ? "yes" : "no"}`,
  );
  const families = Object.entries(report.families)
    .map(([family, count]) => `${family} ${count}`)
    .join(" · ");
  if (families) console.log(families);

  for (const item of report.issues) {
    const where =
      item.rows?.length ? ` rows ${item.rows.join(",")}` : item.values?.length ? ` ${item.values.join(", ")}` : "";
    console.log(`[${item.severity}] ${item.code}:${where} — ${item.message}`);
  }

  if (blockingIssues(report).length > 0) process.exit(2);
}

main();
