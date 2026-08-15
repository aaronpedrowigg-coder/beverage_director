"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function markEightySixed(offerId: string, note?: string) {
  const session = await requireSession();
  const offer = await prisma.offer.findFirst({
    where: { id: offerId, list: { venueId: session.venueId } },
  });
  if (!offer) return { error: "Unknown wine on this list." };

  await prisma.availabilityEvent.create({
    data: {
      venueId: session.venueId,
      offerId,
      type: "eighty_sixed",
      note: note || null,
      createdBy: session.role,
    },
  });
  revalidatePath("/floor");
  revalidatePath("/floor/eighty-six");
  revalidatePath("/floor/brief");
  revalidatePath("/manager");
  return { ok: true as const };
}

export async function restoreOffer(offerId: string) {
  const session = await requireSession();
  const offer = await prisma.offer.findFirst({
    where: { id: offerId, list: { venueId: session.venueId } },
  });
  if (!offer) return { error: "Unknown wine on this list." };

  await prisma.availabilityEvent.create({
    data: {
      venueId: session.venueId,
      offerId,
      type: "restored",
      createdBy: session.role,
    },
  });
  revalidatePath("/floor");
  revalidatePath("/floor/eighty-six");
  revalidatePath("/floor/brief");
  revalidatePath("/manager");
  return { ok: true as const };
}
