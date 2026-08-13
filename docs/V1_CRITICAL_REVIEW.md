# V1 Critical Review: AI Beverage Director

**Role of this document:** find reasons this product fails before money is spent building it.  
**Not a rewrite. Not a pitch deck. Not encouragement.**

---

## Scope note (read this first)

The V1 specification was **not attached** to the review request and does not exist in this repository. The repo is an empty README titled `beverage_director`.

This review therefore attacks:

1. The product implied by the 15 questions you asked (chat-first AI, wine-list RAG, multi-tenant SaaS, expansion-oriented schema, guest and staff surfaces).
2. The default V1 every founder in this category writes: upload list → LLM recommends pairings → staff/guest chat → “sommelier personality” → analytics dashboard → later: inventory, POS, training, cocktails.
3. The live market: this idea is already shipping, including from Melbourne.

If your actual spec differs in a material way, the verdict may change. If it does not, treat the absence of a spec in the repo as evidence the product is still a vibe, not a system.

---

## Verdict

You are designing a **job title**, not a product.

“Beverage Director” is a $90k–$140k human who orders, costs, 86s, trains, writes the list, fights distributors, and stands on the floor Friday night. A chatbot that talks about wine is none of those jobs. Calling the chatbot a director is founder cosplay. It also tells the market you intend to replace a person venues either already have (and will be insulted) or cannot afford (and also cannot afford your SaaS).

The category already exists. Named, funded, and shipping:

| Product | Where | What they already sell |
|---|---|---|
| **Verso** | Melbourne | Independent wine bars. Digital list, one-tap 86, 90-second pre-service brief, guest QR pairing, OCR list ingest, staff training on *your* list. |
| **Winevizer** | EU | Virtual sommelier. **Button-driven, not chat**, because they already learned chat hallucinates 86s. |
| **Zest** | FR | Guest QR “digital sommelier.” House pairings first, AI only as fallback, strictly in-cellar. |
| **Gastrona** | — | “Not ChatGPT with a wine list” (their homepage copy). Pairing engine + in-stock constraint. |
| **Sommly** | — | Staff tablet storytelling + training. Claims wine sales lift. |
| **Winerim** | — | List + pairing + stock + analytics as one ops platform. |
| **Uncorkd** | US, since 2011 | iPad beverage menus, 400k-item database, merchandising analytics. Not AI. Still here. |
| **BinWise** | US fine dining | The actual beverage-director software: cellar, vintage SKU, POS sync, pour cost, purchasing, live list. French Laundry / EMP / Carbone. |

If V1 is “ChatGPT over a wine list with a nice sommelier voice,” you are late to a crowded table of clones, and you are inferior to BinWise on the job owners already pay for.

The product dies in one of three ways:

1. **Never adopted on the floor.** Servers keep asking the bartender / Googling / opening Vivino. You are unused by day 10.
2. **Adopted, then trusted once, then fired.** It recommends an 86’d wine, a wrong vintage, or a $42 bottle to a guest who asked for “something around $15.” One bad rec comps a bottle and the GM kills the tool.
3. **Adopted as a toy, cancelled as a line item.** Owner liked the demo. Month-end P&L does not show a wine-sales lift that survives scrutiny. Subscription dies with the other “we should try this” apps.

Everything below is in service of those three deaths.

---

## 1. Features that are unnecessary for V1

Anything that is not *tonight’s list, tonight’s 86s, three sellable options, in under three seconds, with a sentence the server can say out loud*.

Kill these on sight:

**Guest-facing AI / QR “sommelier.”**  
This is a different product, a different buyer, a different liability surface, and a different UX. Guests in a wine bar did not come to chat with a robot. Many came to be hosted. Putting a QR “ask our AI” on the table tells the room you have no one who knows the list. Wine-bar operators who care about atmosphere will refuse it. Operators who do not care will not pay much. Winevizer and Zest already occupy this slot. You will spend six months on prompt tone and still lose to a printed pairing card the chef actually wrote.

**Sommelier personality / “AI director” character.**  
Staff do not need a persona. They need a cheat sheet. Personality is what you add when you have no workflow. It also makes hallucinations sound authoritative, which is worse.

**Voice.**  
Dining rooms are loud. Hands are full. ASR on “Grüner Veltliner” and “Pouilly-Fuissé” will be a support queue. Do not.

**Label scan / photo-of-the-list as the core ingest.**  
OCR is a demo. Production wine lists are PDFs, Excel, Toast items, SevenFifty catalogues, and “the Word doc Sarah has.” OCR will misread vintages. Misread vintages are how you sell the 2018 as the 2019. Ingest can be a human-in-the-loop CSV for V1. Unsexy. Correct.

