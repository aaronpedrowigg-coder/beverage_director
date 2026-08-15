# Making the product wine-first

**Question this answers:** how do we gear the app around wines, styles, wine similarity and
wine adjectives, with food pairing as an option rather than the main focus?

**Status:** the domain layer and one floor surface are implemented on this branch. The schema
work in §6 is not, and is the main follow-up.

---

## 1. Why the current shape resists this

The app is built around one sentence: *pick a dish → pick glass/bottle → pick a price band → get
three options*. Food is not a feature of that flow, it is the front door. Two consequences:

**The dish is mandatory.** `RecommendInput` requires either a `dishId` or `justPick: true`. A guest
who names a wine has to be funnelled into "just pick for me", which throws away the only
information they gave you.

**The list's own eval harness already admits the gap.** The very first fixture in
`lib/fixtures/guest-cases.ts` is:

> `sancerre-like-glass`: "What's like the Sancerre but not that much."

and it is encoded as `dishId: null, justPick: false` — that is, as *nothing*. The most common
opening line in a wine bar was already in the test suite with no way to answer it.

**`styleTags` cannot support similarity.** The field is a flat string bag mixing four unrelated
kinds of claim:

| Kind of claim | Tags in the seed |
|---|---|
| Structure (mouthfeel) | `high-acid`, `high-tannin`, `low-tannin`, `structured`, `textured`, `rich`, `heavy`, `crisp`, `off-dry`, `sweet`, `oaky` |
| Colour category | `sparkling`, `light-red` |
| Winemaking | `skin-contact`, `oxidative` |
| Sales signal | `crowd`, `unusual` |

You cannot measure "is this like that" over that bag, because `crowd` (how easy it is to sell) sits
beside `high-acid` (a fact about the wine). Any distance function over the raw tags would treat
commercial convenience as a taste attribute. This is the actual blocker, and it is a data-model
problem, not a UI one.

---

## 1a. The shape it settled into

The floor now opens on **`/floor`, the wine page** — an unlocked device redirects straight there,
because a server opening the app mid-service wants the wine in their hand, not a menu of menus.

There is one destination, the **wine sheet**, and four doors into it:

| Door | The server has | Example |
|---|---|---|
| **Taste** | a description | "something crunchy" |
| **Similar to** | a wine the guest named | "I usually drink Sancerre" |
| **Pairs with** | a dish | "they're having the sirloin" |
| **Find** | a bottle in their hand | searching the list by name |

Whichever door is used, the sheet answers all three questions at once — **what it tastes like, what
it is similar to, and what it pairs with tonight** — so choosing a direction is enough and nothing
needs a second lookup. `buildWineSheet()` assembles all three in one call, because a server at a
table is asked all three in the same breath; making them three lookups was the wrong shape.

The sheet is laid out tight enough that all three fit on a phone without scrolling (verified at
430×900), and picking a direction replaces the browse UI rather than pushing the answer below the
fold. Tapping a wine in "Similar to" opens that wine's sheet and keeps the previous ones as chips,
which is how a server actually works a table.

The original three-tap dish flow still exists at `/floor/food`, unchanged.

## 2. What "wine-first" should mean here

Not "add a wine encyclopedia". The strongest version is the floor moment the app currently cannot
serve at all:

> A guest names a wine. It is not on our list. What do we pour that is closest, and how do we
> describe the difference honestly?

That single question covers all four things asked for:

- **styles** — the answer needs a comparable notion of style
- **similarity** — the answer *is* a similarity result
- **adjectives** — the description of the difference is adjectives
- **food as an option** — food narrows the answer, it does not start it

It also has three properties the dish-first flow lacks: it happens before food is ordered, it works
for a table that is only drinking, and it is how staff learn a list they did not write.

There is a second, cheaper win from the same engine: **86 substitutes**. When a wine runs out
mid-service, "what do I pour this table instead" is the same nearest-neighbour query, and the app
already has a live 86 board to hang it off.

---

## 3. The model: orthogonal axes, not a tag soup

Structure becomes six axes, each `0–4`, describing only what the wine does in the mouth
(`lib/style.ts`):

| Axis | 0 | 4 |
|---|---|---|
| `weight` | feathery | heavy |
| `acid` | soft | racy |
| `tannin` | no grip | fierce grip |
| `sweetness` | bone dry | luscious |
| `oak` | no oak | oak-driven |
| `aroma` | quiet | loud |

