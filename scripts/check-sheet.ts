/**
 * Eyeball the three-facet wine sheet against the real seeded list.
 * Run: npx tsx scripts/check-sheet.ts
 */
import { loadPublishedCatalog } from "../lib/catalog";
import { prisma } from "../lib/db";
import { formatCents } from "../lib/money";
import { buildWineSheet } from "../lib/sheet";

const SHOW = [
  "Arbois Poulsard",
  "Frappato",
  "Polish Hill Riesling",
  "Barbaresco",
  "East India Solera",
  "Skin Contact",
  "House Red",
  "Premier Chardonnay",
  "Von der Fels Riesling",
  "Gorgeous Shiraz",
];

async function main() {
  const venue = await prisma.venue.findFirst({ orderBy: { createdAt: "asc" } });
  if (!venue) throw new Error("No venue. Run npm run db:setup.");
  const loaded = await loadPublishedCatalog(venue.id);
  if (!loaded) throw new Error("No published list.");
  const { catalog } = loaded;

  let missingTaste = 0;
  let missingSimilar = 0;
  let missingPairs = 0;
  let missingReferences = 0;

  for (const offer of catalog.offers) {
    const sheet = buildWineSheet(offer, catalog);
    if (sheet.taste.words.length === 0) missingTaste += 1;
    if (sheet.similar.onList.length === 0) missingSimilar += 1;
    if (sheet.similar.references.length === 0) missingReferences += 1;
    if (sheet.pairs.length === 0) missingPairs += 1;
  }

  console.log(`\n=== ${catalog.offers.length} wines. Facets that would render empty ===`);
  console.log(`   no taste words:   ${missingTaste}`);
  console.log(`   no similar wine:  ${missingSimilar}`);
  console.log(`   no reference:     ${missingReferences}`);
  console.log(`   no pairing:       ${missingPairs}`);

  for (const cuvee of SHOW) {
    const offer = catalog.offers.find((row) => row.sku.cuvee === cuvee);
    if (!offer) continue;
    const sheet = buildWineSheet(offer, catalog);
    const price = sheet.glassPriceCents
      ? `${formatCents(sheet.glassPriceCents)} gl · ${formatCents(sheet.bottlePriceCents)}`
      : formatCents(sheet.bottlePriceCents);

    console.log(`\n\n${"─".repeat(64)}`);
    console.log(`${sheet.name}${sheet.eightySixed ? "   [86]" : ""}`);
    console.log(`${sheet.region}, ${sheet.country} · ${sheet.grapes.join(", ")} · ${price}`);

    console.log(`\n  TASTES LIKE  ${sheet.taste.line}`);
    for (const word of sheet.taste.words) {
      console.log(`     ${word.word.padEnd(11)} ${word.gloss}`);
    }
    console.log(`     house: "${sheet.taste.sellLine}"`);

    console.log(`\n  SIMILAR TO`);
    if (sheet.similar.references.length) {
      console.log(`     drinks like: ${sheet.similar.references.join(", ")}`);
    } else {
      console.log(`     drinks like: (nothing in the phrasebook is close)`);
    }
    for (const row of sheet.similar.onList) {
      console.log(
        `     ours: ${row.name} — ${row.because}${row.stretch ? "  [stretch]" : ""}`,
      );
    }

    console.log(`\n  PAIRS WITH`);
    if (sheet.pairs.length === 0) {
      console.log(`     (nothing on the menu)`);
    }
    for (const row of sheet.pairs) {
      console.log(
        `     ${row.dishName.padEnd(18)} ${row.source === "house" ? "[house]" : "[engine]"} ${row.because}`,
      );
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
