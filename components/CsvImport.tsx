"use client";

import { useState, useTransition } from "react";
import { importCsv } from "@/app/actions/catalog";
import type { ListCoverage } from "@/lib/coverage";

const SAMPLE = `producer,cuvee,vintage,color,region,country,grapes,style_tags,section,glass_price,bottle_price,bin,pos_item_id,sell_line,featured,crowd_pleaser
Example Estate,Pet Nat Blanc,2024,sparkling,Adelaide Hills,AU,Chenin Blanc,pet-nat|cloudy,sparkling,16,72,S1,POS-S1,"Cloudy, dry, faintly bready. The house fizz.",false,true
Illustrative Wines,Chilled Gamay,2024,red,Beaujolais,FR,Gamay,carbonic|light-red,red,18,78,R1,POS-R1,"Serve it out of the fridge. Crunchy, red fruit.",true,true`;

export function CsvImport() {
  const [csv, setCsv] = useState(SAMPLE);
  const [message, setMessage] = useState<string | null>(null);
  const [report, setReport] = useState<ListCoverage | null>(null);
  const [checked, setChecked] = useState(false);
  const [pending, start] = useTransition();

  const importable = report?.ok === true;

  return (
    <div>
      <p className="mb-4 text-ink-soft">
        Human-in-the-loop. No OCR. Vintage mistakes are how you sell the wrong year.
        Check the file first — import is disabled until the blocking issues are gone.
      </p>
      <textarea
        className="tap min-h-[280px] w-full font-mono text-sm"
        value={csv}
        onChange={(event) => {
          setCsv(event.target.value);
          setChecked(false);
          setReport(null);
          setMessage(null);
        }}
      />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          className="tap text-center font-semibold"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const result = await importCsv(csv, false);
              if (!("ok" in result) || !result.ok) {
                setMessage(result.error);
                setReport("report" in result ? result.report ?? null : null);
                setChecked(false);
                return;
              }
              setReport(result.report);
              setChecked(true);
              setMessage(
                result.report.ok
                  ? `Ready: ${result.wouldCreate} new, ${result.wouldUpdate} updates.`
                  : "Fix the blocking issues, then check again.",
              );
            })
          }
        >
          Check list
        </button>
        <button
          type="button"
          className="tap bg-brand text-center font-semibold text-white"
          disabled={pending || !checked || !importable}
          onClick={() =>
            start(async () => {
              const result = await importCsv(csv, true);
              if (!("ok" in result) || !result.ok) {
                setMessage(result.error);
                setReport("report" in result ? result.report ?? null : null);
                return;
              }
              setReport(result.report);
              setMessage(`Imported ${result.created} new, updated ${result.updated}.`);
            })
          }
        >
          Import rows
        </button>
      </div>
      {message ? <p className="mt-3 text-ink-soft">{message}</p> : null}
      {report ? <CoverageReport report={report} /> : null}
    </div>
  );
}

function CoverageReport({ report }: { report: ListCoverage }) {
  if (report.issues.length === 0) {
    return (
      <p className="mt-3 text-sm text-ink-faint">
        {report.rowCount} wines, {report.glassPourCount} by the glass
        {report.serveCold.length ? `, ${report.serveCold.length} serve cold` : ""}.
      </p>
    );
  }
  return (
    <ul className="mt-3 space-y-2 text-sm">
      {report.issues.map((item) => (
        <li key={item.code}>
          <span
            className={
              item.severity === "block"
                ? "font-semibold uppercase tracking-wide text-alert"
                : "font-semibold uppercase tracking-wide text-ink-faint"
            }
          >
            {item.severity}
          </span>
          <span className="text-ink-soft"> — {item.message}</span>
          {item.values?.length ? (
            <span className="block text-ink-faint">{item.values.join(", ")}</span>
          ) : null}
          {item.rows?.length ? (
            <span className="block text-ink-faint">Rows {item.rows.join(", ")}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
