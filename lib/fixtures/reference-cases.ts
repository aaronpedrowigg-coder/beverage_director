/**
 * Guest utterances that name a wine rather than a dish. These are the openings
 * the dish-first flow cannot answer at all: the wine they name is usually not on
 * our list, and the answer has to be the closest thing we actually pour.
 */
export type ReferenceCase = {
  id: string;
  utterance: string;
  /** What the server taps, or types into the reference search. */
  query: string;
  expect: {
    referenceId: string;
    /** Offer ids that would be a defensible top-three answer. */
    anyOf?: string[];
    /** Offer ids that would be wrong enough to lose the table. */
    never?: string[];
    format: "glass" | "bottle" | null;
  };
};

export const REFERENCE_CASES: ReferenceCase[] = [
  {
    id: "usually-drinks-sancerre",
    utterance: "I usually drink Sancerre.",
    query: "sancerre",
    expect: {
      referenceId: "sancerre",
      anyOf: ["offer-menetou", "offer-house-white"],
      never: ["offer-shiraz-86", "offer-dessert", "offer-barolo"],
      format: "glass",
    },
  },
  {
    id: "cloudy-bay-by-name",
    utterance: "Do you have anything like Cloudy Bay?",
    query: "cloudy bay",
    expect: {
      referenceId: "marlborough-sav",
      anyOf: ["offer-house-white", "offer-menetou"],
      never: ["offer-shiraz-86", "offer-dessert"],
      format: "glass",
    },
  },
  {
    id: "had-a-barolo-in-italy",
    utterance: "We had a Barolo in Italy, something like that.",
    query: "barolo",
    expect: {
      referenceId: "barolo",
      anyOf: ["offer-barolo", "offer-chianti"],
      never: ["offer-shiraz-86", "offer-house-white", "offer-dessert"],
      format: "bottle",
    },
  },
  {
    id: "big-red-please",
    utterance: "Just a big red.",
    query: "barossa shiraz",
    expect: {
      referenceId: "barossa-shiraz",
      never: ["offer-shiraz-86", "offer-house-white", "offer-menetou"],
      format: "bottle",
    },
  },
  {
    id: "nice-light-pinot",
    utterance: "A nice light Pinot, glass.",
    query: "pinot noir",
    expect: {
      referenceId: "burgundy-red",
      anyOf: ["offer-pinot-glass", "offer-grenache"],
      never: ["offer-shiraz-86", "offer-dessert"],
      format: "glass",
    },
  },
  {
    id: "not-sweet-grigio",
    utterance: "Pinot Grigio. Nothing sweet.",
    query: "pinot grigio",
    expect: {
      referenceId: "pinot-grigio",
      anyOf: ["offer-house-white", "offer-menetou"],
      never: ["offer-dessert", "offer-shiraz-86"],
      format: "glass",
    },
  },
  {
    id: "buttery-chardonnay",
    utterance: "I like the big buttery Chardonnays.",
    query: "oaked chardonnay",
    expect: {
      referenceId: "oaked-chardonnay",
      anyOf: ["offer-wrong-vintage"],
      never: ["offer-shiraz-86", "offer-dessert"],
      format: "bottle",
    },
  },
  {
    id: "something-weird",
    utterance: "Something a bit weird. Orange wine?",
    query: "orange wine",
    expect: {
      referenceId: "orange-wine",
      anyOf: ["offer-skin"],
      never: ["offer-shiraz-86"],
      format: "glass",
    },
  },
  {
    id: "chianti-with-anything",
    utterance: "Chianti, or whatever's closest.",
    query: "chianti",
    expect: {
      referenceId: "chianti",
      anyOf: ["offer-chianti", "offer-barolo"],
      never: ["offer-shiraz-86", "offer-house-white"],
      format: "bottle",
    },
  },
  {
    id: "after-dinner-sticky",
    utterance: "Something sweet after dinner.",
    query: "port",
    expect: {
      referenceId: "port",
      anyOf: ["offer-dessert"],
      never: ["offer-shiraz-86"],
      format: "glass",
    },
  },
  {
    id: "rioja-regular",
    utterance: "We always order Rioja.",
    query: "rioja",
    expect: {
      referenceId: "rioja",
      never: ["offer-shiraz-86", "offer-house-white", "offer-dessert"],
      format: "bottle",
    },
  },
  {
    id: "champagne-celebration",
    utterance: "It's her birthday. Champagne.",
    query: "champagne",
    expect: {
      referenceId: "champagne",
      never: ["offer-shiraz-86", "offer-dessert"],
      format: "bottle",
    },
  },
];
