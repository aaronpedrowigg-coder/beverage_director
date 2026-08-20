import type { StyleAxes, StyleFamily, StyleProfile, StyleTarget } from "./types";

/**
 * The phrasebook: wines guests name out loud that are usually NOT on our list.
 * "I normally drink Sancerre" is the most common opening line in the room and
 * the dish-first flow cannot answer it at all.
 *
 * This is deliberately a short, house-editable list of things guests say, not a
 * wine database. It exists to translate a spoken reference into structure so we
 * can find the closest thing we actually pour. If a guest names something that
 * is not here, the server falls back to picking a style or an adjective.
 */
export type WineReference = {
  id: string;
  label: string;
  /** Lowercase spellings and near-misses staff might tap or type. */
  aliases: string[];
  family: StyleFamily;
  axes: StyleAxes;
  grapes: string[];
  region: string;
  country: string;
  /** Why a guest usually asks for it. Helps staff confirm before pouring. */
  because: string;
};

const axes = (
  weight: number,
  acid: number,
  tannin: number,
  sweetness: number,
  oak: number,
  aroma: number,
): StyleAxes => ({ weight, acid, tannin, sweetness, oak, aroma });

export const REFERENCES: WineReference[] = [
  // Sparkling
  {
    id: "prosecco",
    label: "Prosecco",
    aliases: ["prosecco", "italian bubbles"],
    family: "sparkling",
    axes: axes(1, 3, 0, 1, 0, 2),
    grapes: ["Prosecco"],
    region: "Veneto",
    country: "IT",
    because: "wants bubbles, soft and a bit fruity, not bone dry",
  },
  {
    id: "champagne",
    label: "Champagne",
    aliases: ["champagne", "french bubbles", "brut"],
    family: "sparkling",
    axes: axes(2, 4, 0, 0, 1, 3),
    grapes: ["Chardonnay", "Pinot Noir"],
    region: "Champagne",
    country: "FR",
    because: "celebrating, or genuinely drinks Champagne",
  },
  {
    id: "cava",
    label: "Cava",
    aliases: ["cava", "spanish bubbles"],
    family: "sparkling",
    axes: axes(2, 3, 0, 0, 0, 2),
    grapes: ["Xarel-lo", "Macabeo"],
    region: "Penedès",
    country: "ES",
    because: "wants dry bubbles without the Champagne price",
  },

  // Crisp whites
  {
    id: "sancerre",
    label: "Sancerre",
    aliases: ["sancerre", "loire sauvignon", "pouilly-fume", "pouilly fume"],
    family: "white",
    axes: axes(1, 4, 0, 0, 0, 3),
    grapes: ["Sauvignon Blanc"],
    region: "Loire",
    country: "FR",
    because: "dry, citrus, flinty; the safe French white order",
  },
  {
    id: "marlborough-sav",
    label: "Marlborough Sauvignon Blanc",
    aliases: ["marlborough", "nz sav", "sav blanc", "sauvignon blanc", "cloudy bay"],
    family: "white",
    axes: axes(1, 4, 0, 0, 0, 4),
    grapes: ["Sauvignon Blanc"],
    region: "Marlborough",
    country: "NZ",
    because: "wants punchy passionfruit and a dry finish",
  },
  {
    id: "chablis",
    label: "Chablis",
    aliases: ["chablis", "unoaked chardonnay"],
    family: "white",
    axes: axes(2, 4, 0, 0, 0, 2),
    grapes: ["Chardonnay"],
    region: "Burgundy",
    country: "FR",
    because: "chardonnay without the oak; oysters",
  },
  {
    id: "pinot-grigio",
    label: "Pinot Grigio",
    aliases: ["pinot grigio", "pinot gris", "grigio"],
    family: "white",
    axes: axes(1, 3, 0, 0, 0, 1),
    grapes: ["Pinot Grigio"],
    region: "Veneto",
    country: "IT",
    because: "wants something inoffensive and cold; often means 'not sweet'",
  },
  {
    id: "picpoul",
    label: "Picpoul / coastal white",
    aliases: ["picpoul", "vermentino", "assyrtiko", "coastal white"],
    family: "white",
    axes: axes(1, 4, 0, 0, 0, 2),
    grapes: ["Picpoul"],
    region: "Languedoc",
    country: "FR",
    because: "salty, seafood white",
  },
  {
    id: "gruner",
    label: "Grüner Veltliner",
    aliases: ["gruner", "grüner", "gruner veltliner", "austrian white"],
    family: "white",
    axes: axes(2, 3, 0, 0, 0, 2),
    grapes: ["Grüner Veltliner"],
    region: "Wachau",
    country: "AT",
    because: "peppery, dry, drinks with almost anything",
  },
  {
    id: "albarino",
    label: "Albariño",
    aliases: ["albarino", "albariño", "rias baixas"],
    family: "white",
    axes: axes(1, 4, 0, 0, 0, 2),
    grapes: ["Albariño"],
    region: "Rías Baixas",
    country: "ES",
    because: "saline and dry; shellfish",
  },

  // Riesling
  {
    id: "dry-riesling",
    label: "Dry Riesling",
    aliases: ["dry riesling", "clare riesling", "eden valley riesling", "riesling"],
    family: "white",
    axes: axes(1, 4, 0, 0, 0, 3),
    grapes: ["Riesling"],
    region: "Clare Valley",
    country: "AU",
    because: "lime, bone dry, high acid",
  },
  {
    id: "german-riesling",
    label: "German Riesling (off-dry)",
    aliases: ["german riesling", "kabinett", "mosel", "off dry riesling"],
    family: "white",
    axes: axes(1, 4, 0, 2, 0, 3),
    grapes: ["Riesling"],
    region: "Mosel",
    country: "DE",
    because: "a touch of sweetness; usually ordered with chilli",
  },

  // Richer whites
  {
    id: "oaked-chardonnay",
    label: "Oaked Chardonnay",
    aliases: ["oaked chardonnay", "chardonnay", "buttery chardonnay", "meursault"],
    family: "white",
    axes: axes(3, 2, 0, 0, 4, 2),
    grapes: ["Chardonnay"],
    region: "Burgundy",
    country: "FR",
    because: "wants butter, toast and weight",
  },
  {
    id: "viognier",
    label: "Viognier / Condrieu",
    aliases: ["viognier", "condrieu"],
    family: "white",
    axes: axes(3, 1, 0, 1, 1, 4),
    grapes: ["Viognier"],
    region: "Rhône",
    country: "FR",
    because: "apricot, perfumed, low acid",
  },

  // Orange and rosé
  {
    id: "orange-wine",
    label: "Orange / skin-contact",
    aliases: ["orange wine", "skin contact", "amber wine", "ramato"],
    family: "orange",
    axes: axes(2, 3, 2, 0, 0, 3),
    grapes: [],
    region: "Friuli",
    country: "IT",
    because: "asked for something different on purpose",
  },
  {
    id: "provence-rose",
    label: "Provence Rosé",
    aliases: ["provence rose", "rose", "rosé", "pale rose", "whispering angel"],
    family: "rose",
    axes: axes(1, 3, 0, 0, 0, 2),
    grapes: ["Cinsault", "Grenache"],
    region: "Provence",
    country: "FR",
    because: "pale, dry, sunshine drinking",
  },

  // Light reds
  {
    id: "beaujolais",
    label: "Beaujolais / Gamay",
    aliases: ["beaujolais", "gamay", "cru beaujolais"],
    family: "red",
    axes: axes(1, 3, 1, 0, 0, 3),
    grapes: ["Gamay"],
    region: "Beaujolais",
    country: "FR",
    because: "light red, chillable, low tannin",
  },
  {
    id: "burgundy-red",
    label: "Red Burgundy / Pinot Noir",
    aliases: ["burgundy", "red burgundy", "pinot noir", "pinot", "bourgogne rouge"],
    family: "red",
    axes: axes(1, 3, 1, 0, 1, 2),
    grapes: ["Pinot Noir"],
    region: "Burgundy",
    country: "FR",
    because: "the default 'nice light red' order",
  },
  {
    id: "valpolicella",
    label: "Valpolicella",
    aliases: ["valpolicella", "bardolino"],
    family: "red",
    axes: axes(2, 3, 1, 0, 0, 2),
    grapes: ["Corvina"],
    region: "Veneto",
    country: "IT",
    because: "easy Italian red, sour cherry",
  },

  // Structured reds
  {
    id: "chianti",
    label: "Chianti / Sangiovese",
    aliases: ["chianti", "sangiovese", "chianti classico", "brunello"],
    family: "red",
    axes: axes(2, 4, 3, 0, 1, 2),
    grapes: ["Sangiovese"],
    region: "Tuscany",
    country: "IT",
    because: "tomato, herbs, grip; the pizza-and-steak red",
  },
  {
    id: "barolo",
    label: "Barolo / Nebbiolo",
    aliases: ["barolo", "nebbiolo", "barbaresco", "langhe"],
    family: "red",
    axes: axes(2, 4, 4, 0, 2, 3),
    grapes: ["Nebbiolo"],
    region: "Piedmont",
    country: "IT",
    because: "rose and tar, serious tannin, knows wine",
  },
  {
    id: "rioja",
    label: "Rioja",
    aliases: ["rioja", "tempranillo", "reserva"],
    family: "red",
    axes: axes(3, 2, 2, 0, 3, 2),
    grapes: ["Tempranillo"],
    region: "Rioja",
    country: "ES",
    because: "vanilla, leather, savoury oak",
  },
  {
    id: "bordeaux",
    label: "Bordeaux / Cabernet",
    aliases: ["bordeaux", "cabernet", "cabernet sauvignon", "claret", "merlot"],
    family: "red",
    axes: axes(3, 3, 3, 0, 2, 2),
    grapes: ["Cabernet Sauvignon", "Merlot"],
    region: "Bordeaux",
    country: "FR",
    because: "blackcurrant and structure; the classic red order",
  },
  {
    id: "northern-rhone",
    label: "Northern Rhône Syrah",
    aliases: ["syrah", "cote rotie", "crozes", "hermitage", "northern rhone"],
    family: "red",
    axes: axes(3, 3, 3, 0, 1, 3),
    grapes: ["Syrah"],
    region: "Rhône",
    country: "FR",
    because: "pepper and olive, savoury not jammy",
  },
  {
    id: "cotes-du-rhone",
    label: "Côtes du Rhône / GSM",
    aliases: ["cotes du rhone", "gsm", "grenache blend", "chateauneuf"],
    family: "red",
    axes: axes(3, 2, 2, 0, 1, 3),
    grapes: ["Grenache", "Syrah"],
    region: "Rhône",
    country: "FR",
    because: "warm, red-fruited, easy structure",
  },

  // Big reds
  {
    id: "barossa-shiraz",
    label: "Barossa Shiraz",
    aliases: ["barossa", "shiraz", "big shiraz", "penfolds"],
    family: "red",
    axes: axes(4, 2, 3, 0, 3, 3),
    grapes: ["Shiraz"],
    region: "Barossa",
    country: "AU",
    because: "said 'big red'; wants warmth and dark fruit",
  },
  {
    id: "malbec",
    label: "Malbec",
    aliases: ["malbec", "mendoza", "argentinian red"],
    family: "red",
    axes: axes(3, 2, 2, 0, 2, 2),
    grapes: ["Malbec"],
    region: "Mendoza",
    country: "AR",
    because: "plush, dark, steakhouse red",
  },
  {
    id: "napa-cab",
    label: "Napa Cabernet",
    aliases: ["napa", "napa cab", "californian cabernet"],
    family: "red",
    axes: axes(4, 2, 3, 0, 3, 2),
    grapes: ["Cabernet Sauvignon"],
    region: "Napa",
    country: "US",
    because: "big, oaky, expensive-tasting",
  },
  {
    id: "zinfandel",
    label: "Zinfandel",
    aliases: ["zinfandel", "zin", "primitivo"],
    family: "red",
    axes: axes(4, 2, 2, 0, 2, 3),
    grapes: ["Zinfandel"],
    region: "Sonoma",
    country: "US",
    because: "jammy, warming, American",
  },

  // Fortified and sweet
  {
    id: "dry-sherry",
    label: "Dry Sherry",
    aliases: ["sherry", "fino", "manzanilla", "amontillado"],
    family: "fortified",
    axes: axes(2, 3, 0, 0, 1, 4),
    grapes: ["Palomino"],
    region: "Jerez",
    country: "ES",
    because: "salty, nutty, drinks like a savoury aperitif",
  },
  {
    id: "port",
    label: "Port / sticky",
    aliases: ["port", "tawny", "sticky", "dessert wine", "sauternes", "px"],
    family: "fortified",
    axes: axes(4, 2, 1, 4, 2, 3),
    grapes: [],
    region: "Douro",
    country: "PT",
    because: "after dinner, wants sweet",
  },
];

