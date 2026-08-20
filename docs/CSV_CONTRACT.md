# CSV contract

The only ingest path is a human-checked CSV. There is no OCR and no wine database
lookup. A vintage typo is how you sell the wrong year.

## Columns

Required:

| Column | Notes |
|---|---|
| `producer` | As printed on the list |
| `cuvee` | Wine name |
| `vintage` | Four digits or `NV` |
| `color` | `sparkling`, `white`, `orange`, `rose`, `red`, `fortified`. `amber` is orange. `rosé` is rose. |
| `bottle_price` | Dollars, no `$`. `POA` is rejected. |
| `sell_line` | A sentence the floor can say out loud. Eight characters minimum. |

Optional: `region`, `country`, `grapes`, `style_tags`, `section`, `glass_price`,
`bin`, `pos_item_id`, `featured`, `crowd_pleaser`.

Grapes and tags may be split with `|`, `,`, `;` or `/`.

## Check before import

```bash
npx tsx scripts/check-list.ts path/to/list.csv
```

Blocking issues (will not import): unknown colour, missing sell line, unusable
price, duplicate producer/cuvée/vintage.

Warnings (will import, but the profile is weaker): unknown grape, unknown style
tag. Unknown grapes fall back to the colour average. Add a prior in `lib/style.ts`
if the grape is going to stay on the list.

The manager screen also dry-runs the same check. Import stays disabled until
the blocking issues are gone. A second import of the same producer/cuvée/vintage
updates the row instead of duplicating it.

## Template

`docs/examples/list-template.csv` is the contract, not a venue's list. The
producers are fake on purpose. Use it to see the shape, then replace every row
with bottles you actually pour.
