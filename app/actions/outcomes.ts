"use server";

import { revalidatePath } from "next/cache";
import { markEightySixed } from "./availability";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { OutcomeResult } from "@/lib/types";

export async function recordOutcome(
  recommendationId: string,
  offerId: string,
  result: OutcomeResult,
) {
  const session = await requireSession();
  const rec = await prisma.recommendationEvent.findFirst({
    where: { id: recommendationId, venueId: session.venueId },
  });
  if (!rec) return { error: "Unknown recommendation." };

  await prisma.outcome.create({
    data: { recommendationId, offerId, result },
  });

  if (result === "eighty_sixed") {
    await markEightySixed(offerId, "Marked 86 from a rec card");
  }

  revalidatePath("/manager");
  return { ok: true as const };
}
