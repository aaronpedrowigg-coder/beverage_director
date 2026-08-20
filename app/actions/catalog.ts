"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { analyseList, blockingIssues, isImportable } from "@/lib/coverage";
import { dollarsToCents, parseListCsv, splitTags, truthy, type CsvRow } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { canonicalGrape, normaliseColor, normaliseStyleTag } from "@/lib/style";

export async function toggleFeatured(offerId: string, featured: boolean) {
  const session = await requireSession("manager");
  const offer = await prisma.offer.findFirst({
    where: { id: offerId, list: { venueId: session.venueId } },
  });
  if (!offer) return { error: "Unknown wine." };
  await prisma.offer.update({ where: { id: offerId }, data: { featured } });
  revalidatePath("/manager");
  revalidatePath("/floor/brief");
  return { ok: true as const };
}

export async function updateSellLine(offerId: string, sellLine: string) {
  const session = await requireSession("manager");
  const offer = await prisma.offer.findFirst({
    where: { id: offerId, list: { venueId: session.venueId } },
  });
  if (!offer) return { error: "Unknown wine." };
  const clean = sellLine.replace(/\s+/g, " ").trim();
  if (clean.length < 8) return { error: "Sell line is too short to say out loud." };
  await prisma.offer.update({ where: { id: offerId }, data: { sellLine: clean } });
  revalidatePath("/manager");
  return { ok: true as const };
}

export async function upsertPairing(formData: FormData) {
  const session = await requireSession("manager");
  const dishId = String(formData.get("dishId") ?? "");
  const offerId = String(formData.get("offerId") ?? "");
  const sellLine = String(formData.get("sellLine") ?? "").trim();
  const priority = Number(formData.get("priority") ?? 1);

  const dish = await prisma.dish.findFirst({
    where: { id: dishId, venueId: session.venueId },
  });
  const offer = await prisma.offer.findFirst({
    where: { id: offerId, list: { venueId: session.venueId } },
  });
  if (!dish || !offer) return { error: "Dish or wine is not on this venue." };
  if (sellLine.length < 8) return { error: "Write a sentence the floor can say." };

  await prisma.housePairing.upsert({
    where: { dishId_offerId: { dishId, offerId } },
    create: { dishId, offerId, priority: Number.isFinite(priority) ? priority : 1, sellLine },
    update: { priority: Number.isFinite(priority) ? priority : 1, sellLine },
  });
  revalidatePath("/manager/pairings");
  revalidatePath("/floor/brief");
  return { ok: true as const };
}

export async function importCsv(csv: string, commit = false) {
  const session = await requireSession("manager");
  const list = await prisma.wineList.findFirst({
    where: { venueId: session.venueId, status: "published" },
    orderBy: { version: "desc" },
  });
  if (!list) return { error: "No published list." };

  const parsed = parseListCsv(csv);
  if (!parsed.ok) return { error: parsed.error };

  const report = analyseList(parsed.rows);
  const existing = await prisma.offer.findMany({
    where: { listId: list.id },
    include: { sku: true },
  });
  const byKey = new Map(
    existing.map((offer) => [offerKey(offer.sku.producer, offer.sku.cuvee, offer.sku.vintage), offer]),
  );

  let wouldCreate = 0;
  let wouldUpdate = 0;
  for (const row of parsed.rows) {
    if (dollarsToCents(row.bottle_price) == null) continue;
    if (byKey.has(offerKey(row.producer, row.cuvee, row.vintage))) wouldUpdate += 1;
    else wouldCreate += 1;
  }

  if (!commit) {
    return {
      ok: true as const,
      preview: true as const,
      created: 0,
      updated: 0,
      wouldCreate,
      wouldUpdate,
      report,
    };
  }

  if (!isImportable(report)) {
    const first = blockingIssues(report)[0];
    return {
      error: first ? first.message : "Fix the blocking issues before importing.",
      report,
    };
  }

  let created = 0;
  let updated = 0;
  for (const row of parsed.rows) {
    const written = await upsertRow(list.id, row, byKey);
    if (written === "created") created += 1;
    if (written === "updated") updated += 1;
  }

  revalidatePath("/manager");
  revalidatePath("/floor");
  return {
    ok: true as const,
    preview: false as const,
    created,
    updated,
    wouldCreate: created,
    wouldUpdate: updated,
    report,
  };
}

function offerKey(producer: string, cuvee: string, vintage: string): string {
  return `${producer.trim().toLowerCase()}|${cuvee.trim().toLowerCase()}|${vintage.trim().toLowerCase()}`;
}

async function upsertRow(
  listId: string,
  row: CsvRow,
  byKey: Map<string, { id: string; skuId: string }>,
) {
  const bottle = dollarsToCents(row.bottle_price);
  if (bottle == null) return "skipped";
  const skuData = {
    producer: row.producer,
    cuvee: row.cuvee,
    vintage: row.vintage,
    color: normaliseColor(row.color),
    region: row.region || "Unknown",
    country: row.country || "Unknown",
    grapes: JSON.stringify(splitTags(row.grapes).map((grape) => canonicalGrape(grape))),
    styleTags: JSON.stringify(splitTags(row.style_tags).map((tag) => normaliseStyleTag(tag))),
  };
  const offerData = {
    binNumber: row.bin || null,
    section: row.section || "other",
    glassPriceCents: dollarsToCents(row.glass_price),
    bottlePriceCents: bottle,
    posItemId: row.pos_item_id || null,
    featured: truthy(row.featured),
    crowdPleaser: truthy(row.crowd_pleaser),
    sellLine: row.sell_line.replace(/\s+/g, " ").trim(),
  };

  const key = offerKey(row.producer, row.cuvee, row.vintage);
  const existing = byKey.get(key);
  if (existing) {
    await prisma.sku.update({ where: { id: existing.skuId }, data: skuData });
    await prisma.offer.update({ where: { id: existing.id }, data: offerData });
    return "updated";
  }

  const sku = await prisma.sku.create({ data: skuData });
  const offer = await prisma.offer.create({
    data: { listId, skuId: sku.id, ...offerData },
  });
  byKey.set(key, { id: offer.id, skuId: sku.id });
  return "created";
}