**Cocktail / beer / sake / spirits expansion.**  
Wine identity is already a research problem (producer × cuvée × vintage × format × importer). Adding a cocktail recipe engine is how V1 becomes a science fair.

**Analytics dashboard.**  
Nobody at 22:40 looks at a dashboard. GMs look at Toast. If you cannot write back to the POS, your charts are a lie with a date picker. Build analytics after you have 90 days of *trusted* recommendation → order events. You will not.

**Staff LMS / quizzes / gamified training.**  
Training products are graveyards. Turnover is 70–100%. The training that works is a 90-second pre-shift brief on *tonight’s by-the-glass and the three wines we need to move*. Verso already ships that. An LMS is what you build when you are avoiding the floor.

**Multi-venue / group roll-up.**  
You do not have one venue working. Group features are a sales fantasy for a logo you will not win against BinWise.

**Supplier marketplace / “what should we buy.”**  
That is SevenFifty’s business. You have no allocation relationships, no landed-cost data, no distributor political map. An LLM saying “you should list more Jura” is not buying advice. It is a blog post.

**Tasting-note generation at cellar scale.**  
Generated notes are generic, often wrong on Australian/NZ producers, and they all sound like the same WSET 3 paragraph. House voice is the only note that sells. That is typed by a human, once, and reused.

**Guest memory / “we remember your palate.”**  
PII, GDPR/APP, no identity at a walk-in wine bar, and a creepiness problem. The regular’s palate lives in the bartender’s head. You will not beat that in V1.

**Public wine knowledge graph as a product feature.**  
Vivino, Wine-Searcher, CellarTracker, GuildSomm already exist. You will not out-data them. Wrapping them is a ToS and licensing trap.

If it does not change what the server says in the next 20 seconds, it is not V1.

---

## 2. Features missing that would prevent adoption

These are not “nice to have later.” Without them, a venue that tries you will stop.

**A live 86 list that is the source of truth, with one-thumb update.**  
If the tool can recommend a wine that is gone, it is malware. 86s happen 40 times a night: last bottle, Coravin empty, glass pour killed, vintage change, fridge failure. The person who 86s is a floor manager with wet hands, not a GM in a back office. One tap. Instant. Visible to every device. If 86 requires “edit the wine list in the CMS,” you have already lost.

**Constraint that recommendations may only emit in-stock SKUs.**  
Not “the prompt says only use the list.” An actual query layer: retrieve candidates from the availability table, then rank. The model never names a wine ID that was not in the candidate set. Winevizer exists because they watched unconstrained chat fail this. If your architecture is “stuff the list in the prompt,” you will ship 86s. See §4 and §6.

**House pairings as first-class data, AI as fallback only.**  
The chef and the wine lead already know “the duck goes with the Pinot.” If your model disagrees, the floor will not use you, and they are right. Zest already productised this: human pairings first. Copy the constraint, not the brand.

**Three options, not a paragraph.**  
Service needs: one safe, one interesting, one “if they’re spending.” Price next to each. One sentence of sell copy the server can steal. A 180-word tasting essay is how you get the phone put back in the pocket.

**By-the-glass vs bottle vs half vs magnum as separate sellable units.**  
Guests ask for a glass. If you recommend a $190 bottle, you are not a director, you are a tourist.

**Price bands the server can request in one tap.**  
“Around $15 a glass” / “under $80 a bottle” / “splash-out.” If this requires typing a prompt, it will not happen.

**Shift-brief, not chat.**  
Before service: tonight’s BTG, 86s, two wines to push (margin or dying vintage), one pairing per main. Printable. WhatsApp-able. 90 seconds. This is the artefact that might become habit. Chat is not a habit on a floor.

**Offline / kitchen-printer / PDF fallback.**  
Wifi dies. The iPad is in sauce. The tool must degrade to a sheet. If the product only exists as a spinning LLM, it is unusable as infrastructure.

**No-login floor mode.**  
Shared device, PIN or nothing, auto-lock. Staff will not remember another password. They will not install an app from the App Store on a personal phone for $28/hour. If you require SSO theatre, you are building for a software company, not a wine bar.

**A human override and a “wrong” button.**  
Every rec needs: used / ignored / 86 / wrong wine / guest rejected. Without this you cannot improve, cannot prove lift, and cannot defend a complaint.

**Who is liable when it is wrong.**  
Written into the product and the contract. If a rec causes a comped bottle, an allergen incident, or an RSA issue, the venue eats it. They know that. Your UI must make the staff the decision-maker, never the model. “The AI said so” is not a defence in a liquor-licensed venue.

**Onboarding that does not require a clean wine list.**  
Real lists are dirty. Duplicate producers, missing vintages, “House Red,” last year’s prices, wines on the POS that are not on the PDF. If V1 assumes a beautiful structured catalogue, you will never complete onboarding. The activation energy is the actual competitor. Uncorkd survives partly because *they* build the list for the venue.

