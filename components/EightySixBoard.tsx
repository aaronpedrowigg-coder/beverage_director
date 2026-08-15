"use client";

import { useTransition } from "react";
import { markEightySixed, restoreOffer } from "@/app/actions/availability";
import { formatCents } from "@/lib/money";
import { displayName } from "@/lib/recommend";
import type { CatalogOffer } from "@/lib/types";

export function EightySixBoard({
  offers,
  eightySixedIds,
}: {
  offers: CatalogOffer[];
  eightySixedIds: string[];
}) {
  const gone = new Set(eightySixedIds);
  const [pending, start] = useTransition();

  const live = offers.filter((offer) => !gone.has(offer.id));
  const dead = offers.filter((offer) => gone.has(offer.id));

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="font-display text-2xl">86 now</h2>
        {dead.length === 0 ? (
          <p className="text-paper-dim">Nothing 86&apos;d. Keep it that way.</p>
        ) : (
          dead.map((offer) => (
            <Row
              key={offer.id}
              offer={offer}
              gone
              pending={pending}
              onClick={() => start(() => { void restoreOffer(offer.id); })}
            />
          ))
        )}
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-2xl">Still pourable</h2>
        {live.map((offer) => (
          <Row
            key={offer.id}
            offer={offer}
            gone={false}
            pending={pending}
            onClick={() => start(() => { void markEightySixed(offer.id); })}
          />
        ))}
      </section>
    </div>
  );
}

function Row({
  offer,
  gone,
  pending,
  onClick,
}: {
  offer: CatalogOffer;
  gone: boolean;
  pending: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-paper/10 bg-ink-50 p-3">
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl leading-tight">{displayName(offer)}</p>
        <p className="text-sm text-paper-dim">
          {offer.binNumber ?? "—"} · {offer.section}
          {offer.glassPriceCents ? ` · ${formatCents(offer.glassPriceCents)} gl` : ""}
          {` · ${formatCents(offer.bottlePriceCents)} bt`}
        </p>
      </div>
      <button
        type="button"
        className={`tap min-h-[48px] px-3 text-sm ${gone ? "" : "bg-crush text-paper"}`}
        disabled={pending}
        onClick={onClick}
      >
        {gone ? "Back" : "86"}
      </button>
    </div>
  );
}
