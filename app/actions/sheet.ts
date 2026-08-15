"use server";

import { requireSession } from "@/lib/auth";
import { loadPublishedCatalog } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { findReference, referenceById, referenceTarget } from "@/lib/references";
import {
  buildWineSheet,
  offersByDish,
  offersByName,
  offersBySimilarity,
  offersByTaste,
} from "@/lib/sheet";
import { offerTarget } from "@/lib/similarity";
import { adjectiveById } from "@/lib/style";
import type { CatalogOffer, WineSheet } from "@/lib/types";

/** The three ways in, plus a plain name lookup for staff who know what they want. */
export type Direction =
  | { kind: "taste"; adjectiveId: string }
  | { kind: "similar"; referenceId: string }
  | { kind: "similarToOurs"; offerId: string }
  | { kind: "pairs"; dishId: string }
  | { kind: "name"; query: string };

export type BrowseResult =
  | { ok: true; label: string; lookupId: string; sheets: WineSheet[] }
  | { ok: false; error: string };

const MAX_SHORTLIST = 6;

/**
 * Every lookup is recorded through the same table as the dish-first flow, so the
 * outcome buttons and the manager's eval trail work identically whichever door a
 * server came in through. "any" records that they did not constrain format or
 * price, which in this flow is the normal case.
 */
async function logLookup(
  venueId: string,
  label: string,
  candidateIds: string[],
  shownIds: string[],
  dishId: string | null,
): Promise<string> {
  const event = await prisma.recommendationEvent.create({
    data: {
      venueId,
      dishId,
      priceBand: "any",
      format: "any",
      justPick: false,
      candidateIds: JSON.stringify(candidateIds),
      shownIds: JSON.stringify(shownIds),
      labels: JSON.stringify([label]),
    },
  });
  return event.id;
}

export async function browseWines(direction: Direction): Promise<BrowseResult> {
  const session = await requireSession();
  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) return { ok: false, error: "No published list." };
  const { catalog } = loaded;

  const resolved = ((): { label: string; offers: CatalogOffer[] } | null => {
    switch (direction.kind) {
      case "taste": {
        const adjective = adjectiveById(direction.adjectiveId);
        if (!adjective) return null;
        return {
          label: adjective.word,
          offers: offersByTaste(catalog, direction.adjectiveId),
        };
      }
      case "similar": {
        const reference =
          referenceById(direction.referenceId) ?? findReference(direction.referenceId);
        if (!reference) return null;
        return {
          label: reference.label,
          offers: offersBySimilarity(catalog, referenceTarget(reference), MAX_SHORTLIST),
        };
      }
      case "similarToOurs": {
        const offer = catalog.offers.find((row) => row.id === direction.offerId);
        if (!offer) return null;
        return {
          label: `like our ${offer.sku.cuvee}`,
          offers: offersBySimilarity(catalog, offerTarget(offer), MAX_SHORTLIST),
        };
      }
      case "pairs": {
        const dish = catalog.dishes.find((row) => row.id === direction.dishId);
        if (!dish) return null;
        return { label: dish.name, offers: offersByDish(catalog, direction.dishId) };
      }
      case "name":
        return {
          label: direction.query,
          offers: offersByName(catalog, direction.query),
        };
    }
  })();

  if (!resolved) return { ok: false, error: "Could not read that request." };

  const offers = resolved.offers.slice(0, MAX_SHORTLIST);
  if (offers.length === 0) {
    return {
      ok: false,
      error: `Nothing pourable matches ${resolved.label} tonight.`,
    };
  }

  const sheets = offers.map((offer) => buildWineSheet(offer, catalog));

  const lookupId = await logLookup(
    session.venueId,
    `${direction.kind}:${resolved.label}`,
    catalog.offers
      .filter((offer) => !catalog.eightySixedOfferIds.has(offer.id))
      .map((offer) => offer.id),
    offers.map((offer) => offer.id),
    direction.kind === "pairs" ? direction.dishId : null,
  );

  return { ok: true, label: resolved.label, lookupId, sheets };
}

/** Follow-on lookup when a server taps a "similar to" link or searches by name. */
export async function getSheet(
  offerId: string,
): Promise<
  { ok: true; lookupId: string; sheet: WineSheet } | { ok: false; error: string }
> {
  const session = await requireSession();
  const loaded = await loadPublishedCatalog(session.venueId);
  if (!loaded) return { ok: false, error: "No published list." };

  const offer = loaded.catalog.offers.find((row) => row.id === offerId);
  if (!offer) return { ok: false, error: "Not on tonight's list." };

  const lookupId = await logLookup(
    session.venueId,
    `lookup:${offer.sku.cuvee}`,
    [offer.id],
    [offer.id],
    null,
  );

  return { ok: true, lookupId, sheet: buildWineSheet(offer, loaded.catalog) };
}
