"use client";

import { formatCents } from "@/lib/money";
import type { OutcomeResult, WineSheet as Sheet } from "@/lib/types";

/**
 * One wine, three answers: taste, what it is similar to, what it pairs with.
 * Deliberately short enough to read without scrolling on a phone, which is the
 * only place it gets read.
 */
export function WineSheet({
  sheet,
  outcome,
  onMark,
  onPickSimilar,
}: {
  sheet: Sheet;
  outcome?: OutcomeResult;
  onMark?: (result: OutcomeResult) => void;
  onPickSimilar?: (offerId: string) => void;
}) {
  const price = sheet.glassPriceCents
    ? `${formatCents(sheet.glassPriceCents)} gl · ${formatCents(sheet.bottlePriceCents)}`
    : formatCents(sheet.bottlePriceCents);

  return (
    <article className="rounded-2xl border border-line bg-card p-4 shadow-card">
      <header className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 font-display text-2xl leading-tight">{sheet.name}</h2>
        <p className="shrink-0 font-semibold text-brand">{price}</p>
      </header>
      <p className="mt-0.5 text-xs text-ink-faint">
        {sheet.region}
        {sheet.binNumber ? ` · bin ${sheet.binNumber}` : ""}
        {sheet.posItemId ? ` · ${sheet.posItemId}` : ""}
      </p>

      {sheet.eightySixed ? (
        <p className="mt-2 rounded-lg bg-alert-soft px-2 py-1 text-xs font-semibold uppercase tracking-wide text-alert">
          86 — pour one of the similar wines instead
        </p>
      ) : null}

      {sheet.taste.serveCold && !sheet.eightySixed ? (
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
          Serve cold
        </p>
      ) : null}

      <Facet label="Tastes like">
        <p className="text-lg leading-snug">
          {sheet.taste.words.map((word) => word.word).join(" · ")}
        </p>
        <p className="mt-0.5 text-sm text-ink-soft">{sheet.taste.sellLine}</p>
      </Facet>

      <Facet label="Similar to">
        {sheet.similar.references.length > 0 ? (
          <p className="text-sm">
            <span className="text-ink-faint">Drinks like </span>
            {sheet.similar.references.slice(0, 2).join(", ")}
          </p>
        ) : (
          <p className="text-sm text-ink-faint">
            Nothing standard drinks like this. Say so — that is the sell.
          </p>
        )}
        <ul className="mt-1 space-y-0.5">
          {sheet.similar.onList.map((row) => (
            <li key={row.offerId}>
              <button
                type="button"
                className="w-full text-left text-sm text-brand underline decoration-line"
                onClick={() => onPickSimilar?.(row.offerId)}
              >
                {row.name}
                <span className="text-ink-faint"> — {row.because}</span>
              </button>
            </li>
          ))}
        </ul>
      </Facet>

      <Facet label="Pairs with">
        <ul className="space-y-0.5">
          {sheet.pairs.length === 0 ? (
            <li className="text-sm text-ink-faint">
              Nothing on tonight&apos;s menu is a natural fit.
            </li>
          ) : (
            sheet.pairs.map((pair) => (
              <li key={`${pair.dishId}-${pair.source}`} className="text-sm">
                <span className="font-semibold">{pair.dishName}</span>
                {pair.source === "house" ? (
                  <span className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-sun">
                    house
                  </span>
                ) : null}
                <span className="text-ink-faint"> — {pair.because}</span>
              </li>
            ))
          )}
        </ul>
      </Facet>

      {onMark ? (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              ["sold", "Sold"],
              ["declined", "No"],
              ["eighty_sixed", "86"],
            ] as const
          ).map(([result, label]) => (
            <button
              key={result}
              type="button"
              className="tap min-h-[44px] px-1 text-center text-sm"
              data-on={outcome === result}
              onClick={() => onMark(result)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function Facet({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-3 border-t border-line pt-2">
      <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
        {label}
      </h3>
      <div className="mt-1">{children}</div>
    </section>
  );
}