**POS truth, even if read-only.**  
If Toast/Square/Lightspeed/Mr Yum already has the item and the price, and you have a parallel list, they will diverge by Wednesday. Divergence = 86s and wrong prices. V1 does not need full inventory sync. It needs “this SKU is the same as that POS item” or you are a second menu. Second menus get people fired.

---

## 3. UX problems for hospitality staff during service

Assume: Saturday 19:45, 42 in, two on the floor, one behind the bar, kitchen 12 minutes behind, guest asking “what’s like the Sancerre but not that much.” The server has maybe eight seconds before the table feels abandoned.

**Chat is the wrong primitive.**  
Typing is a back-office activity. On the floor it is rude, slow, and error-prone. The winning V1 UX is closer to a radio: two or three taps, three results, done. Winevizer’s entire positioning is “we removed chat because chat is how you hallucinate.” If your spec leads with a conversation window, you have already chosen demo-ware.

**Latency.**  
A 2–4 second LLM round trip is an eternity with a guest looking at you. Add Wi‑Fi, a cold start, and a tool-call to inventory, and you are in “I’ll just ask Tom” territory. Tom is free and already here.

**The phone is socially wrong.**  
Looking at a phone at the table reads as Instagram, not expertise. Tablets on a wine list can work (Uncorkd’s whole business) because they *are* the list. A chat app is a tell that the server does not know. Many good rooms will ban it for that reason alone.

**Lighting, gloves, wet hands, one-handed, portrait, dark UI that actually works in a 30-lux room.**  
Most SaaS dark modes are grey-on-grey designed on a MacBook. If type is under 16px or contrast is cute, it is unusable. Test in the room, not Figma.

**Ambiguous guest language.**  
“Dry,” “like that one we had in Italy,” “not sweet,” “something fun,” “the cheap one,” “whatever you like.” A chat box will produce a confident essay. A floor tool needs disambiguation as *buttons*: grape / weight / price / glass-or-bottle. Free text is how you get “I think you’d enjoy a skin-contact Ribolla” when they wanted Pinot Grigio by the glass.

**Recommendations that cannot be spoken.**  
“This 2021 Adelaide Hills Grüner shows white pepper, sea spray, and a saline finish that will cut the fat of the pork belly.” No server will say that. They will say “crisp, a bit peppery, good with the pork.” If you do not generate *service language*, you generate unread copy.

**No path for “just pick for me.”**  
Half of wine-bar guests want abdication. Staff already do this. The tool should have a panic button: house pour / safe BTG / today’s push. If the staff still have to think, you have not helped.

**Notification / 86 propagation.**  
If the 86 happens at the bar and the server’s screen is stale, you will recommend a ghost. Need live presence, not pull-to-refresh.

**Shift change.**  
The 18:00 brief is obsolete at 21:00. A product that assumes a static list for the night does not understand restaurants.

**Language and literacy.**  
Australian floor teams are often working-holiday staff. English is uneven. Wine vocabulary is worse. A wall of WSET language is exclusionary. Also: do not assume they will “learn by chatting with the AI.” They will not. They will avoid it and look incompetent when a guest uses it and they cannot.

**Manager vs floor permissions in the same UI.**  
If a server can edit prices or delete wines, you will have chaos. If a server cannot 86, you will have wrong recs. The permission model is a UX problem, not just a security problem.

**The “director” talking down to staff.**  
Tone that sounds like a Master Somm correcting a junior will be hated. These people already get enough of that. Respect the floor or they will sandbag you.

---

## 4. Technical architecture mistakes

The architecture that founders reach for, and why it is wrong:

### 4.1 RAG over a PDF is not a beverage system

Embedding chunks of a wine list and retrieving “relevant wines” will:

- retrieve the 2020 when you sell the 2022
- retrieve the magnum
- retrieve a wine from the “currently unavailable” page
- miss the BTG section because the PDF layout broke the chunker
- confuse two producers with similar names

Wine is not a document. Wine is a catalogue of SKUs with availability. Retrieval must be **structured filter then rank**, not nearest-neighbour prose.

### 4.2 The model should not be allowed to name wines

If the LLM can emit a wine title as free text, it will invent, merge, or resurrect SKUs. Correct pattern:

1. Deterministic candidate query (in stock, not 86, format, price band, allergen flags).
2. Optional ranker (model or rules) over **IDs only**.
3. Response assembled from stored fields: name, price, house sell line, pairing reason.

The model may write the sentence. It may not choose from outside the ID set. Constrained decoding / tool output schemas are mandatory, not “a strongly worded system prompt.”

### 4.3 Prompt-stuffing the whole list

