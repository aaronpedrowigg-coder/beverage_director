"use client";

import { useMemo, useState, useTransition } from "react";
import { runRecommend } from "@/app/actions/recommend";
import { recordOutcome } from "@/app/actions/outcomes";
import { bandLabel, formatCents, offerPriceCents } from "@/lib/money";
import { displayName } from "@/lib/recommend";
import type {
  CatalogDish,
  Format,
  OfferLabel,
  OutcomeResult,
  PriceBand,
  RankedOffer,
} from "@/lib/types";
import { BOTTLE_BANDS, GLASS_BANDS } from "@/lib/types";

const LABEL_COPY: Record<OfferLabel, string> = {
  safe: "Safe",
  interesting: "Interesting",
  spend: "If they're spending",
};

export function RecommendFlow({ dishes }: { dishes: CatalogDish[] }) {
  const [dishId, setDishId] = useState<string | null>(null);
  const [justPick, setJustPick] = useState(false);
  const [format, setFormat] = useState<Format | null>(null);
  const [priceBand, setPriceBand] = useState<PriceBand | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [recommendationId, setRecommendationId] = useState<string | null>(null);
  const [shown, setShown] = useState<RankedOffer[]>([]);
  const [outcomes, setOutcomes] = useState<Record<string, OutcomeResult>>({});

  const bands = format === "bottle" ? BOTTLE_BANDS : GLASS_BANDS;
  const ready = Boolean((justPick || dishId) && format && priceBand);

  const starters = useMemo(
    () => dishes.filter((dish) => dish.course === "starter"),
    [dishes],
  );
  const mains = useMemo(
    () => dishes.filter((dish) => dish.course === "main"),
    [dishes],
  );
  const after = useMemo(
    () => dishes.filter((dish) => dish.course === "dessert"),
    [dishes],
  );

  function pickFood(next: { justPick?: boolean; dishId?: string | null }) {
    setJustPick(Boolean(next.justPick));
    setDishId(next.justPick ? null : (next.dishId ?? null));
    setShown([]);
    setRecommendationId(null);
    setOutcomes({});
    setError(null);
  }

  function go() {
    if (!format || !priceBand) return;
    start(async () => {
      const result = await runRecommend({
        dishId: justPick ? null : dishId,
        justPick,
        format,
        priceBand,
      });
      if (result.ok) {
        setShown(result.shown);
        setRecommendationId(result.recommendationId);
        setError(null);
        return;
      }
      setError(result.error);
      setShown([]);
      setRecommendationId(null);
    });
  }

  function mark(offerId: string, result: OutcomeResult) {
    if (!recommendationId) return;
    start(async () => {
      await recordOutcome(recommendationId, offerId, result);
      setOutcomes((current) => ({ ...current, [offerId]: result }));
      if (result === "eighty_sixed") {
        setShown((current) => current.filter((row) => row.offer.id !== offerId));
      }
    });
  }

  return (
    <div className="space-y-7">
      <section className="space-y-3">
        <Step n={1} title="What are they eating?" />
        <button
          type="button"
          className="tap w-full text-lg font-semibold"
          data-on={justPick}
          onClick={() => pickFood({ justPick: true })}
        >
          Just pick for me
        </button>
        <Group label="Starters" items={starters} dishId={dishId} onPick={pickFood} />
        <Group label="Mains" items={mains} dishId={dishId} onPick={pickFood} />
        <Group label="After" items={after} dishId={dishId} onPick={pickFood} />
      </section>

      <section className="space-y-3">
        <Step n={2} title="Glass or bottle?" />
        <div className="grid grid-cols-2 gap-2">
          {(["glass", "bottle"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className="tap text-center text-lg capitalize"
              data-on={format === value}
              onClick={() => {
                setFormat(value);
                setPriceBand(null);
                setShown([]);
              }}
            >
              {value}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <Step n={3} title="How much?" />
        <div className="grid grid-cols-2 gap-2">
          {bands.map((band) => (
            <button
              key={band}
              type="button"
              className="tap text-center"
              data-on={priceBand === band}
              disabled={!format}
              onClick={() => {
                setPriceBand(band);
                setShown([]);
              }}
            >
              {bandLabel(band)}
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        className="tap w-full bg-paper text-center text-xl font-semibold text-ink"
        disabled={!ready || pending}
        onClick={go}
      >
        {pending ? "Checking the list…" : "Three options"}
      </button>

      {error ? (
        <p className="rounded-2xl border border-crush/40 bg-crush/10 px-4 py-3 text-crush">
          {error}
        </p>
      ) : null}

      {shown.length > 0 ? (
        <section className="space-y-3">
          <p className="text-sm uppercase tracking-[0.16em] text-paper-mute">
            Say this. You decide. The model does not.
          </p>
          {shown.map((row) => (
            <article
              key={row.offer.id}
              className="rounded-3xl border border-paper/10 bg-ink-50 p-4 shadow-floor"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.16em] text-amber">
                  {LABEL_COPY[row.label]}
                  {row.source === "house_pairing" ? " · house" : ""}
                </span>
                <span className="font-semibold text-amber">
                  {formatCents(
                    offerPriceCents(
                      row.offer.glassPriceCents,
                      row.offer.bottlePriceCents,
                      format ?? "glass",
                    ) ?? 0,
                  )}
                </span>
              </div>
              <h3 className="font-display text-2xl leading-tight">
                {displayName(row.offer)}
              </h3>
              <p className="mt-1 text-sm text-paper-dim">
                {row.offer.sku.region} · {row.offer.binNumber ?? "no bin"}
              </p>
              <p className="mt-3 text-lg">{row.sellLine}</p>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {(["sold", "declined", "eighty_sixed", "wrong"] as const).map((result) => (
                  <button
                    key={result}
                    type="button"
                    className="tap min-h-[48px] px-1 text-center text-xs uppercase tracking-wide"
                    data-on={outcomes[row.offer.id] === result}
                    onClick={() => mark(row.offer.id, result)}
                  >
                    {result === "eighty_sixed" ? "86" : result}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </div>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <h2 className="flex items-center gap-3 text-lg">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-paper text-sm font-bold text-ink">
        {n}
      </span>
      {title}
    </h2>
  );
}

function Group({
  label,
  items,
  dishId,
  onPick,
}: {
  label: string;
  items: CatalogDish[];
  dishId: string | null;
  onPick: (next: { dishId: string }) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs uppercase tracking-[0.16em] text-paper-mute">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        {items.map((dish) => (
          <button
            key={dish.id}
            type="button"
            className="tap"
            data-on={dishId === dish.id}
            onClick={() => onPick({ dishId: dish.id })}
          >
            {dish.name}
          </button>
        ))}
      </div>
    </div>
  );
}
