"use client";

import { formatCents } from "@/lib/money";
import { AXIS_LABEL } from "@/lib/style";
import { STYLE_AXES } from "@/lib/types";
import type { OutcomeResult, WineSheet as Sheet } from "@/lib/types";

/**
 * One wine, all three answers, deliberately compact enough to read without
 * scrolling: taste, what it is similar to, and what it pairs with tonight.
 */
export function WineSheet({
  sheet,
  outcome,
  onMark,
  onPickSimilar,
  onClose,
}: {
  sheet: Sheet;
  outcome?: OutcomeResult;
  onMark?: (result: OutcomeResult) => void;
  onPickSimilar?: (offerId: string) => void;
  onClose?: () => void;
}) {
  const price = sheet.glassPriceCents
    ? `${formatCents(sheet.glassPriceCents)} gl · ${formatCents(sheet.bottlePriceCents)}`
    : formatCents(sheet.bottlePriceCents);

  return (
    <article className="rounded-3xl border border-paper/10 bg-ink-50 p-4 shadow-floor">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl leading-tight">{sheet.name}</h2>
          <p className="mt-0.5 text-xs text-paper-dim">
            {sheet.region} · {sheet.grapes.join(", ") || "blend"}
            {sheet.binNumber ? ` · ${sheet.binNumber}` : ""}
            {sheet.posItemId ? ` · POS ${sheet.posItemId}` : ""}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-semibold text-amber">{price}</p>
          {onClose ? (
            <button
              type="button"
              className="mt-1 text-xs uppercase tracking-wide text-paper-mute underline"
              onClick={onClose}
            >
              Back
            </button>
          ) : null}
        </div>
      </header>

      {sheet.eightySixed ? (
        <p className="mt-2 rounded-lg bg-crush/15 px-2 py-1 text-xs uppercase tracking-wide text-crush">
          86 tonight — pour one of the similar wines instead
        </p>
      ) : null}

      <Facet label="Tastes like">
        <p className="text-lg leading-snug">
          {sheet.taste.words.map((word) => word.word).join(" · ")}
        </p>
        <p className="mt-1 text-sm text-paper-dim">{sheet.taste.sellLine}</p>
        <dl className="mt-2 grid grid-cols-3 gap-x-3 gap-y-1">
          {STYLE_AXES.map((axis) => (
            <div key={axis} className="flex items-center justify-between gap-1">
              <dt className="text-[10px] uppercase tracking-wide text-paper-mute">
                {AXIS_LABEL[axis]}
              </dt>
              <dd className="flex gap-[2px]">
                {[0, 1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-[5px] w-[5px] rounded-full ${
                      step < sheet.taste.axes[axis] ? "bg-amber" : "bg-paper/20"
                    }`}
                  />
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Facet>

      <Facet label="Similar to">
        {sheet.similar.references.length > 0 ? (
          <p className="text-sm">
            <span className="text-paper-mute">Drinks like </span>
            {sheet.similar.references.join(", ")}
          </p>
        ) : (
          <p className="text-sm text-paper-mute">
            Nothing standard drinks like this. Say that — it is the selling point.
          </p>
        )}
        <ul className="mt-1 space-y-1">
          {sheet.similar.onList.map((row) => (
            <li key={row.offerId}>
              <button
                type="button"
                className="w-full text-left text-sm underline decoration-paper/30"
                onClick={() => onPickSimilar?.(row.offerId)}
              >
                <span className={row.stretch ? "text-crush" : "text-paper"}>
                  {row.name}
                </span>
                <span className="text-paper-mute"> — {row.because}</span>
              </button>
            </li>
          ))}
        </ul>
      </Facet>

      <Facet label="Pairs with">
        <ul className="space-y-1">
          {sheet.pairs.length === 0 ? (
            <li className="text-sm text-paper-mute">
              Nothing on tonight&apos;s menu is a natural fit.
            </li>
          ) : (
            sheet.pairs.map((pair) => (
              <li key={`${pair.dishId}-${pair.source}`} className="text-sm">
                <span className="font-semibold">{pair.dishName}</span>
                {pair.source === "house" ? (
                  <span className="ml-1 text-[10px] uppercase tracking-wide text-amber">
                    house
                  </span>
                ) : null}
                <span className="text-paper-mute"> — {pair.because}</span>
              </li>
            ))
          )}
        </ul>
      </Facet>

      {onMark ? (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {(["sold", "declined", "eighty_sixed", "wrong"] as const).map((result) => (
            <button
              key={result}
              type="button"
              className="tap min-h-[44px] px-1 text-center text-[11px] uppercase tracking-wide"
              data-on={outcome === result}
              onClick={() => onMark(result)}
            >
              {result === "eighty_sixed" ? "86" : result}
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function Facet({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-3 border-t border-paper/10 pt-2">
      <h3 className="text-[10px] uppercase tracking-[0.18em] text-amber">{label}</h3>
      <div className="mt-1">{children}</div>
    </section>
  );
}