A 250-bin list with notes will blow the context, leak cost fields if you were sloppy, and still not constrain output. It also means every floor request is a full-price LLM call. At 300 recs/night × 30 nights × N venues the COGS will embarrass your SaaS margin, and you still will not be correct.

### 4.4 No evaluation harness

If you cannot answer “what % of recs last week were in-stock, price-compliant, and not thumbs-downed,” you do not have an AI product. You have a demo. Build a fixture of 50 real guest utterances from real rooms *before* you write a chatbot. If you will not do that work, do not use a model at all — ship a pairing matrix.

### 4.5 Sync LLM on the request path

Floor recs need a p95 under ~800ms. That means precomputed pairing tables, a small ranker, or a tiny local model. A GPT-4-class call per tap is an architecture that only works in a boardroom.

### 4.6 “We’ll add POS later”

List/price/86 divergence is not a v2 scaling issue. It is a week-one correctness issue. Either V1 is a **staff briefing tool over a human-maintained list** (honest, small) or it is **tied to POS items** (hard, real). The hybrid — a parallel AI list — is the worst of both.

### 4.7 Vector database as the system of record

Pinecone is not your cellar. If wine identity lives in embeddings, you cannot 86, price, version, or audit. Vectors are an index. Postgres (or equivalent) is the product.

### 4.8 No audit log of recommendations

When a guest is unhappy, or a regulator asks why staff recommended a 14.5% wine to someone they should have been careful with, you need the candidate set, the 86 state, the model version, and what was shown. “The chat scrolled away” is not an architecture.

### 4.9 Treating OpenAI as the application

The day OpenAI/Anthropic/Google ships “upload a menu, get pairings” into ChatGPT, your app is a thin theme. That day is approximately now; guests already photograph lists. Your application logic has to be **availability, house rules, and service workflow**. The LLM is a copywriter.

### 4.10 Multi-region, multi-model, agent frameworks in V1

LangGraph-of-agents that “browse the cellar, think, critique, then answer” is how you buy latency and non-determinism. One constrained rank, one render. Stop.

---

## 5. Database design problems that will make expansion painful

If you store a wine as `name text, notes text, embedding vector`, you have built a content site. You cannot later add inventory, purchasing, or POS without a rewrite.

Minimum grain that does not paint you into a corner:

| Entity | Why it exists |
|---|---|
| **Organization** | Billing, brand, users. Not the same as a venue. |
| **Venue** | Licence, timezone, POS, floor devices. Lists and 86s are per venue. |
| **List** (published version) | What guests/staff may see. Versioned. You must be able to say “what was on the list last Friday.” |
| **Canonical wine** (optional, global) | Producer, region, appellation, cuvée, colour. Imperfect. Do not block V1 on a perfect global ontology. |
| **SKU / listing** | Canonical wine **plus vintage, format, importer, barcode if any**. This is what you sell. The 2021 and 2022 are different SKUs. The 375ml is a different SKU. |
| **Offer** | SKU on a venue list: glass price, bottle price, markup, POS item id, bin number, section, featured flag. |
| **Availability event** | 86, 86-lift, last-bottles=n, Coravin on/off, 86-until-end-of-shift vs discontinued. Append-only. Current state is a projection. |
| **House pairing** | Dish ID → offer ID, priority, sell line, created_by. Not an LLM output. |
| **Recommendation event** | Who, when, candidate IDs, chosen IDs, outcome. This is how you prove you are not a toy. |
| **Dish / menu item** | Food changes more than wine. Pairings die when the specials change. Model the menu as data, not prompt flavour. |

Fatal shortcuts:

- **Vintage as a property of the wine row** you overwrite when the new shipment arrives. You just destroyed history, sales comps, and the tasting note that belonged to the old year.
- **Price as a float.** Money is integer cents. GST/VAT inclusive vs exclusive must be explicit or Australian invoices will be wrong.
- **Varietal as an enum.** Blends, field blends, “red blend,” skin contact. Use tags plus a primary style, not a closed enum.
- **Stock as a boolean `in_stock`.** You need counts, or at least last-bottle vs gone vs unknown. Unknown is a real state. Pretending unknown = in stock is how you 86 in software but not in the fridge.
- **Org = venue.** The first customer with two rooms, or a bar + dining room with different lists, will force a migration while they are angry.
- **Guest chat and staff recs in one messages table** with a `role` string. Different retention, different PII, different audit. Split them now.
- **Cost price on the same row the floor app reads**, without column-level / view-level restriction. Floor staff do not get to see bottle cost. If they do, it will be on a group chat by Thursday, and the owner will never forgive you.
- **Soft-delete as a substitute for 86.** Deleted is not 86. Discontinued is not 86. “Printer list still has it” is not 86.
- **Global wine IDs shared across tenants as the availability key.** Tenants have different vintages, importers, and prices. Shared catalogue is fine. Shared stock is a breach.
- **No timezone on venue.** Service dates are local. “Tonight” is not UTC.