Everything else moves off the axes:

- **`family`** (sparkling / white / orange / rosé / red / fortified) comes from `color` and acts as a
  gate, not a distance — see §4.
- **`production`** (`skin-contact`, `oxidative`, `pet-nat`, …) are flags. They are facts about how it
  was made, and belong on the label, not on a mouthfeel scale.
- **Sales signals** (`crowd`, `unusual`) are excluded from the profile entirely. A test asserts this,
  because the failure it prevents is silent: a crowd-pleaser scoring as *tastier*.

### Deriving profiles without a migration

`deriveStyleProfile()` builds a profile from data the venue already has:

1. Start from a family baseline.
2. Apply **grape priors** — a house cheat sheet of ~30 grapes (Nebbiolo → high tannin and acid;
   Grenache → low tannin, ripe; Riesling → racy and aromatic).
3. Let **existing `styleTags` clamp** the result as floors and ceilings, so an explicit tag always
   beats the prior. `light-red` on a Pinot caps weight and tannin; `oaky` forces oak to at least 3.
4. **Colour gets the last word.** A sparkling or rosé listing has zero tannin however it was
   tagged. This ordering matters and was a real bug: applying family invariants before the tags let a
   `high-tannin` tag put tannin back onto a sparkling wine.

**Fortified is the exception:** grape priors are skipped entirely there, because fortification,
solera and sweetening decide the wine and the grape says almost nothing. This was found by browser
testing, not by unit tests — Palomino's prior describes a bone-dry fino, so it dragged a sweet East
India Solera down to light and dry, and a guest asking for Port was told the one sticky on the list
was "not really like" it. The fortified baseline now assumes a sticky, since that is what venues
usually list, and a `dry` tag exists so a fino or amontillado can say otherwise.

This is why the whole 45-wine list has a usable profile today with no schema change and nobody
hand-scoring 45 wines. It is a bridge, not the destination — see §6.

---

## 4. Similarity that a floor can defend

`lib/similarity.ts`. The invariant from the existing recommender is preserved exactly: **build the
pourable candidate set first, then rank inside it.** The ranker cannot name a wine that was not a
candidate, so it cannot name an 86. That is asserted directly, along with "never returns the target
wine to itself".

Distance is a weighted sum of axis gaps, plus:

- **A colour-crossing penalty.** Crossing colour is usually not "similar" on a floor even when the
  numbers line up. A guest who asked for something like a Barolo does not want a white that happens
  to share its acid.
- **Sweetness weighted hardest (1.6).** Handing a dry drinker something off-dry is the one mistake
  that comes back to the pass.
- **A shared-grape bonus**, then region, then country.

Deliberately **not** embeddings or an LLM: this repo's stated invariant is that there is no model on
the request path. Axes are also debuggable ("same acid, less oak"), which is the whole point — the
server has to *say* the difference out loud.

### Two behaviours that only showed up on real data

The fixture has 10 wines; the seed has 45. Running `scripts/check-similarity.ts` against the real
list surfaced two problems the unit tests did not:

**Ties were broken by row order.** "I usually drink Sancerre" returns three Sauvignon Blancs at
distance 0.00, and the order was effectively arbitrary — and one producer could take all three
slots. Ties now break on house signal (featured, then crowd-pleaser), and repeat producers are held
back to a second pass. House signal is compared strictly *after* distance so it can never pull a
worse match above a closer one.

**Bad matches were presented confidently.** A sweet sherry matched a dry Riesling at distance 9.70
and the copy read "a touch drier", which is close to a lie. Matches beyond a distance threshold are
now flagged `stretch` and say *"Not really like X — closest we pour, but a white, not fortified…"*.
Colour difference is stated first because it is what a guest notices before tasting.

Admitting nothing is close is a feature. The failure mode this product cannot survive is confident
wrongness.

---

## 5. Adjectives as predicates, not prose

Each adjective is a **predicate over the axes** plus a plain gloss for the floor:

| Word | Holds when | Gloss shown to staff |
|---|---|---|
| `crunchy` | light red/rosé, high acid, low tannin | "light red, high acid, chill it" |
| `taut` | racy acid, no oak, light | "tight and mineral, no oak in the way" |
| `grippy` | tannin ≥ 3 | "dries the mouth, wants fat or salt" |
| `plush` | full, soft tannin, low acid | "soft and round, no edges" |
| `creamy` | oak ≥ 3 and some weight | "oak and texture, butter and toast" |
| `funky` | any production flag | "made oddly on purpose; only for guests who asked" |

