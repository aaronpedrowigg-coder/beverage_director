# You Beauty, Bangalow

Make the floor tool usable in this room without inventing their wine list.

**Venue:** You Beauty, 37/39 Byron St, Bangalow NSW 2479.
Winter pop-up: **You Beauty Inn**. Wine List of the Year 2025 (3 glasses).

## What is in this branch

- Grape priors and synonyms that cover the kinds of wines this room is known
  for: chilled Gamay, Georgian skin-contact, Italian-Australian project wines,
  pet-nat, amphora. Production tags actually clamp the profile.
- `serve cold` on light, high-acid, low-tannin reds and oranges.
- Pairing hints the Inn menu needs: `fried`, `salty`, `smoky`, `citrus`, `gamey`,
  `creamy`.
- A CSV coverage report so their real list can be checked before anyone imports it.
- The Inn **food** menu seeded from `YB_Menu_29Jul26.pdf`.

## What is not in this branch

**Their wines.** `YB_Inn_Drinks_menu_2.pdf` was uploaded and then not present in
this environment, so it was never transcribed. Seeding placeholder bottles under
real-looking producers would put wine on the floor that they do not pour.

To run the Inn food menu with an empty list:

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run db:seed:you-beauty
npm run dev
```

Same demo PINs as Willow & Rye (`1234` / `2468`). Those are placeholders, not
the venue's real codes.

Then paste the real list into Manager → Import. Check it first. The template at
`docs/examples/list-template.csv` is the column contract, not their bottles.

## Still needed from the venue

| Thing | Why |
|---|---|
| The wine list as CSV (or a readable PDF/photo of `YB_Inn_Drinks_menu_2.pdf`) | Cannot recommend bottles we invented |
| A `sell_line` per wine | Required. The server says this out loud |
| `pos_item_id` on every offer | The POS seam, even when sync is still manual |
| `bin` and which wines are by the glass | Optional, but the brief is thin without them |
| Real floor and manager PINs | Demo codes are not theirs |
| House pairings | Chef/GM lines beat the engine. None are seeded. |

## Public shape, not a list

Reviews describe chilled Beaujolais, Georgian skin-contact, Aussie project wines
and extra house wines for the Inn. That informed the priors and the template.
It is not their list.
