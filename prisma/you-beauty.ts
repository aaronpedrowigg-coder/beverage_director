/**
 * You Beauty, Bangalow NSW — winter Inn food menu from YB_Menu_29Jul26.pdf.
 *
 * Wines are not seeded here. The drinks PDF was not readable in this environment,
 * and inventing their list would put bottles on the floor that they do not pour.
 * Import the real CSV (see docs/CSV_CONTRACT.md) once it exists.
 */
export const YOU_BEAUTY = {
  id: "venue-you-beauty",
  organization: "You Beauty",
  name: "You Beauty",
  city: "Bangalow",
  timezone: "Australia/Sydney",
};

export const YOU_BEAUTY_DISHES: {
  id: string;
  name: string;
  course: string;
  hints: string[];
  sort: number;
}[] = [
  { id: "yb-oyster", name: "Oyster, hot sauce", course: "snack", hints: ["seafood", "raw", "light"], sort: 1 },
  { id: "yb-olives", name: "Olives", course: "snack", hints: ["salty"], sort: 2 },
  { id: "yb-focaccia", name: "Focaccia, garlic butter", course: "snack", hints: ["rich", "fatty"], sort: 3 },
  { id: "yb-croc", name: "Croc toast", course: "snack", hints: ["fried"], sort: 4 },
  { id: "yb-jalapeno", name: "Beer-battered jalapeño", course: "snack", hints: ["fried", "spicy"], sort: 5 },
  { id: "yb-bar-plate", name: "Bar plate", course: "snack", hints: ["cheese", "salty"], sort: 6 },
  { id: "yb-potato-cakes", name: "Potato cakes, smoked tomato", course: "snack", hints: ["fried", "smoky"], sort: 7 },
  { id: "yb-chips", name: "Hot chips, aleppo salt", course: "snack", hints: ["fried", "salty"], sort: 8 },
  { id: "yb-risotto", name: "Risotto greens, stracciatella", course: "main", hints: ["rich", "creamy"], sort: 9 },
  { id: "yb-fish-pie", name: "Fish pie", course: "main", hints: ["seafood", "rich", "creamy"], sort: 10 },
  { id: "yb-schnitzel", name: "Chicken schnitzel Caesar", course: "main", hints: ["fried", "rich"], sort: 11 },
  { id: "yb-burger", name: "Cheeseburger and chips", course: "main", hints: ["fatty", "grilled"], sort: 12 },
  { id: "yb-pork", name: "Pork chop, toum, pear mustard", course: "main", hints: ["fatty", "rich"], sort: 13 },
  { id: "yb-steak", name: "Steak and chips", course: "main", hints: ["steak", "grilled", "fatty"], sort: 14 },
  { id: "yb-mash", name: "Mash, gravy", course: "side", hints: ["rich"], sort: 15 },
  { id: "yb-leaves", name: "Market leaves, pecorino", course: "side", hints: ["light"], sort: 16 },
  { id: "yb-carrots", name: "Roasted carrots, hempseed chilli", course: "side", hints: ["spicy", "light"], sort: 17 },
  { id: "yb-sticky-date", name: "Sticky date, miso caramel", course: "dessert", hints: ["dessert"], sort: 18 },
  { id: "yb-sorbet", name: "Sorbet, praline", course: "dessert", hints: ["dessert", "citrus"], sort: 19 },
];
