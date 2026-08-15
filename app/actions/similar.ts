"use server";

import { requireSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { findByAdjective, findSimilar, offerTarget } from "@/lib/similarity";
import { findReference, referenceById, referenceTarget } from "@/lib/references";
import type { Format, PriceBand, SimilarMatch } from "@/lib/types";

/** What the server tapped: a wine guests name, a style word, or one of ours. */
export type TargetRef =
  | { kind: "reference"; id: string }
  | { kind: "adjective"; id: string }
  | { kind: "offer"; id: string }
  | { kind: "search"; query: string };

export type SimilarActionResult =
  | {
      ok: true;
      lookupId: string;
      targetLabel: string;
      matches: SimilarMatch[];
      candidateCount: number;
      allStretch: boolean;
    }
  | { ok: false; error: string };

export async function runSimilar(input: {
  target: TargetRef;
  format: Format | null;
  priceBand: PriceBand | null;
  dishId: string | null;
}): Promise<SimilarActionResult> {
  const session = await requireSession();
  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) return { ok: false, error: "No published list." };
  const { catalog } = loaded;

  const options = {
    format: input.format,
    priceBand: input.priceBand,
    dishId: input.dishId,
    limit: 3,
  };

  const ref = input.target;
  const result = (() => {
    switch (ref.kind) {
      case "adjective":
        return findByAdjective(ref.id, catalog, options);
      case "reference": {
        const reference = referenceById(ref.id);
        if (!reference) return null;
        return findSimilar(referenceTarget(reference), catalog, options);
      }
      case "search": {
        const reference = findReference(ref.query);
        if (!reference) return null;
        return findSimilar(referenceTarget(reference), catalog, options);
      }
      case "offer": {
        const offer = catalog.offers.find((row) => row.id === ref.id);
        if (!offer) return null;
        return findSimilar(offerTarget(offer), catalog, options);
      }
    }
  })();

  if (!result) {
    return {
      ok: false,
      error: "We do not have that one in the phrasebook. Try a style word instead.",
    };
  }
  if (!result.ok) return { ok: false, error: result.reason };

  // Logged through the same table as the dish-first flow so the outcome buttons
  // and the manager's eval trail keep working. "any" records that the guest did
  // not constrain format or price.
  const event = await prisma.recommendationEvent.create({
    data: {
      venueId: session.venueId,
      dishId: input.dishId,
      priceBand: input.priceBand ?? "any",
      format: input.format ?? "any",
      justPick: false,
      candidateIds: JSON.stringify(result.candidateIds),
      shownIds: JSON.stringify(result.matches.map((row) => row.offer.id)),
      labels: JSON.stringify([result.target.id]),
    },
  });

  return {
    ok: true,
    lookupId: event.id,
    targetLabel: result.target.label,
    matches: result.matches,
    candidateCount: result.candidateIds.length,
    allStretch: result.matches.every((row) => row.stretch),
  };
}