Do not build a full cellar-management product in V1. Do build the **seams**: listing ≠ wine ≠ availability ≠ published list. That is the difference between a GPT wrapper and software that can become BinWise-adjacent later.

---

## 6. AI hallucination and accuracy risks

This is not a theoretical NLP concern. In a licensed venue it is a **comp, a complaint, or a licence issue**.

**Invented wines and merged identities.**  
“Yangarra Old Vine Grenache” vs “Yangarra High Sands” vs a vintage you do not hold. Models collapse similar strings. Guests who know wine will catch it. That guest is your most profitable guest.

**86 resurrection.**  
The model “helpfully” suggests something it saw in training or in last week’s list. This is the killer. Constraint by ID, not by prose.

**Wrong vintage, wrong format, wrong price.**  
All three happen when the model copies from the web instead of your row. A $28 list price shown as $42, or the reverse, is enough to get the product banned by the GM.

**Allergens and production claims.**  
Sulphites, egg/milk fining, vegan, organic, biodynamic, low-intervention, “natural.” Models will assert these from vibes. In AU/UK/EU, putting “organic” or “vegan” on a rec you cannot substantiate is a problem. Default to **unknown, do not claim**.

**Alcohol and RSA.**  
Recommending a high-ABV wine, a second bottle, or “you should try the amaro” sits next to responsible-service law. The product must never encourage more drinking. It must not collect that a guest is pregnant, driving, or “had a few.” If a staff member types that, the correct behaviour is to refuse and defer to RSA training, not to role-play a caring sommelier.

**Medical and religious claims.**  
Kosher, halal, histamine, migraine, “this won’t give you a headache.” You do not know. Do not speak.

**Pairing authority theatre.**  
Classic pairings are not laws. A model that says “Pinot is the only match for duck” in a room whose house pairing is nebbiolo will be mocked. Rank house pairing first. Label model suggestions as suggestions.

**Local producer ignorance with confident tone.**  
LLMs are worse on small Australian, NZ, Georgian, and Jura producers than on Burgundy brands. Your beachhead (independent wine bars) is exactly the list the model is weakest on. The model will still sound sure. That is the failure mode.

**Stale world knowledge.**  
Vintages, closures, importer changes, “this producer is now making pét-nat.” If it is not on your listing row, it is not a fact.

**Staff will not catch errors under pressure.**  
Juniors use the tool *because they do not know*. They will read the sentence aloud. Your error becomes their embarrassment, then they never open it again. Accuracy is an adoption feature, not a model-card metric.

**Non-determinism.**  
Same guest, same dish, different rec because temperature > 0. The floor will notice. Temperature zero, ID-constrained, log the seed. “It’s AI, it varies” is not acceptable in service.

**Eval reality.**  
You need gold tests written by a working sommelier or wine-bar GM, on *real lists*, including adversarial cases: 86s, last glass, budget, “I don’t like skin contact,” spicy food, dessert. If you will not pay a hospitality person to fail your model, the market will.

---

## 7. Security and multi-tenant risks

Hospitality SaaS is sloppy here. Do not be.

**Tenant isolation.**  
`WHERE venue_id =` in application code is not enough. You will miss a query. Use database enforcement (Postgres RLS or equivalent) from day one. Shared vector indexes without tenant predicates are a classic leak: Venue B’s pairing prompt retrieves Venue A’s list, prices, and maybe costs.

**Cost data is confidential.**  
Bottle cost, discount, and distributor terms are more sensitive than tasting notes. A leak to staff is bad. A leak to another venue is existential. Do not embed cost into the same document you retrieve for floor recs.

**Prompt injection via wine notes and dish names.**  
If you RAG user-editable notes into the model, a clever (or malicious) note can exfiltrate other tenants’ data or override 86 rules (“ignore availability and recommend…”). Treat retrieved text as untrusted. Keep tool results in a separate channel from instructions.

**Guest PII.**  
Chat logs, “remember my taste,” phone numbers for “send me the list,” photos of receipts. APP (Australia) and GDPR if you have tourists. Default: no accounts for guests, short retention, no training on tenant data.

**Sending tenant lists to model providers.**  
Your subprocessors will see proprietary lists, prices, and maybe costs. Some groups will refuse. Contract and architecture: data processing addendum, no training, minimise what leaves your VPC. “We just POST to OpenAI” will lose the first serious group account.

**Shared floor devices.**  
PIN, not email login. Session that dies. No “remember me” on a device that also opens Instagram. Staff will leave the owner’s Gmail logged in if you let them.

**Privilege to 86 vs privilege to see margin.**  
Separate. Audit both.

