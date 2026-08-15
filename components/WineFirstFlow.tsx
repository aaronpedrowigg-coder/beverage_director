"use client";

import { useMemo, useState, useTransition } from "react";
import { runSimilar, type TargetRef } from "@/app/actions/similar";
import { recordOutcome } from "@/app/actions/outcomes";
import { bandLabel, formatCents, offerPriceCents } from "@/lib/money";
import { displayName } from "@/lib/recommend";
import { REFERENCES, referencesByFamily } from "@/lib/references";
import { ADJECTIVES, AXIS_LABEL } from "@/lib/style";
import { BOTTLE_BANDS, GLASS_BANDS, STYLE_AXES } from "@/lib/types";
import type {
  CatalogDish,
  CatalogOffer,
  Format,
  OutcomeResult,
  PriceBand,
  SimilarMatch,
  StyleFamily,
} from "@/lib/types";

type Mode = "named" | "word" | "ours";

const FAMILY_COPY: Record<StyleFamily, string> = {
  sparkling: "Bubbles",
  white: "White",
  orange: "Orange",
  rose: "Rosé",
  red: "Red",
  fortified: "Fortified & sweet",
};

export function WineFirstFlow({
  offers,
  eightySixedIds,
  dishes,
}: {
  offers: CatalogOffer[];
  eightySixedIds: string[];
  dishes: CatalogDish[];
}) {
  const eightySixed = useMemo(() => new Set(eightySixedIds), [eightySixedIds]);
  const [mode, setMode] = useState<Mode>("named");
  const [target, setTarget] = useState<TargetRef | null>(null);
  const [targetLabel, setTargetLabel] = useState<string>("");
  const [query, setQuery] = useState("");
  const [ourQuery, setOurQuery] = useState("");

  const [format, setFormat] = useState<Format | null>(null);
  const [priceBand, setPriceBand] = useState<PriceBand | null>(null);
  const [dishId, setDishId] = useState<string | null>(null);
  const [foodOpen, setFoodOpen] = useState(false);

  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [lookupId, setLookupId] = useState<string | null>(null);
  const [matches, setMatches] = useState<SimilarMatch[]>([]);
  const [allStretch, setAllStretch] = useState(false);
  const [outcomes, setOutcomes] = useState<Record<string, OutcomeResult>>({});

  const bands = format === "bottle" ? BOTTLE_BANDS : GLASS_BANDS;
  const groups = useMemo(() => referencesByFamily(), []);

  const referenceHits = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return null;
    return REFERENCES.filter(
      (reference) =>
        reference.label.toLowerCase().includes(needle) ||
        reference.aliases.some((alias) => alias.includes(needle)),
    ).slice(0, 6);
  }, [query]);

  const ourHits = useMemo(() => {
    const needle = ourQuery.trim().toLowerCase();
    // 86'd wines float to the top: needing a stand-in is the urgent version of
    // this question, and the one a server is asking mid-service.
    const sorted = [...offers].sort((a, b) => {
      const goneA = eightySixed.has(a.id) ? 0 : 1;
      const goneB = eightySixed.has(b.id) ? 0 : 1;
      if (goneA !== goneB) return goneA - goneB;
      return displayName(a).localeCompare(displayName(b));
    });
    if (!needle) return sorted.slice(0, 8);
    return sorted
      .filter((offer) => displayName(offer).toLowerCase().includes(needle))
      .slice(0, 8);
  }, [offers, ourQuery, eightySixed]);

  function choose(next: TargetRef, label: string) {
    setTarget(next);
    setTargetLabel(label);
    setMatches([]);
    setLookupId(null);
    setOutcomes({});
    setError(null);
  }

  function switchMode(next: Mode) {
    setMode(next);
    setTarget(null);
    setTargetLabel("");
    setMatches([]);
    setLookupId(null);
    setError(null);
  }

  function go() {
    if (!target) return;
    start(async () => {
      const result = await runSimilar({ target, format, priceBand, dishId });
      if (result.ok) {
        setMatches(result.matches);
        setLookupId(result.lookupId);
        setTargetLabel(result.targetLabel);
        setAllStretch(result.allStretch);
        setError(null);
        return;
      }
      setError(result.error);
      setMatches([]);
      setLookupId(null);
    });
  }

  function mark(offerId: string, result: OutcomeResult) {
    if (!lookupId) return;
    start(async () => {
      await recordOutcome(lookupId, offerId, result);
      setOutcomes((current) => ({ ...current, [offerId]: result }));
      if (result === "eighty_sixed") {
        setMatches((current) => current.filter((row) => row.offer.id !== offerId));
      }
    });
  }

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ["named", "They said…"],
            ["word", "Style word"],
            ["ours", "Ours"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className="tap text-center text-sm"
            data-on={mode === value}
            onClick={() => switchMode(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "named" ? (
        <section className="space-y-3">
          <Step title="What wine did they name?" />
          <p className="text-sm text-paper-mute">
            Usually something we do not pour. We will find the closest thing we do.
          </p>
          <input
            className="tap w-full"
            placeholder="Sancerre, Cloudy Bay, Barolo…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {referenceHits ? (
            <div className="space-y-2">
              {referenceHits.length === 0 ? (
                <p className="text-sm text-paper-mute">
                  Not in the phrasebook. Try a style word instead.
                </p>
              ) : (
                referenceHits.map((reference) => (
                  <button
                    key={reference.id}
                    type="button"
                    className="tap w-full"
                    data-on={target?.kind === "reference" && target.id === reference.id}
                    onClick={() =>
                      choose({ kind: "reference", id: reference.id }, reference.label)
                    }
                  >
                    <span className="font-semibold">{reference.label}</span>
                    <span className="mt-1 block text-sm text-paper-mute">
                      {reference.because}
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.family} className="space-y-2">
                <p className="text-xs uppercase tracking-[0.16em] text-paper-mute">
                  {FAMILY_COPY[group.family]}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {group.items.map((reference) => (
                    <button
                      key={reference.id}
                      type="button"
                      className="tap text-sm"
                      data-on={
                        target?.kind === "reference" && target.id === reference.id
                      }
                      onClick={() =>
                        choose({ kind: "reference", id: reference.id }, reference.label)
                      }
                    >
                      {reference.label}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      ) : null}

      {mode === "word" ? (
        <section className="space-y-3">
          <Step title="How did they describe it?" />
          <p className="text-sm text-paper-mute">
            Every word here is checked against the wine&apos;s own numbers.
          </p>
          <div className="space-y-2">
            {ADJECTIVES.map((adjective) => (
              <button
                key={adjective.id}
                type="button"
                className="tap w-full"
                data-on={target?.kind === "adjective" && target.id === adjective.id}
                onClick={() =>
                  choose({ kind: "adjective", id: adjective.id }, adjective.word)
                }
              >
                <span className="font-semibold capitalize">{adjective.word}</span>
                <span className="mt-1 block text-sm text-paper-mute">
                  {adjective.gloss}
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {mode === "ours" ? (
        <section className="space-y-3">
          <Step title="Which of ours are they asking about?" />
          <p className="text-sm text-paper-mute">
            For learning the list, or for finding a stand-in when one goes 86.
            Anything 86&apos;d is listed first.
          </p>
          <input
            className="tap w-full"
            placeholder="Search our list…"
            value={ourQuery}
            onChange={(event) => setOurQuery(event.target.value)}
          />
          <div className="space-y-2">
            {ourHits.map((offer) => (
              <button
                key={offer.id}
                type="button"
                className="tap w-full text-sm"
                data-on={target?.kind === "offer" && target.id === offer.id}
                onClick={() =>
                  choose({ kind: "offer", id: offer.id }, displayName(offer))
                }
              >
                <span className="font-semibold">
                  {eightySixed.has(offer.id) ? (
                    <span className="mr-2 rounded bg-crush/20 px-1.5 py-0.5 text-xs uppercase tracking-wide text-crush">
                      86
                    </span>
                  ) : null}
                  {displayName(offer)}
                </span>
                <span className="mt-1 block text-paper-mute">
                  {offer.sku.region} · {offer.binNumber ?? "no bin"}
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <Step title="Glass or bottle?" hint="optional" />
        <div className="grid grid-cols-3 gap-2">
          {(["glass", "bottle"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className="tap text-center capitalize"
              data-on={format === value}
              onClick={() => {
                setFormat(format === value ? null : value);
                setPriceBand(null);
                setMatches([]);
              }}
            >
              {value}
            </button>
          ))}
          <button
            type="button"
            className="tap text-center"
            data-on={format === null}
            onClick={() => {
              setFormat(null);
              setPriceBand(null);
              setMatches([]);
            }}
          >
            Either
          </button>
        </div>

        {format ? (
          <div className="grid grid-cols-2 gap-2">
            {bands.map((band) => (
              <button
                key={band}
                type="button"
                className="tap text-center text-sm"
                data-on={priceBand === band}
                onClick={() => {
                  setPriceBand(priceBand === band ? null : band);
                  setMatches([]);
                }}
              >
                {bandLabel(band)}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <section className="space-y-3">
        <button
          type="button"
          className="tap w-full text-left"
          onClick={() => setFoodOpen((open) => !open)}
        >
          <span className="text-sm uppercase tracking-[0.16em] text-paper-mute">
            Eating something? {foodOpen ? "−" : "+"}
          </span>
          <span className="mt-1 block">
            {dishId
              ? (dishes.find((dish) => dish.id === dishId)?.name ?? "Food")
              : "Optional — narrows to house pairings"}
          </span>
        </button>
        {foodOpen ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="tap text-sm"
              data-on={dishId === null}
              onClick={() => {
                setDishId(null);
                setMatches([]);
              }}
            >
              No food
            </button>
            {dishes.map((dish) => (
              <button
                key={dish.id}
                type="button"
                className="tap text-sm"
                data-on={dishId === dish.id}
                onClick={() => {
                  setDishId(dish.id);
                  setMatches([]);
                }}
              >
                {dish.name}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <button
        type="button"
        className="tap w-full bg-paper text-center text-xl font-semibold text-ink"
        disabled={!target || pending}
        onClick={go}
      >
        {pending ? "Checking tonight's list…" : "What we pour that's close"}
      </button>

      {error ? (
        <p className="rounded-2xl border border-crush/40 bg-crush/10 px-4 py-3 text-crush">
          {error}
        </p>
      ) : null}

      {matches.length > 0 ? (
        <section className="space-y-3">
          <p className="text-sm uppercase tracking-[0.16em] text-paper-mute">
            {allStretch
              ? `Nothing close to ${targetLabel}. Be honest about it.`
              : `Closest to ${targetLabel} on tonight's list`}
          </p>
          {matches.map((row) => (
            <article
              key={row.offer.id}
              className="rounded-3xl border border-paper/10 bg-ink-50 p-4 shadow-floor"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <span
                  className={`text-xs uppercase tracking-[0.16em] ${
                    row.stretch ? "text-crush" : "text-amber"
                  }`}
                >
                  {row.stretch ? "Stretch" : row.sameGrape ? "Same grape" : "Close"}
                </span>
                <span className="font-semibold text-amber">
                  {priceFor(row, format)}
                </span>
              </div>

              <h3 className="font-display text-2xl leading-tight">
                {displayName(row.offer)}
              </h3>
              <p className="mt-1 text-sm text-paper-dim">
                {row.offer.sku.region} · {row.offer.binNumber ?? "no bin"}
                {row.offer.posItemId ? ` · POS ${row.offer.posItemId}` : ""}
              </p>

              <p className="mt-3 text-lg">{row.headline}</p>
              <p className="mt-2 text-sm text-paper-dim">{row.offer.sellLine}</p>

              <AxisBars match={row} />

              <div className="mt-4 grid grid-cols-4 gap-2">
                {(["sold", "declined", "eighty_sixed", "wrong"] as const).map(
                  (result) => (
                    <button
                      key={result}
                      type="button"
                      className="tap min-h-[48px] px-1 text-center text-xs uppercase tracking-wide"
                      data-on={outcomes[row.offer.id] === result}
                      onClick={() => mark(row.offer.id, result)}
                    >
                      {result === "eighty_sixed" ? "86" : result}
                    </button>
                  ),
                )}
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </div>
  );
}

function priceFor(row: SimilarMatch, format: Format | null): string {
  if (format) {
    const price = offerPriceCents(
      row.offer.glassPriceCents,
      row.offer.bottlePriceCents,
      format,
    );
    return price == null ? "—" : formatCents(price);
  }
  const glass = row.offer.glassPriceCents;
  const bottle = formatCents(row.offer.bottlePriceCents);
  return glass ? `${formatCents(glass)} gl · ${bottle}` : bottle;
}

function AxisBars({ match }: { match: SimilarMatch }) {
  return (
    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1">
      {STYLE_AXES.map((axis) => (
        <div key={axis} className="flex items-center justify-between gap-2">
          <dt className="text-xs uppercase tracking-wide text-paper-mute">
            {AXIS_LABEL[axis]}
          </dt>
          <dd className="flex gap-[3px]" aria-label={`${match.profile.axes[axis]} of 4`}>
            {[0, 1, 2, 3].map((step) => (
              <span
                key={step}
                className={`h-[6px] w-[6px] rounded-full ${
                  step < match.profile.axes[axis] ? "bg-amber" : "bg-paper/20"
                }`}
              />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Step({ title, hint }: { title: string; hint?: string }) {
  return (
    <h2 className="flex items-baseline gap-2 text-lg">
      {title}
      {hint ? (
        <span className="text-xs uppercase tracking-[0.16em] text-paper-mute">
          {hint}
        </span>
      ) : null}
    </h2>
  );
}
