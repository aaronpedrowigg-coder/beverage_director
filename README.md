# On List

B2B floor tool for one restaurant or bar. Staff recommend wines that are **on tonight’s published list and not 86’d**. The server still speaks. The software does not invent bottles.

This is the first product: neighborhood rooms, 40–120 wines, no full-time sommelier. It is not a guest QR sommelier, not Vivino, and not a beverage-director job title.

## What ships

- **Three taps:** dish or “just pick” × glass/bottle × price band → three sellable options
- **ID-constrained recs:** filter in-stock SKUs first, then rank. The ranker cannot name a wine that was not in the candidate set
- **House pairings first:** chef/GM lines beat the rules engine. If the engine is wrong, pairings still work
- **One-thumb 86:** append-only availability events, live to every screen
- **90-second brief:** BTG, 86s, push wines, one pairing per main. Printable
- **Outcome buttons:** sold / no / 86 / wrong
- **Shared-device PIN:** floor `1234`, manager `2468` on the demo venue
- **CSV ingest:** human-in-the-loop. No OCR hero path
- **POS item id** on every offer — the seam, even when sync is still manual

There is **no LLM on the request path**. Sell copy is stored house language. That is deliberate. A chat wrapper is how you recommend an 86 and get fired.

## Demo venue

**Willow & Rye** — Melbourne neighborhood room, ~45 SKUs.

Seeded 86s so you can see the constraint:

- Thistledown Gorgeous Shiraz (last bottle)
- Jacques Puffeney Arbois Poulsard (Coravin empty)

```bash
cp .env.example .env
npm install
npm run db:setup
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Floor device first.

## You Beauty (Bangalow)

The engine now covers the kinds of wines that room pours (chilled Gamay, skin-contact,
pet-nat) and the Inn food menu. Their bottles are **not** seeded — the drinks list was
not readable here, and inventing it would put the wrong wine on the floor.

```bash
npm run db:seed:you-beauty
npx tsx scripts/check-list.ts docs/examples/list-template.csv
```

See `docs/YOU_BEAUTY.md` and `docs/CSV_CONTRACT.md`.

## Data grain

`Organization → Venue → published WineList → Offer (SKU + prices + POS id) → AvailabilityEvent`

Vintage is part of the SKU. 86 is not a delete. Cost never sits on the floor-readable offer row.

## Tests

`lib/recommend.test.ts` is the eval harness: 86 resurrection, bottle-as-glass, price-band leaks, house-pairing priority, and a fixture of real guest utterances mapped to the three taps.

`lib/coverage.test.ts` is the list-compatibility harness: unknown grapes/colours/tags, POA prices, missing sell lines, and duplicate rows.

If a case recommends an 86, the product is wrong. Do not “fix” that with a stronger prompt.