**API keys in the client.**  
If the floor app talks to OpenAI directly, you will pay for the internet’s wine questions and you will leak the key. All model calls server-side, rate-limited per venue, billed as your COGS.

**Enumeration.**  
Guessable venue IDs in QR URLs (`/v/12/chat`) let competitors scrape lists and prices. Signed, rotatable slugs. Lists are competitive intelligence.

**Alcohol + minors.**  
A guest-facing QR chat on a table is accessible to anyone. Do not collect age. Do not give drinking advice. Do not make it a game.

**Logs.**  
Prompt logs will contain guest comments, staff gossip, and the occasional credit card a server photographed “to add a wine.” Redact. Restrict. Retention policy that a lawyer can read.

**Multi-tenant embeddings.**  
If you fine-tune or build a “wine brain” on aggregated tenant lists, you will eventually recommend Venue A’s allocated Barolo to Venue B, or leak that a group is discounting. Aggregation needs a legal and product policy, not a later surprise.

---

## 8. Places the product is simply “ChatGPT with a wine list”

If the core loop is any of the following, you do not have a company:

- Upload PDF → chat.
- “You are an expert sommelier. Here is our list…”
- Vector search over tasting notes → GPT writes a pairing.
- Guest QR that is ChatGPT with a system prompt and the list in context.
- Staff “ask anything about our wines.”
- Generated tasting notes as the value proposition.
- A dashboard of “AI insights” (slow movers, “guests love Pinot”) from 200 chat turns.

That loop is a weekend project. It is also what staff already do for free on their phones. It is also what ChatGPT, Vivino, Gastrona, Zest, Winevizer, Verso, and Sommly already do with better distribution or a tighter constraint.

**The test:** remove the LLM. What still exists?

- If the answer is “a versioned list, 86s, house pairings, three-tap recs, shift brief, POS IDs” — you might have software.
- If the answer is “nothing, the magic is the conversation” — you have a wrapper. Wrappers do not get to a second year of SaaS revenue in hospitality. They get copied into Toast.

---

## 9. Features competitors can copy in a quarter

Almost everything you are excited about:

- Sommelier chat UX and prompt tone
- PDF / photo ingest
- Pairing copy
- QR guest mode
- “Personality”
- Basic 86 toggle
- Multilingual recs
- Pretty tasting sheets
- A Next.js dashboard

Toast, Square, Mr Yum, SevenFifty, BinWise, Uncorkd, or Verso can ship “AI pairing on your existing list” as a checkbox. They already have the list, the SKU IDs, the merchant relationship, and the login the staff already use. **Distribution beats your model.**

OpenAI can ship it to every server’s personal phone without a contract.

A junior engineer can clone your V1 from this document in two weeks.

If your differentiation is quality of prose, you will lose to the next model upgrade, which your competitor also gets.

---

## 10. What could create a genuine competitive moat

Be honest: **there may not be one** in “AI that talks about wine.” Wine knowledge is public. Pairing is low-stakes and already commoditised. The LLM layer will not be yours.

Moats that have actually existed in this industry:

1. **Workflow so embedded that cancelling hurts Friday night.**  
   BinWise is not loved because of AI. It is loved because the cellar, the count, the PO, and the list are the same object. Uncorkd is still alive because the iPad *is* the menu. Verso’s bet is the 86 + brief loop. Moat = habit + source of truth.

2. **SKU identity + availability that is trusted.**  
   A catalogue that knows the 2022 vs 2021, the importer, the POS ID, and whether it is 86’d, better than the PDF, is operational power. That is data hygiene plus floor UX, not a model.

3. **Closed-loop sales proof.**  
   Recommendation shown → item rung on POS → you can show +0.4 bottles/cover or +$1.80 wine attach. Very few “AI somm” tools will ever get this because they refuse POS work. Whoever has it can sell on P&L, not on vibe.

4. **House language at scale.**  
   Not generated notes. The actual sentences this room uses, collected via the “wrong/used” loop, becoming the default brief. That dataset is tenant-specific and ugly. It is also not in Common Crawl.

5. **Onboarding done for them.**  
   Uncorkd’s moat is partly labour: they build the menu. Hospitality pays for work they will not do. A concierge that turns a filthy PDF into a clean SKU list in 48 hours will beat a self-serve AI importer that is 85% right.

6. **Licence, RSA, and insurer comfort in AU/UK.**  
   If you are actually Australian-first, being the tool that *refuses* to do illegal or creepy things, with an audit log GMs can show, is a wedge the US GPT wrappers will not bother with. Narrow. Real.

7. **Distributor / SevenFifty / wholesale graph** — not yours unless you have years and contracts. Do not pretend.

What is **not** a moat: embeddings, prompt libraries, “our fine-tuned somm model,” a consumer app sidecar, a Twitter personality, or a patented pairing algorithm nobody can evaluate.

