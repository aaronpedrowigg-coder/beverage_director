"use client";

import { useMemo, useState, useTransition } from "react";
import { browseWines, getSheet, type Direction } from "@/app/actions/sheet";
import { recordOutcome } from "@/app/actions/outcomes";
import { WineSheet } from "@/components/WineSheet";
import { REFERENCES, referencesByFamily } from "@/lib/references";
import { ADJECTIVES } from "@/lib/style";
import type {
  CatalogDish,
  OutcomeResult,
  StyleFamily,
  WineSheet as Sheet,
} from "@/lib/types";

export type WineOption = { id: string; name: string; eightySixed: boolean };

type Door = "taste" | "similar" | "pairs" | "name";

const MAX_TRAIL = 6;

const DOORS: { id: Door; label: string; prompt: string }[] = [
  { id: "taste", label: "Taste", prompt: "How did they describe it?" },
  { id: "similar", label: "Similar to", prompt: "What wine did they name?" },
  { id: "pairs", label: "Pairs with", prompt: "What are they eating?" },
  { id: "name", label: "Find", prompt: "Which bottle are you holding?" },
];

const FAMILY_COPY: Record<StyleFamily, string> = {
  sparkling: "Bubbles",
  white: "White",
  orange: "Orange",
  rose: "Rosé",
  red: "Red",
  fortified: "Fortified & sweet",
};

export function FloorWineBrowser({
  dishes,
  wines,
}: {
  dishes: CatalogDish[];
  wines: WineOption[];
}) {
  const [door, setDoor] = useState<Door>("similar");
  const [query, setQuery] = useState("");
  const [nameQuery, setNameQuery] = useState("");

  const [label, setLabel] = useState("");
  const [lookupId, setLookupId] = useState<string | null>(null);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [active, setActive] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, OutcomeResult>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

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

  const wineHits = useMemo(() => {
    const needle = nameQuery.trim().toLowerCase();
    const list = nameQuery
      ? wines.filter((wine) => wine.name.toLowerCase().includes(needle))
      : wines;
    return list.slice(0, 10);
  }, [wines, nameQuery]);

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
      // Existing wines keep their place so the shortlist works as a trail; a new
      // one goes to the front and becomes active.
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
          <p className="min-w-0 truncate text-xs uppercase tracking-[0.16em] text-paper-mute">
            {label}
          </p>
          <button
            type="button"
            className="shrink-0 text-xs uppercase tracking-wide text-amber underline"
            onClick={() => {
              setSheets([]);
              setActive(0);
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
                className="tap shrink-0 whitespace-nowrap px-3 py-2 text-xs"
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

        {pending ? (
          <p className="text-center text-sm text-paper-mute">Checking the list…</p>
        ) : null}
      </div>
    );
  }

  const prompt = DOORS.find((item) => item.id === door)?.prompt ?? "";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-1.5">
        {DOORS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="tap px-1 text-center text-xs"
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

      <p className="text-lg">{prompt}</p>

      {error ? (
        <p className="rounded-2xl border border-crush/40 bg-crush/10 px-3 py-2 text-sm text-crush">
          {error}
        </p>
      ) : null}

      {door === "taste" ? (
        <div className="space-y-2">
          {ADJECTIVES.map((adjective) => (
            <button
              key={adjective.id}
              type="button"
              className="tap w-full"
              disabled={pending}
              onClick={() => run({ kind: "taste", adjectiveId: adjective.id })}
            >
              <span className="font-semibold capitalize">{adjective.word}</span>
              <span className="mt-0.5 block text-sm text-paper-mute">
                {adjective.gloss}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {door === "similar" ? (
        <div className="space-y-2">
          <input
            id="reference-search"
            name="reference-search"
            className="tap w-full"
            aria-label="Search wines guests name"
            placeholder="Sancerre, Cloudy Bay, Barolo…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {referenceHits ? (
            referenceHits.length === 0 ? (
              <p className="text-sm text-paper-mute">
                Not in the phrasebook. Try the Taste door instead.
              </p>
            ) : (
              referenceHits.map((reference) => (
                <button
                  key={reference.id}
                  type="button"
                  className="tap w-full"
                  disabled={pending}
                  onClick={() => run({ kind: "similar", referenceId: reference.id })}
                >
                  <span className="font-semibold">{reference.label}</span>
                  <span className="mt-0.5 block text-sm text-paper-mute">
                    {reference.because}
                  </span>
                </button>
              ))
            )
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
                      disabled={pending}
                      onClick={() => run({ kind: "similar", referenceId: reference.id })}
                    >
                      {reference.label}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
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

      {door === "name" ? (
        <div className="space-y-2">
          <input
            id="wine-search"
            name="wine-search"
            className="tap w-full"
            aria-label="Search our wine list"
            placeholder="Search our list…"
            value={nameQuery}
            onChange={(event) => setNameQuery(event.target.value)}
          />
          {wineHits.map((wine) => (
            <button
              key={wine.id}
              type="button"
              className="tap w-full text-sm"
              disabled={pending}
              onClick={() => openSheet(wine.id, wine.name)}
            >
              {wine.eightySixed ? (
                <span className="mr-2 rounded bg-crush/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-crush">
                  86
                </span>
              ) : null}
              {wine.name}
            </button>
          ))}
        </div>
      ) : null}

      {pending ? (
        <p className="text-center text-sm text-paper-mute">Checking the list…</p>
      ) : null}
    </div>
  );
}
