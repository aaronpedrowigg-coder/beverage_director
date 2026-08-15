"use server";

import { requireSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { recommend } from "@/lib/recommend";
import type { Format, PriceBand, RecommendInput } from "@/lib/types";

export type RecommendActionResult =
  | { ok: true; recommendationId: string; shown: import("@/lib/types").RankedOffer[]; candidateCount: number }
  | { ok: false; error: string; candidateIds?: string[] };

export async function runRecommend(input: RecommendInput): Promise<RecommendActionResult> {
  const session = await requireSession();
  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) return { ok: false, error: "No published list." };

  const result = recommend(input, loaded.catalog);
  if (!result.ok) {
    return {
      ok: false,
      error: result.reason,
      candidateIds: result.candidateIds,
    };
  }

  const event = await prisma.recommendationEvent.create({
    data: {
      venueId: session.venueId,
      dishId: input.dishId,
      priceBand: input.priceBand,
      format: input.format,
      justPick: input.justPick,
      candidateIds: JSON.stringify(result.candidateIds),
      shownIds: JSON.stringify(result.shown.map((row) => row.offer.id)),
      labels: JSON.stringify(result.shown.map((row) => row.label)),
    },
  });

  return {
    ok: true,
    recommendationId: event.id,
    shown: result.shown,
    candidateCount: result.candidateIds.length,
  };
}

export async function parseRecommendFields(raw: {
  dishId: string | null;
  justPick: boolean;
  format: string;
  priceBand: string;
}): Promise<RecommendInput | { error: string }> {
  if (raw.format !== "glass" && raw.format !== "bottle") {
    return { error: "Pick glass or bottle." };
  }
  return {
    dishId: raw.justPick ? null : raw.dishId,
    justPick: raw.justPick,
    format: raw.format as Format,
    priceBand: raw.priceBand as PriceBand,
  };
}