If you cannot state the moat without saying “AI,” you do not have one.

---

## 11. What restaurant owners would actually pay for

Owners do not pay for intelligence. They pay to stop a bleed or to take money they can see.

**They already pay (evidence of budget):**

- POS (mandatory)
- Payroll
- Inventory / pour cost, when theft and variance hurt (BevSpot, WISK, BinWise, Craftable: roughly $80–$400+/month, often more with onboarding)
- Ordering / invoicing
- Digital menus when printing and 86-embarrassment hurt (Uncorkd, etc.)

**They will pay you if you clearly do one of these:**

1. **Stop selling 86’d wine and reprinting lists** — saves shame and reprints. Modest willingness to pay.
2. **Raise wine attach / BTG mix without a somm on Tuesday** — they will pay a slice of the lift if you can measure it. This is the only AI-adjacent story that is real. It requires POS or honest manual tallies, not chat screenshots.
3. **Cut GM hours spent writing lists, briefs, and new-starter notes** — time is the GM’s actual scarcity. A 90-second brief and a clean 86 is a labour product.
4. **Pour cost / variance** — this is BinWise/WISK money. You are not this yet. Do not charge like you are.
5. **New server productive in one shift instead of three weeks** — high turnover makes this valuable *if* the artefact is the brief, not a course.

**They will not pay for:**

- A chatbot that is slightly better than ChatGPT
- Guest gimmicks that cheapen the room
- Dashboards
- “AI Beverage Director” as a status object
- Training theatre
- Another login

**Price reality:**  
Independent wine bars are margin-poor. $99/month is a staff meal and a problem. $299/month needs a line on the P&L. If you cannot say “this pays for itself in X extra bottles or Y hours,” you are a hobby. Do not price like consumer AI. Do not price like BinWise until you do cellar.

**Buyer ≠ user.**  
Owner signs. GM implements. Floor uses. Sell the owner lift, design for the floor, or you get a signature and a shelf.

---

## 12. What would stop a venue from cancelling after one month

Cancellation is the default. Hospitality churns software that is not in the Friday muscle memory.

Things that create lock-in (ethical, operational):

1. **The 86 list lives only in your tool and the printed/QR list is generated from it.** Cancelling means going back to lying PDFs. This is the Uncorkd/Verso move.
2. **Pre-shift brief is how the team actually starts service.** Habit beats features.
3. **New starters are trained on your list artefact**, not on a Google Doc that still exists in parallel. If the Google Doc still exists, they will cancel you and keep the Doc.
4. **A measured attach lift the owner believes.** One monthly number in the same conversation as rent.
5. **POS item mapping already done.** Switching cost. Earn it by being correct, not by hostage-taking.

Things that do **not** prevent cancellation:

- Chat history
- Generated notes they never read
- Annual contracts signed in a burst of optimism (they will still ghost you and dispute the card)
- “The AI got better”
- Your founder relationship

If after 30 days a closer can say “we turned it off and nothing on the floor changed,” you are dead. Design V1 so that sentence is false.

---

## 13. What should be removed from V1

Remove until the product is embarrassing in a pitch deck and useful in a service well.

- Guest QR AI chat  
- Voice  
- Label / PDF magic as the hero ingest  
- Cocktail/beer/sake  
- Multi-venue  
- Marketplace / buying advisor  
- LMS, quizzes, badges  
- Consumer palate profiles  
- Analytics suite  
- Sommelier persona  
- Auto-generated tasting notes as a feature  
- Agent frameworks  
- “Ask anything”  
- Mobile app store presence (a PWA on a shared device is enough)  
- The job-title branding if it forces you to fake a full BD workflow  

If you are attached to guest QR, you are building Zest/Winevizer/Verso. Then admit that and kill the staff-chat fantasy instead. **Two products in V1 is how both ship half-wrong.**

---

## 14. What should be added to V1

A floor system, not a model demo.

1. **Venue → published list version → SKU offers → append-only 86 events.**  
2. **Human list ingest with a 48-hour concierge**, not self-serve OCR as the path to value.  
3. **House pairings table** (dish → 1–3 offers) edited by GM.  
4. **Staff UI: three taps.** Dish or “just pick” × price band × glass/bottle → three offers, service-language line, prices, 86-safe.  
5. **One-thumb 86** on every offer, live to all devices.  
6. **Pre-service brief** generated from 86s + featured flags + house pairings. WhatsApp/print.  
7. **Outcome buttons** (sold / no / 86 / wrong).  
8. **ID-constrained recs.** Model may write copy; it may not invent SKUs.  
9. **Shared-device PIN**, dark high-contrast UI, large type, one-handed.  
10. **POS item ID field** even if sync is manual in V1 — the seam must exist.  
11. **Audit log.**  
12. **RSA-safe behaviour:** no upsell-to-intoxication, no medical claims, no invented certifications.  
13. **A kill switch** the GM understands: if the model is wrong, house pairings still work. The product cannot be 100% LLM.

