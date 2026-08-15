"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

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

export async function importCsv(csv: string) {
  const session = await requireSession("manager");
  const list = await prisma.wineList.findFirst({
    where: { venueId: session.venueId, status: "published" },
    orderBy: { version: "desc" },
  });
  if (!list) return { error: "No published list." };

  const lines = csv.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2) return { error: "Need a header and at least one row." };
  const header = splitCsv(lines[0]).map((cell) => cell.toLowerCase());
  const required = ["producer", "cuvee", "vintage", "color", "bottle_price", "sell_line"];
  for (const key of required) {
    if (!header.includes(key)) return { error: `Missing column: ${key}` };
  }

  let created = 0;
  for (const line of lines.slice(1)) {
    const cells = splitCsv(line);
    const row = Object.fromEntries(header.map((key, index) => [key, cells[index] ?? ""]));
    const bottle = dollarsToCents(row.bottle_price);
    if (bottle == null) continue;
    const sku = await prisma.sku.create({
      data: {
        producer: row.producer,
        cuvee: row.cuvee,
        vintage: row.vintage,
        color: row.color,
        region: row.region || "Unknown",
        country: row.country || "Unknown",
        grapes: JSON.stringify(splitTags(row.grapes)),
        styleTags: JSON.stringify(splitTags(row.style_tags)),
      },
    });
    await prisma.offer.create({
      data: {
        listId: list.id,
        skuId: sku.id,
        binNumber: row.bin || null,
        section: row.section || "other",
        glassPriceCents: dollarsToCents(row.glass_price),
        bottlePriceCents: bottle,
        posItemId: row.pos_item_id || null,
        featured: row.featured === "1" || row.featured === "true",
        sellLine: row.sell_line,
      },
    });
    created += 1;
  }

  revalidatePath("/manager");
  return { ok: true as const, created };
}

function splitTags(value: string | undefined): string[] {
  if (!value) return [];
  return value.split(/[|,]/).map((part) => part.trim()).filter(Boolean);
}

function dollarsToCents(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value.replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}

function splitCsv(line: string): string[] {
  const out: string[] = [];
  let current = "";
  let quoted = false;
  for (const char of line) {
    if (char === '"') {
      quoted = !quoted;
      continue;
    }
    if (char === "," && !quoted) {
      out.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  out.push(current.trim());
  return out;
}