Three properties worth keeping:

1. **A word can never contradict the numbers**, because it is computed from them. There is no drift
   between a tasting note and the data.
2. **No model writes tasting copy.** The V1 critique in this repo flags generated notes as a trap —
   they are generic and often wrong on Australian and New Zealand producers. The house `sellLine`
   still does the selling; adjectives only describe and filter.
3. **They are buttons.** The critique is explicit that disambiguation must be taps rather than free
   text, or you get "I think you'd enjoy a skin-contact Ribolla" when the guest wanted Pinot Grigio.

Coverage on the seeded list: every one of the 45 wines matches at least one adjective, with `crisp`
(29), `taut` (16), `light` (15) and `grippy` (15) most common. `perfumed` matches only one wine,
which suggests its threshold is a notch too strict.

`sweet` and `off-dry` are separate words rather than one threshold, because calling a sticky sherry
"off-dry" undersells it badly enough to lose the sale.

---

## 5a. Pairing, now that it is a facet rather than the door

Food did not get deleted, it got demoted and then made better. `lib/pairing.ts` scores a dish
against the axes, and **every rule carries the sentence a server can repeat**, because "it pairs" is
useless at a table and "the acid cuts the fat" is not:

| Dish trait | Wanted | What the server says |
|---|---|---|
| `fatty` | acid ≥ 3, or tannin ≥ 3 | "acid cuts the fat" / "tannin scrubs the fat" |
| `spicy` | some sweetness | "a little sugar takes the heat down" |
| `steak` | tannin ≥ 3 and body | "tannin and protein, the classic trade" |
| `cheese` | oxidative or fortified | "nutty and oxidative, made for cheese" |

Rules can also return a **negative**, which is the more valuable half: tannin against raw shellfish
or chilli is a reason to say no, and the engine says so rather than shrugging. House pairings always
outrank all of this — if the chef says the duck goes with the Grenache, the floor is right to ignore
the engine.

## 6. What is still missing

**Persist the profile.** Derived axes are lossy: they cannot know that *this* producer's Chardonnay
is leaner than the grape suggests. The real fix is a `StyleProfile` on `Sku` (six small ints, a
family, production flags) with derivation as the backfill, plus a manager screen to correct any
wine in a few taps. Correcting one wine is worth more than tuning the priors.

**Let the manager own the phrasebook.** `REFERENCES` is currently code. Venues differ in what their
guests name — a Melbourne wine bar hears "Jura" and a steakhouse hears "Napa". This should be a
table with the seed as a default. It must stay a short list of *what guests say*, not grow into a
wine database; that is a licensing and scope trap the critique calls out directly.

**Log the wine-first ask properly.** Lookups currently reuse `RecommendationEvent` with `"any"`
standing in for unspecified format and price, and the target encoded into `labels`. That keeps the
outcome buttons working without a migration, but the eval trail deserves its own column or table so
"what did guests actually name, and did we sell it" is a real query.

**Substitutes on the 86 board.** `substitutesFor()` exists and is tested, and the "Ours" tab lists
86'd wines first so a server can already ask "they ordered the Poulsard and it's gone, what do I pour
instead". The 86 screen itself does not offer the stand-in inline yet, which is the cheapest
remaining win: the moment a wine is marked 86 is exactly when someone needs it.

---

## 7. The honest risk

The V1 critique in this repo warns, in its own words, about **founder-as-somm risk**:

> If you are emotionally attached to wine culture, you will over-build notes, regions, and chat, and
> under-build 86s, PINs, and POS IDs.

A wine-first pivot is exactly the shape that risk takes. Three guardrails are why this version is
defensible rather than an indulgence:

1. **It is constrained to the venue's own list.** Similarity only ever returns something pourable
   tonight. There is no browsing wines you cannot sell.
2. **No new external dependency.** No wine database, no LLM on the request path, no generated
   tasting notes. Everything is derived from data the venue already typed.
3. **It answers a question the floor already gets asked** and currently answers by guessing, and it
   has a second job (86 substitutes) that is pure operations.

The thing to watch: the phrasebook and the grape priors are both places where scope creeps
pleasantly. If either starts growing towards completeness rather than towards the ~40 things guests
actually say in *this* room, that is the failure mode arriving.