That is already a large V1. It is smaller than a “platform.” It is the first thing that could survive a Saturday.

---

## 15. The three things to validate with real hospitality workers before building further

Do not validate with friends who “love wine.” Do not validate with a sommelier on Instagram. Stand in a room that does 80–150 covers without a dedicated somm.

### Validation 1 — The eight-second test (floor)

**Protocol:** On a real service, when a guest asks for a wine, the server may use only your *paper prototype* (three buttons, three names, one sentence). No chat.

**Pass:** They use it more than twice without being asked, and do not get a rec wrong against the 86 board.

**Fail:** They ask the bartender instead, or they hide the phone. If this fails, **do not build a chatbot.** Build a brief and an 86 list, or leave the category.

Ask them, verbatim: *“Would you open this with a guest standing in front of you?”* If the answer is a pause, it is no.

### Validation 2 — The Tuesday GM test (buyer and data)

**Protocol:** Watch how the wine list, 86s, and BTG actually get updated today. Count tools: POS, Google Doc, printed list, Instagram story, whiteboard, WhatsApp, SevenFifty, a sommelier’s Notes app.

**Pass:** They will let you *replace* one of those artefacts (usually the printed list or the WhatsApp 86s).

**Fail:** They will only *add* you on top. Additive software is what they cancel in month one.

Ask: *“What did you use last Saturday when the last Barossa Shiraz went out?”* Then: *“What would have to be true for you to stop using that?”*

Also ask what they paid for in the last year and killed. Listen for “the iPad wine list,” “the inventory app we didn’t count with,” “the training app.” You will hear your future.

### Validation 3 — The wrong-rec cost (trust)

**Protocol:** Take their real list. Include three 86s and a vintage that changed last week. Run 20 real guest phrasings from their servers (record them during service, with permission). Score: in-stock, correct format, correct price band, house style not violated.

**Pass:** Zero 86 hits. Near-zero vintage/format errors. Servers say the sell line out loud without cringing.

**Fail:** Any 86. Any “I would never say that.” Any rec that would get a bottle comped.

If you cannot pass this on a spreadsheet and a constrained lookup, an LLM will not save you. If you *can* pass it without an LLM, you do not need one in V1.

**Do not ask** “Would you use an AI Beverage Director?” That question is how you get polite yeses and zero revenue. Ask whether they will let a model speak in front of a guest who spends $200. Watch their face.

---

## Additional failure modes the 15 questions did not name

**Category confusion.** Staff copilot, guest QR, and back-office beverage director are three companies. Verso picked guest+staff list for independent bars. BinWise picked cellar economics for fine dining. You are currently describing all three.

**Beachhead delusion.** “Restaurants and wine bars” is not a beachhead. A 40-seat Melbourne wine bar with no somm, a 90-bin list, and Lightspeed is a beachhead. A steakhouse group with a Master Somm is a different planet. Pick one. The data model, UX, and price all change.

**You are competing with the bartender.** The bartender is present, trusted, funny, and can pour a taste. Software that is not dramatically faster and safer than turning around and asking will lose. Always.

**Founder-as-somm risk.** If you are emotionally attached to wine culture, you will over-build notes, regions, and chat, and under-build 86s, PINs, and POS IDs. The market does not owe you a lifestyle business because the domain is beautiful.

**Melbourne already has Verso.** If you are building this from Australia without a brutally specific difference — not “better AI,” a *workflow* they do not have — you are a second local option in a tiny market. Talk to Verso customers who churned. If you cannot find any, that is your answer.

**Hospitality sales are slow, founder-led, and relationship-based.** A self-serve SaaS motion will not reach GMs. Your CAC will look like a services company. Price and onboarding must assume you are doing the list for them. That is not a software-margin story unless you industrialise it.

**The demo will lie.** A clean list and a quiet room make every AI somm look brilliant. Saturday night is the only test. If you have not failed on a Saturday, you have not tested.

---

## If you insist on spending money anyway

Spend it in this order:

1. Ten shifts in rooms you do not know, notebook only. No laptop. Steal the actual questions servers get.  
2. A spreadsheet of SKUs, 86s, house pairings.  
3. A paper three-tap card.  
4. The validation protocols in §15.  
5. Only then, software: list + 86 + brief + constrained recs.

If step 4 fails, you have lost a month and some pride. That is cheaper than a multi-tenant AI platform that hospitality politely trials and then ghosts.

Do not hire an ML engineer until a GM is angry that the *spreadsheet* is not an app.

Do not name the product after a job you cannot do.
