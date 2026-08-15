"use client";

import { useState, useTransition } from "react";
import { markEightySixed, restoreOffer } from "@/app/actions/availability";
import { toggleFeatured, updateSellLine } from "@/app/actions/catalog";
import { formatCents } from "@/lib/money";
import { displayName } from "@/lib/recommend";
import type { CatalogOffer } from "@/lib/types";

export function ManagerList({
  offers,
  eightySixedIds,
}: {
  offers: CatalogOffer[];
  eightySixedIds: string[];
}) {
  const gone = new Set(eightySixedIds);
  const [query, setQuery] = useState("");
  const [pending, start] = useTransition();
  const filtered = offers.filter((offer) => {
    const hay = `${displayName(offer)} ${offer.posItemId ?? ""} ${offer.binNumber ?? ""}`.toLowerCase();
    return hay.includes(query.toLowerCase());
  });

  return (
    <div className="space-y-4">
      <input
        className="tap w-full"
        placeholder="Search producer, POS, bin"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {filtered.map((offer) => (
        <article key={offer.id} className="space-y-3 rounded-3xl border border-paper/10 bg-ink-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-2xl leading-tight">{displayName(offer)}</p>
              <p className="text-sm text-paper-dim">
                {offer.section} · bin {offer.binNumber ?? "—"} · POS {offer.posItemId ?? "unmapped"}
              </p>
              <p className="text-amber">
                {offer.glassPriceCents ? `${formatCents(offer.glassPriceCents)} gl · ` : "no glass · "}
                {formatCents(offer.bottlePriceCents)} bt
              </p>
            </div>
            {gone.has(offer.id) ? (
              <span className="text-sm text-crush">86</span>
            ) : null}
          </div>
          <SellLineEditor offerId={offer.id} initial={offer.sellLine} />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="tap text-center text-sm"
              data-on={offer.featured}
              disabled={pending}
              onClick={() => start(() => { void toggleFeatured(offer.id, !offer.featured); })}
            >
              {offer.featured ? "Featured" : "Feature"}
            </button>
            <button
              type="button"
              className="tap text-center text-sm"
              disabled={pending}
              onClick={() =>
                start(() => {
                  void (gone.has(offer.id) ? restoreOffer(offer.id) : markEightySixed(offer.id));
                })
              }
            >
              {gone.has(offer.id) ? "Restore" : "86"}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

function SellLineEditor({ offerId, initial }: { offerId: string; initial: string }) {
  const [value, setValue] = useState(initial);
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <textarea
        className="tap min-h-[88px] w-full"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button
        type="button"
        className="tap w-full text-center text-sm"
        disabled={pending || value === initial}
        onClick={() =>
          start(async () => {
            const result = await updateSellLine(offerId, value);
            setMessage(result.error ?? "Saved");
          })
        }
      >
        Save sell line
      </button>
      {message ? <p className="text-sm text-paper-mute">{message}</p> : null}
    </div>
  );
}
