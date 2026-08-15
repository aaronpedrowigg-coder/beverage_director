"use client";

import { useState, useTransition } from "react";
import { importCsv } from "@/app/actions/catalog";

const SAMPLE = `producer,cuvee,vintage,color,region,country,grapes,section,glass_price,bottle_price,bin,pos_item_id,sell_line,featured
Castagna,Genesis Syrah,2021,red,Beechworth,AU,Syrah,red,,89,R23,POS-R23,Peppery Beechworth syrah. Duck or steak.,false`;

export function CsvImport() {
  const [csv, setCsv] = useState(SAMPLE);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div>
      <p className="mb-4 text-ink-soft">
        Human-in-the-loop. No OCR. Vintage mistakes are how you sell the wrong year.
      </p>
      <textarea
        className="tap min-h-[280px] w-full font-mono text-sm"
        value={csv}
        onChange={(event) => setCsv(event.target.value)}
      />
      <button
        type="button"
        className="tap mt-3 w-full bg-brand text-center font-semibold text-white"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const result = await importCsv(csv);
            setMessage(result.error ?? `Added ${result.created} wines.`);
          })
        }
      >
        Import rows
      </button>
      {message ? <p className="mt-3 text-ink-soft">{message}</p> : null}
    </div>
  );
}
