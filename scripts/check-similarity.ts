/**
 * Eyeball the wine-first engine against the real seeded list.
 * Run: npx tsx scripts/check-similarity.ts
 */
import { loadPublishedCatalog } from "../lib/catalog";
import { prisma } from "../lib/db";
import { displayName } from "../lib/recommend";
import { findByAdjective, findSimilar, offerTarget, substitutesFor } from "../lib/similarity";
import { findReference, referenceTarget } from "../lib/references";
import { adjectivesFor, deriveStyleProfile, styleLine } from "../lib/style";
import { formatCents } from "../lib/money";

const QUERIES: { say: string; query: string; format: "glass" | "bottle" }[] = [
  { say: "I usually drink Sancerre.", query: "sancerre", format: "glass" },
  { say: "Anything like Cloudy Bay?", query: "cloudy bay", format: "glass" },
  { say: "We had a Barolo in Italy.", query: "barolo", format: "bottle" },
  { say: "Just a big red.", query: "barossa shiraz", format: "bottle" },
  { say: "A nice light Pinot.", query: "pinot noir", format: "glass" },
  { say: "Pinot Grigio, nothing sweet.", query: "pinot grigio", format: "glass" },
  { say: "Big buttery Chardonnay.", query: "oaked chardonnay", format: "bottle" },
  { say: "We always order Rioja.", query: "rioja", format: "bottle" },
  { say: "Something weird. Orange?", query: "orange wine", format: "glass" },
  { say: "Chablis, or closest.", query: "chablis", format: "bottle" },
  { say: "Beaujolais?", query: "beaujolais", format: "bottle" },
  { say: "Grüner Veltliner.", query: "gruner", format: "bottle" },
];

async function main() {
  const venue = await prisma.venue.findFirst({ orderBy: { createdAt: "asc" } });
  if (!venue) throw new Error("No venue. Run npm run db:setup.");
  const loaded = await loadPublishedCatalog(venue.id);
  if (!loaded) throw new Error("No published list.");
  const { catalog } = loaded;

  console.log(`\n=== ${venue.name}: ${catalog.offers.length} offers, ${catalog.eightySixedOfferIds.size} 86'd ===`);

  console.log("\n\n### 1. Guest names a wine we do not pour\n");
  for (const item of QUERIES) {
    const reference = findReference(item.query);
    if (!reference) {
      console.log(`"${item.say}" -> NO REFERENCE MATCH for "${item.query}"`);
      continue;
    }
    const result = findSimilar(referenceTarget(reference), catalog, {
      format: item.format,
      priceBand: null,
      limit: 3,
    });
    console.log(`"${item.say}"  [${reference.label} · ${item.format}]`);
    if (!result.ok) {
      console.log(`   MISS: ${result.reason}`);
      continue;
    }
    for (const match of result.matches) {
      const price =
        item.format === "glass" ? match.offer.glassPriceCents : match.offer.bottlePriceCents;
      console.log(
        `   ${displayName(match.offer)} — ${formatCents(price ?? 0)} · d=${match.distance.toFixed(2)}`,
      );
      console.log(`      ${match.headline}`);
    }
    console.log("");
  }

  console.log("\n### 2. What is this obscure wine like? (on-list -> on-list)\n");
  for (const cuvee of ["Arbois Poulsard", "Vat 1 Semillon", "SP68 Bianco", "East India Solera"]) {
    const offer = catalog.offers.find((row) => row.sku.cuvee === cuvee);
    if (!offer) continue;
    const profile = deriveStyleProfile(offer.sku);
    console.log(`${displayName(offer)}  [${styleLine(profile)}]`);
    console.log(
      `   axes: weight ${profile.axes.weight} acid ${profile.axes.acid} tannin ${profile.axes.tannin} sweet ${profile.axes.sweetness} oak ${profile.axes.oak} aroma ${profile.axes.aroma}`,
    );
    const result = findSimilar(offerTarget(offer), catalog, {
      format: "bottle",
      priceBand: null,
      limit: 2,
    });
    if (result.ok) {
      for (const match of result.matches) {
        console.log(`   -> ${displayName(match.offer)} (d=${match.distance.toFixed(2)})`);
        console.log(`      ${match.headline}`);
      }
    }
    console.log("");
  }

  console.log("\n### 3. Adjective search\n");
  for (const word of ["crunchy", "grippy", "plush", "taut", "creamy", "funky", "bold", "off-dry"]) {
    const result = findByAdjective(word, catalog, {
      format: null,
      priceBand: null,
      limit: 3,
    });
    if (!result.ok) {
      console.log(`${word}: ${result.reason}`);
      continue;
    }
    console.log(
      `${word}: ${result.matches.map((row) => displayName(row.offer)).join(" | ")}`,
    );
  }

  console.log("\n\n### 4. Substitute for an 86'd wine\n");
  for (const id of catalog.eightySixedOfferIds) {
    const offer = catalog.offers.find((row) => row.id === id);
    if (!offer) continue;
    const format = offer.glassPriceCents ? "glass" : "bottle";
    const result = substitutesFor(offer, catalog, format);
    console.log(`86: ${displayName(offer)} (${format})`);
    if (result.ok) {
      for (const match of result.matches) {
        console.log(`   -> ${displayName(match.offer)} — ${match.headline}`);
      }
    }
    console.log("");
  }

  console.log("\n### 5. Adjective coverage across the list\n");
  const counts = new Map<string, number>();
  for (const offer of catalog.offers) {
    for (const adjective of adjectivesFor(deriveStyleProfile(offer.sku))) {
      counts.set(adjective.word, (counts.get(adjective.word) ?? 0) + 1);
    }
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  for (const [word, count] of sorted) {
    console.log(`   ${word.padEnd(12)} ${count}`);
  }
  const uncovered = catalog.offers.filter(
    (offer) => adjectivesFor(deriveStyleProfile(offer.sku)).length === 0,
  );
  console.log(`\n   wines with no adjective at all: ${uncovered.length}`);
  for (const offer of uncovered) {
    console.log(`      ${displayName(offer)}`);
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
