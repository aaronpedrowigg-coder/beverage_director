"use client";

import { useMemo, useState, useTransition } from "react";
import { browseWines, getSheet, type Direction } from "@/app/actions/sheet";
import { recordOutcome } from "@/app/actions/outcomes";
import { WineSheet } from "@/components/WineSheet";
import { REFERENCES, commonReferences } from "@/lib/references";
import { ADJECTIVES } from "@/lib/style";
import type {
  CatalogDish,
  OutcomeResult,
  WineSheet as Sheet,
} from "@/lib/types";

export type WineOption = {
  id: string;
  name: string;
  eightySixed: boolean;
  /** Name, region and grapes, lowercased, so "loire" or "syrah" find the bottle. */
  search: string;
};

type Door = "taste" | "similar" | "pairs";

const MAX_TRAIL = 6;

const DOORS: { id: Door; label: string; prompt: string }[] = [
  { id: "taste", label: "Taste", prompt: "How did they describe it?" },
  { id: "similar", label: "Similar to", prompt: "What wine did they name?" },
  { id: "pairs", label: "Pairs with", prompt: "What are they eating?" },
];

export function FloorWineBrowser({
  dishes,
  wines,
}: {
  dishes: CatalogDish[];
  wines: WineOption[];
}) {
  const [door, setDoor] = useState<Door>("similar");
  const [search, setSearch] = useState("");

  const [label, setLabel] = useState("");
  const [lookupId, setLookupId] = useState<string | null>(null);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [active, setActive] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, OutcomeResult>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const common = useMemo(() => commonReferences(), []);

  /**
   * One search box covers both kinds of thing a server types: a wine we pour and
   * a wine a guest named. Two separate searches was one field too many.
   */
  const hits = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return null;
    return {
      ours: wines.filter((wine) => wine.search.includes(needle)).slice(0, 5),
      named: REFERENCES.filter(
        (reference) =>
          reference.label.toLowerCase().includes(needle) ||
          reference.aliases.some((alias) => alias.includes(needle)),
      ).slice(0, 5),
    };
  }, [search, wines]);

  function run(direction: Direction) {
    start(async () => {
      const result = await browseWines(direction);
      if (!result.ok) {
        setError(result.error);
        setSheets([]);
        return;
      }
      setLabel(result.label);
      setLookupId(result.lookupId);
      setSheets(result.sheets);
      setActive(0);
      setError(null);
    });
  }

  function openSheet(offerId: string, trailLabel?: string) {
    start(async () => {
      const result = await getSheet(offerId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setLookupId(result.lookupId);
      if (trailLabel) setLabel(trailLabel);
      setSheets((current) => {
        const existing = current.findIndex((row) => row.offerId === offerId);
        if (existing >= 0) {
          setActive(existing);
          return current;
        }
        setActive(0);
        return [result.sheet, ...current].slice(0, MAX_TRAIL);
      });
      setError(null);
    });
  }

  function mark(offerId: string, result: OutcomeResult) {
    if (!lookupId) return;
    start(async () => {
      await recordOutcome(lookupId, offerId, result);
      setOutcomes((current) => ({ ...current, [offerId]: result }));
    });
  }

  const current = sheets[active];

  if (current) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-xs uppercase tracking-[0.14em] text-ink-faint">
            {label}
          </p>
          <button
            type="button"
            className="shrink-0 text-xs font-semibold uppercase tracking-wide text-brand"
            onClick={() => {
              setSheets([]);
              setActive(0);
              setSearch("");
            }}
          >
            Change
          </button>
        </div>

        {sheets.length > 1 ? (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {sheets.map((row, index) => (
              <button
                key={row.offerId}
                type="button"
                className="tap min-h-0 shrink-0 whitespace-nowrap px-3 py-1.5 text-xs"
                data-on={index === active}
                onClick={() => setActive(index)}
              >
                {row.producer}
              </button>
            ))}
          </div>
        ) : null}

        <WineSheet
          sheet={current}
          outcome={outcomes[current.offerId]}
          onMark={(result) => mark(current.offerId, result)}
          onPickSimilar={openSheet}
        />
      </div>
    );
  }

  const prompt = DOORS.find((item) => item.id === door)?.prompt ?? "";

  return (
    <div className="space-y-4">
      {wines.length === 0 ? (
        <p className="rounded-xl bg-brand-soft px-3 py-2 text-sm text-ink-soft">
          Tonight&apos;s list is empty. Import the CSV from the manager screen —
          do not type bottles from memory.
        </p>
      ) : null}
      <input
        id="wine-search"
        name="wine-search"
        className="tap w-full"
        aria-label="Search our list or a wine they named"
        placeholder="Search a wine…"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {error ? (
        <p className="rounded-xl bg-alert-soft px-3 py-2 text-sm text-alert">{error}</p>
      ) : null}

      {hits ? (
        <div className="space-y-2">
          {hits.ours.length === 0 && hits.named.length === 0 ? (
            <p className="text-sm text-ink-faint">Nothing by that name.</p>
          ) : null}

          {hits.ours.map((wine) => (
            <button
              key={wine.id}
              type="button"
              className="tap w-full text-sm"
              disabled={pending}
              onClick={() => openSheet(wine.id, wine.name)}
            >
              {wine.eightySixed ? (
                <span className="mr-2 text-[10px] font-semibold uppercase tracking-wide text-alert">
                  86
                </span>
              ) : null}
              {wine.name}
            </button>
          ))}

          {hits.named.map((reference) => (
            <button
              key={reference.id}
              type="button"
              className="tap w-full text-sm"
              disabled={pending}
              onClick={() => run({ kind: "similar", referenceId: reference.id })}
            >
              {reference.label}
              <span className="text-ink-faint"> — closest we pour</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {DOORS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="tap min-h-0 px-1 py-2.5 text-center text-sm"
                data-on={door === item.id}
                onClick={() => {
                  setDoor(item.id);
                  setError(null);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="text-ink-soft">{prompt}</p>

          {door === "taste" ? (
            <div className="space-y-2">
              {ADJECTIVES.map((adjective) => (
                <button
                  key={adjective.id}
                  type="button"
                  className="tap w-full text-sm"
                  disabled={pending}
                  onClick={() => run({ kind: "taste", adjectiveId: adjective.id })}
                >
                  <span className="font-semibold capitalize">{adjective.word}</span>
                  <span className="text-ink-faint"> — {adjective.gloss}</span>
                </button>
              ))}
            </div>
          ) : null}

          {door === "similar" ? (
            <div className="grid grid-cols-2 gap-2">
              {common.map((reference) => (
                <button
                  key={reference.id}
                  type="button"
                  className="tap text-sm"
                  disabled={pending}
                  onClick={() => run({ kind: "similar", referenceId: reference.id })}
                >
                  {reference.label}
                </button>
              ))}
            </div>
          ) : null}

          {door === "pairs" ? (
            <div className="grid grid-cols-2 gap-2">
              {dishes.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  className="tap text-sm"
                  disabled={pending}
                  onClick={() => run({ kind: "pairs", dishId: dish.id })}
                >
                  {dish.name}
                </button>
              ))}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