const BY_ID = new Map(REFERENCES.map((reference) => [reference.id, reference]));

export function referenceProfile(reference: WineReference): StyleProfile {
  const production = reference.id === "orange-wine" ? ["skin-contact"] : [];
  return {
    family: reference.family,
    axes: reference.axes,
    production,
    grapes: reference.grapes,
    region: reference.region,
    country: reference.country,
    serveCold:
      (reference.family === "red" || reference.family === "orange") &&
      reference.axes.weight <= 2 &&
      reference.axes.tannin <= 2 &&
      reference.axes.acid >= 3,
  };
}

export function referenceById(id: string): WineReference | null {
  return BY_ID.get(id) ?? null;
}

export function referenceTarget(reference: WineReference): StyleTarget {
  return {
    id: `reference:${reference.id}`,
    label: reference.label,
    origin: "reference",
    profile: referenceProfile(reference),
  };
}

/**
 * Matches what a server typed or tapped. Aliases exist because guests say
 * "Cloudy Bay" and "sav blanc" far more often than "Marlborough Sauvignon".
 */
export function findReference(query: string): WineReference | null {
  const needle = query.trim().toLowerCase();
  if (!needle) return null;
  const exact = REFERENCES.find(
    (reference) =>
      reference.label.toLowerCase() === needle || reference.aliases.includes(needle),
  );
  if (exact) return exact;
  return (
    REFERENCES.find((reference) =>
      reference.aliases.some(
        (alias) => alias.includes(needle) || needle.includes(alias),
      ),
    ) ?? null
  );
}

/**
 * The handful guests actually say most nights, in roughly the order a server
 * hears them. The floor shows these and nothing else; the rest of the phrasebook
 * is reachable by search, which keeps the first screen short.
 */
const COMMON_REFERENCE_IDS = [
  "sancerre",
  "marlborough-sav",
  "pinot-grigio",
  "oaked-chardonnay",
  "prosecco",
  "champagne",
  "provence-rose",
  "burgundy-red",
  "chianti",
  "rioja",
  "malbec",
  "barossa-shiraz",
];

export function commonReferences(): WineReference[] {
  return COMMON_REFERENCE_IDS.map((id) => BY_ID.get(id)).filter(
    (reference): reference is WineReference => Boolean(reference),
  );
}

/** Grouped for the floor UI so a server scans a short column, not 30 buttons. */
export function referencesByFamily(): { family: StyleFamily; items: WineReference[] }[] {
  const order: StyleFamily[] = [
    "sparkling",
    "white",
    "orange",
    "rose",
    "red",
    "fortified",
  ];
  return order
    .map((family) => ({
      family,
      items: REFERENCES.filter((reference) => reference.family === family),
    }))
    .filter((group) => group.items.length > 0);
}
