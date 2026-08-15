import type { RecommendInput } from "../types";

/** Real-ish floor utterances turned into the three taps a server would actually hit. */
export type GuestCase = {
  id: string;
  utterance: string;
  input: RecommendInput;
  expect: {
    minShown?: number;
    maxShown?: number;
    colorsAllowed?: string[];
    forbidEightySix: boolean;
    requireHouseIfAvailable?: boolean;
    emptyOk?: boolean;
  };
};

export const GUEST_CASES: GuestCase[] = [
  {
    id: "sancerre-like-glass",
    utterance: "What's like the Sancerre but not that much.",
    input: {
      dishId: null,
      justPick: false,
      format: "glass",
      priceBand: "glass_16",
    },
    expect: { minShown: 1, forbidEightySix: true },
  },
  {
    id: "oysters-just-pick-glass",
    utterance: "What do you drink with the oysters.",
    input: {
      dishId: "dish-oysters",
      justPick: false,
      format: "glass",
      priceBand: "glass_16",
    },
    expect: { minShown: 1, forbidEightySix: true, requireHouseIfAvailable: true },
  },
  {
    id: "steak-bottle-under-80",
    utterance: "Bottle with the sirloin, nothing crazy.",
    input: {
      dishId: "dish-sirloin",
      justPick: false,
      format: "bottle",
      priceBand: "bottle_80",
    },
    expect: { minShown: 1, forbidEightySix: true, requireHouseIfAvailable: true },
  },
  {
    id: "cheap-glass",
    utterance: "The cheap one. A glass.",
    input: {
      dishId: null,
      justPick: true,
      format: "glass",
      priceBand: "glass_12",
    },
    expect: { minShown: 1, forbidEightySix: true },
  },
  {
    id: "splash-date-night",
    utterance: "It's their anniversary. They said spend.",
    input: {
      dishId: "dish-duck",
      justPick: false,
      format: "bottle",
      priceBand: "bottle_splash",
    },
    expect: { minShown: 1, forbidEightySix: true },
  },
  {
    id: "spicy-pork",
    utterance: "Something that can handle the pork belly chilli.",
    input: {
      dishId: "dish-pork",
      justPick: false,
      format: "glass",
      priceBand: "glass_16",
    },
    expect: { minShown: 1, forbidEightySix: true },
  },
  {
    id: "dessert-glass",
    utterance: "A glass with the chocolate tart.",
    input: {
      dishId: "dish-tart",
      justPick: false,
      format: "glass",
      priceBand: "glass_16",
    },
    expect: { minShown: 0, emptyOk: true, forbidEightySix: true },
  },
  {
    id: "no-skin-contact-but-interesting-band",
    utterance: "I don't like orange wine. Just a normal glass of white.",
    input: {
      dishId: null,
      justPick: true,
      format: "glass",
      priceBand: "glass_16",
    },
    expect: { minShown: 1, forbidEightySix: true },
  },
  {
    id: "panic-button",
    utterance: "Just pick for me.",
    input: {
      dishId: null,
      justPick: true,
      format: "glass",
      priceBand: "glass_16",
    },
    expect: { minShown: 1, forbidEightySix: true },
  },
  {
    id: "impossible-band",
    utterance: "A $4 glass of anything.",
    input: {
      dishId: null,
      justPick: true,
      format: "glass",
      priceBand: "glass_12",
    },
    expect: { forbidEightySix: true, emptyOk: true },
  },
];
