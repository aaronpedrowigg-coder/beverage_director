import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { YOU_BEAUTY, YOU_BEAUTY_DISHES } from "./you-beauty";

const prisma = new PrismaClient();

type SeedSku = {
  key: string;
  producer: string;
  cuvee: string;
  vintage: string;
  color: string;
  region: string;
  country: string;
  grapes: string[];
  styleTags: string[];
  abvTenths?: number;
  vegan?: string;
  organic?: string;
};

type SeedOffer = {
  sku: string;
  bin: string;
  section: string;
  glass?: number;
  bottle: number;
  pos: string;
  featured?: boolean;
  crowd?: boolean;
  sell: string;
  push?: string;
};

const skus: SeedSku[] = [
  { key: "house-bubbles", producer: "Willow", cuvee: "House Bubbles", vintage: "NV", color: "sparkling", region: "King Valley", country: "AU", grapes: ["Prosecco"], styleTags: ["sparkling", "crisp", "crowd"] },
  { key: "camille-saves", producer: "Camille Savès", cuvee: "Carte Blanche Brut", vintage: "NV", color: "sparkling", region: "Champagne", country: "FR", grapes: ["Pinot Noir", "Chardonnay"], styleTags: ["sparkling", "high-acid"] },
  { key: "pelle", producer: "Domaine Pellé", cuvee: "Menetou-Salon", vintage: "2023", color: "white", region: "Loire", country: "FR", grapes: ["Sauvignon Blanc"], styleTags: ["crisp", "high-acid", "aromatic"] },
  { key: "tiefen", producer: "Tiefenbrunner", cuvee: "Pinot Grigio", vintage: "2023", color: "white", region: "Alto Adige", country: "IT", grapes: ["Pinot Grigio"], styleTags: ["crisp", "crowd"] },
  { key: "yang-rouss", producer: "Yangarra", cuvee: "Roussanne", vintage: "2022", color: "white", region: "McLaren Vale", country: "AU", grapes: ["Roussanne"], styleTags: ["textured", "high-acid"] },
  { key: "momento", producer: "Momento Mori", cuvee: "Skin Contact", vintage: "2023", color: "orange", region: "Gippsland", country: "AU", grapes: ["Riesling"], styleTags: ["skin-contact", "unusual"] },
  { key: "vasse", producer: "Vasse Felix", cuvee: "Premier Chardonnay", vintage: "2022", color: "white", region: "Margaret River", country: "AU", grapes: ["Chardonnay"], styleTags: ["oaky"] },
  { key: "peyrassol", producer: "Commanderie de Peyrassol", cuvee: "Rosé", vintage: "2023", color: "rose", region: "Provence", country: "FR", grapes: ["Cinsault", "Grenache"], styleTags: ["crisp", "crowd"] },
  { key: "felton", producer: "Felton Road", cuvee: "Bannockburn Pinot", vintage: "2022", color: "red", region: "Central Otago", country: "NZ", grapes: ["Pinot Noir"], styleTags: ["light-red", "high-acid"] },
  { key: "yang-gren", producer: "Yangarra", cuvee: "Old Vine Grenache", vintage: "2021", color: "red", region: "McLaren Vale", country: "AU", grapes: ["Grenache"], styleTags: ["low-tannin", "aromatic"] },
  { key: "produttori-langhe", producer: "Produttori del Barbaresco", cuvee: "Langhe Nebbiolo", vintage: "2022", color: "red", region: "Piedmont", country: "IT", grapes: ["Nebbiolo"], styleTags: ["structured", "high-acid", "high-tannin"] },
  { key: "thistledown", producer: "Thistledown", cuvee: "Gorgeous Shiraz", vintage: "2022", color: "red", region: "McLaren Vale", country: "AU", grapes: ["Shiraz"], styleTags: ["heavy", "crowd"] },
  { key: "recougne", producer: "Château Recougne", cuvee: "Bordeaux Supérieur", vintage: "2020", color: "red", region: "Bordeaux", country: "FR", grapes: ["Merlot", "Cabernet Sauvignon"], styleTags: ["structured", "crowd"] },
  { key: "lustau", producer: "Lustau", cuvee: "East India Solera", vintage: "NV", color: "fortified", region: "Jerez", country: "ES", grapes: ["Palomino"], styleTags: ["sweet", "oxidative"] },
  { key: "grosset", producer: "Grosset", cuvee: "Polish Hill Riesling", vintage: "2024", color: "white", region: "Clare Valley", country: "AU", grapes: ["Riesling"], styleTags: ["high-acid", "aromatic", "crisp"] },
  { key: "jermann", producer: "Jermann", cuvee: "Pinot Bianco", vintage: "2023", color: "white", region: "Friuli", country: "IT", grapes: ["Pinot Bianco"], styleTags: ["crisp"] },
  { key: "occhipinti", producer: "Occhipinti", cuvee: "SP68 Bianco", vintage: "2023", color: "white", region: "Sicily", country: "IT", grapes: ["Zibibbo", "Albanello"], styleTags: ["aromatic", "unusual"] },
  { key: "roulot-bourg", producer: "Hommage à Roulot", cuvee: "Bourgogne Blanc", vintage: "2022", color: "white", region: "Burgundy", country: "FR", grapes: ["Chardonnay"], styleTags: ["high-acid"] },
  { key: "tyrrells", producer: "Tyrrell's", cuvee: "Vat 1 Semillon", vintage: "2018", color: "white", region: "Hunter Valley", country: "AU", grapes: ["Semillon"], styleTags: ["high-acid", "unusual"] },
  { key: "cloudline", producer: "Cloudline", cuvee: "Pinot Noir", vintage: "2022", color: "red", region: "Willamette", country: "US", grapes: ["Pinot Noir"], styleTags: ["light-red", "crowd"] },
  { key: "fontodi", producer: "Fontodi", cuvee: "Chianti Classico", vintage: "2021", color: "red", region: "Tuscany", country: "IT", grapes: ["Sangiovese"], styleTags: ["structured", "high-acid"] },
  { key: "produttori-barb", producer: "Produttori del Barbaresco", cuvee: "Barbaresco", vintage: "2019", color: "red", region: "Piedmont", country: "IT", grapes: ["Nebbiolo"], styleTags: ["structured", "high-tannin", "high-acid"] },
  { key: "clape", producer: "Auguste Clape", cuvee: "Le Vin des Amis", vintage: "2022", color: "red", region: "Rhône", country: "FR", grapes: ["Syrah"], styleTags: ["structured"] },
  { key: "henschke", producer: "Henschke", cuvee: "Keyneton Euphonium", vintage: "2019", color: "red", region: "Barossa", country: "AU", grapes: ["Shiraz", "Cabernet Sauvignon"], styleTags: ["heavy", "structured"] },
  { key: "mount-langi", producer: "Mount Langi Ghiran", cuvee: "Cliff Edge Shiraz", vintage: "2021", color: "red", region: "Grampians", country: "AU", grapes: ["Shiraz"], styleTags: ["high-acid", "structured"] },
  { key: "ridge", producer: "Ridge", cuvee: "Geyserville", vintage: "2021", color: "red", region: "Sonoma", country: "US", grapes: ["Zinfandel"], styleTags: ["heavy", "structured"] },
  { key: "lopez", producer: "López de Heredia", cuvee: "Viña Tondonia Reserva", vintage: "2011", color: "red", region: "Rioja", country: "ES", grapes: ["Tempranillo"], styleTags: ["oxidative", "structured"] },
  { key: "tempier", producer: "Domaine Tempier", cuvee: "Bandol Rosé", vintage: "2023", color: "rose", region: "Bandol", country: "FR", grapes: ["Mourvèdre"], styleTags: ["structured", "high-acid"] },
  { key: "larmandier", producer: "Larmandier-Bernier", cuvee: "Latitude Extra Brut", vintage: "NV", color: "sparkling", region: "Champagne", country: "FR", grapes: ["Chardonnay"], styleTags: ["sparkling", "high-acid"] },
  { key: "raventos", producer: "Raventós i Blanc", cuvee: "De Nit", vintage: "2021", color: "sparkling", region: "Penedès", country: "ES", grapes: ["Xarel-lo"], styleTags: ["sparkling", "high-acid"] },
  { key: "puffeney", producer: "Jacques Puffeney", cuvee: "Arbois Poulsard", vintage: "2018", color: "red", region: "Jura", country: "FR", grapes: ["Poulsard"], styleTags: ["light-red", "unusual"] },
  { key: "occhipinti-frappato", producer: "Occhipinti", cuvee: "Frappato", vintage: "2022", color: "red", region: "Sicily", country: "IT", grapes: ["Frappato"], styleTags: ["light-red", "aromatic"] },
  { key: "castagna", producer: "Castagna", cuvee: "Un Segreto Sangiovese", vintage: "2020", color: "red", region: "Beechworth", country: "AU", grapes: ["Sangiovese"], styleTags: ["structured", "high-acid"] },
  { key: "giaconda", producer: "Giaconda", cuvee: "Chardonnay", vintage: "2022", color: "white", region: "Beechworth", country: "AU", grapes: ["Chardonnay"], styleTags: ["oaky", "structured"] },
  { key: "cuilleron", producer: "Yves Cuilleron", cuvee: "Condrieu", vintage: "2022", color: "white", region: "Rhône", country: "FR", grapes: ["Viognier"], styleTags: ["aromatic", "rich"] },
  { key: "trimbach", producer: "Trimbach", cuvee: "Réserve Riesling", vintage: "2021", color: "white", region: "Alsace", country: "FR", grapes: ["Riesling"], styleTags: ["high-acid", "aromatic"] },
  { key: "weingut-keller", producer: "Keller", cuvee: "Von der Fels Riesling", vintage: "2022", color: "white", region: "Rheinhessen", country: "DE", grapes: ["Riesling"], styleTags: ["high-acid", "off-dry"] },
  { key: "brovia", producer: "Brovia", cuvee: "Dolcetto d'Alba", vintage: "2022", color: "red", region: "Piedmont", country: "IT", grapes: ["Dolcetto"], styleTags: ["low-tannin", "crowd"] },
  { key: "muga", producer: "Muga", cuvee: "Reserva", vintage: "2019", color: "red", region: "Rioja", country: "ES", grapes: ["Tempranillo"], styleTags: ["structured", "crowd"] },
  { key: "catena", producer: "Catena", cuvee: "Appellation Malbec", vintage: "2021", color: "red", region: "Mendoza", country: "AR", grapes: ["Malbec"], styleTags: ["heavy", "crowd"] },
  { key: "shaw-smith", producer: "Shaw + Smith", cuvee: "Sauvignon Blanc", vintage: "2024", color: "white", region: "Adelaide Hills", country: "AU", grapes: ["Sauvignon Blanc"], styleTags: ["crisp", "aromatic", "crowd"] },
  { key: "tolpuddle", producer: "Tolpuddle", cuvee: "Chardonnay", vintage: "2023", color: "white", region: "Tasmania", country: "AU", grapes: ["Chardonnay"], styleTags: ["high-acid"] },
  { key: "by-farr", producer: "By Farr", cuvee: "Pinot Noir", vintage: "2022", color: "red", region: "Geelong", country: "AU", grapes: ["Pinot Noir"], styleTags: ["light-red", "structured"] },
  { key: "clendinnen", producer: "Bindi", cuvee: "Dixon Pinot Noir", vintage: "2022", color: "red", region: "Macedon", country: "AU", grapes: ["Pinot Noir"], styleTags: ["light-red", "high-acid"] },
  { key: "jam-shem", producer: "Jam Shem", cuvee: "House Red", vintage: "2023", color: "red", region: "Heathcote", country: "AU", grapes: ["Shiraz"], styleTags: ["crowd", "heavy"] },
  { key: "house-white", producer: "Willow", cuvee: "House White", vintage: "2024", color: "white", region: "Adelaide Hills", country: "AU", grapes: ["Sauvignon Blanc"], styleTags: ["crisp", "crowd", "high-acid"] },
];

const offers: SeedOffer[] = [
  { sku: "house-bubbles", bin: "S1", section: "btg", glass: 1200, bottle: 5200, pos: "BTG-BUB", crowd: true, sell: "House bubbles. Cold, simple, start them here." },
  { sku: "house-white", bin: "W1", section: "btg", glass: 1200, bottle: 4800, pos: "BTG-HW", crowd: true, featured: true, push: "By-the-glass we need to move", sell: "Crisp house white. Easy, cold, nobody argues." },
  { sku: "jam-shem", bin: "R1", section: "btg", glass: 1200, bottle: 4800, pos: "BTG-HR", crowd: true, sell: "House red. Soft, dark fruit. Fine if they do not care." },
  { sku: "tiefen", bin: "W2", section: "btg", glass: 1400, bottle: 6200, pos: "BTG-PG", crowd: true, sell: "Pinot Grigio. Clean, light. Say it is not sweet." },
  { sku: "pelle", bin: "W3", section: "btg", glass: 1600, bottle: 7200, pos: "BTG-MS", crowd: true, sell: "Like Sancerre. Grapefruit, flint, stays dry." },
  { sku: "shaw-smith", bin: "W4", section: "btg", glass: 1600, bottle: 7000, pos: "BTG-SS", crowd: true, sell: "Adelaide Hills sav. Passionfruit, dry finish. Safe." },
  { sku: "peyrassol", bin: "O1", section: "btg", glass: 1500, bottle: 6800, pos: "BTG-ROSE", crowd: true, sell: "Pale rosé. Dry, strawberry, works as a starter." },
  { sku: "yang-rouss", bin: "W5", section: "btg", glass: 1800, bottle: 7800, pos: "BTG-YR", sell: "Roussanne. A bit richer than the sav. Good with chicken." },
  { sku: "yang-gren", bin: "R2", section: "btg", glass: 1800, bottle: 7600, pos: "BTG-YG", featured: true, push: "Dying vintage — two cases left", sell: "Grenache. Red fruit, low tannin. Good with spice." },
  { sku: "momento", bin: "W6", section: "btg", glass: 1900, bottle: 7800, pos: "BTG-SKIN", featured: true, sell: "Amber, a bit tannic, apricot skins. Only if they want something different." },
  { sku: "produttori-langhe", bin: "R3", section: "btg", glass: 2000, bottle: 8200, pos: "BTG-NEB", sell: "Nebbiolo by the glass. Rose, tar, more grip. Steak or duck." },
  { sku: "felton", bin: "R4", section: "btg", glass: 2200, bottle: 8900, pos: "BTG-PN", crowd: true, sell: "Pinot. Cherry, light. Fish if they insist on red." },
  { sku: "thistledown", bin: "R5", section: "btg", glass: 1600, bottle: 6800, pos: "BTG-SHZ", crowd: true, sell: "McLaren Vale shiraz. Friendly, dark fruit." },
  { sku: "lustau", bin: "D1", section: "btg", glass: 1400, bottle: 6200, pos: "BTG-SHERRY", sell: "Sticky sherry. Nutty. Chocolate tart or cheese." },
  { sku: "raventos", bin: "S2", section: "sparkling", bottle: 7800, pos: "SP-REN", sell: "Spanish bubbles, dry, cheaper than Champagne. Fine celebration." },
  { sku: "camille-saves", bin: "S3", section: "sparkling", bottle: 11800, pos: "SP-CS", sell: "Grower Champagne. Proper toast if they will spend." },
  { sku: "larmandier", bin: "S4", section: "sparkling", bottle: 16500, pos: "SP-LB", sell: "Extra brut, very dry, chalky. For people who drink Champagne." },
  { sku: "grosset", bin: "W7", section: "white", bottle: 9200, pos: "W-GR", sell: "Clare riesling. Lime, bone dry. Oysters or spicy pork." },
  { sku: "trimbach", bin: "W8", section: "white", bottle: 8800, pos: "W-TR", sell: "Alsace riesling. Dry, steel. Safe with fish." },
  { sku: "weingut-keller", bin: "W9", section: "white", bottle: 11000, pos: "W-KE", sell: "German riesling, a touch of fruit. Handles chilli." },
  { sku: "jermann", bin: "W10", section: "white", bottle: 7400, pos: "W-JE", crowd: true, sell: "Pinot Bianco. Quiet, clean. People who want 'just white wine'." },
  { sku: "occhipinti", bin: "W11", section: "white", bottle: 9600, pos: "W-OC", sell: "Sicilian white, a bit wild, orange peel. If they want interesting." },
  { sku: "vasse", bin: "W12", section: "white", bottle: 7900, pos: "W-VF", crowd: true, sell: "Margaret River chardonnay. The 2022. We do not have the 2021." },
  { sku: "tolpuddle", bin: "W13", section: "white", bottle: 11500, pos: "W-TO", sell: "Tassie chardonnay. Tight, citrus, less oak than Vasse." },
  { sku: "tyrrells", bin: "W14", section: "white", bottle: 10500, pos: "W-TY", featured: true, push: "Aged Hunter — two bottles", sell: "Hunter semillon, aged. Lemon toast. Nerdy and good with oysters." },
  { sku: "cuilleron", bin: "W15", section: "white", bottle: 12800, pos: "W-YC", sell: "Condrieu. Apricot, rich. Chicken or burrata, not oysters." },
  { sku: "giaconda", bin: "W16", section: "white", bottle: 21000, pos: "W-GI", sell: "Beechworth chardonnay. The splash-out white." },
  { sku: "tempier", bin: "O2", section: "rose", bottle: 9800, pos: "O-TE", sell: "Bandol rosé. Serious pink. Food wine, not a spritz." },
  { sku: "cloudline", bin: "R6", section: "red", bottle: 7200, pos: "R-CL", crowd: true, sell: "Oregon pinot. Soft, friendly. Safe bottle under eighty." },
  { sku: "occhipinti-frappato", bin: "R7", section: "red", bottle: 8600, pos: "R-FR", sell: "Frappato. Light, red fruit, chilled is fine." },
  { sku: "puffeney", bin: "R8", section: "red", bottle: 14000, pos: "R-JP", sell: "Jura poulsard. Pale, earthy. Only if they asked for weird." },
  { sku: "brovia", bin: "R9", section: "red", bottle: 6900, pos: "R-BR", crowd: true, sell: "Dolcetto. Juicy, low fuss. Pizza-energy with the chicken." },
  { sku: "fontodi", bin: "R10", section: "red", bottle: 9200, pos: "R-FO", crowd: true, sell: "Chianti. Cherry, herbs. House bottle with the steak." },
  { sku: "castagna", bin: "R11", section: "red", bottle: 11800, pos: "R-CA", sell: "Beechworth sangiovese. Same idea as Chianti, local." },
  { sku: "recougne", bin: "R12", section: "red", bottle: 6200, pos: "R-RE", crowd: true, sell: "Bordeaux that does not scare anyone. Cabernet shape, friendly price." },
  { sku: "muga", bin: "R13", section: "red", bottle: 8800, pos: "R-MU", crowd: true, sell: "Rioja reserva. Vanilla, leather, steak people like it." },
  { sku: "catena", bin: "R14", section: "red", bottle: 7400, pos: "R-CT", crowd: true, sell: "Malbec. Dark, plush. If they said 'big red'." },
  { sku: "mount-langi", bin: "R15", section: "red", bottle: 7900, pos: "R-ML", sell: "Grampians shiraz. Pepper, not jam. Better with duck than the house red." },
  { sku: "clape", bin: "R16", section: "red", bottle: 13500, pos: "R-AC", sell: "Northern Rhône syrah. Pepper, olive, spendy but not crazy." },
  { sku: "produttori-barb", bin: "R17", section: "red", bottle: 16500, pos: "R-PB", sell: "Barbaresco. Rose, tar, needs food. Duck or sirloin." },
  { sku: "lopez", bin: "R18", section: "red", bottle: 17500, pos: "R-LH", sell: "Old Rioja. Oxidative, walnut. Cheese or people who drink 'real wine'." },
  { sku: "ridge", bin: "R19", section: "red", bottle: 15500, pos: "R-RI", sell: "Geyserville. Zin that is not jammy. American splash-out." },
  { sku: "henschke", bin: "R20", section: "red", bottle: 14500, pos: "R-HE", sell: "Barossa blend. Full. Anniversary energy without the Hill of Grace price." },
  { sku: "by-farr", bin: "R21", section: "red", bottle: 12800, pos: "R-BF", sell: "Geelong pinot. More serious than the glass pinot." },
  { sku: "clendinnen", bin: "R22", section: "red", bottle: 11900, pos: "R-BI", sell: "Macedon pinot. High acid, pretty. Fish or duck." },
];

const dishes = [
  { id: "dish-oysters", name: "Oysters", course: "starter", hints: ["seafood", "raw", "light"], sort: 1 },
  { id: "dish-tartare", name: "Steak tartare", course: "starter", hints: ["raw", "rich"], sort: 2 },
  { id: "dish-burrata", name: "Burrata", course: "starter", hints: ["rich", "light"], sort: 3 },
  { id: "dish-chicken", name: "Roast chicken", course: "main", hints: ["rich"], sort: 4 },
  { id: "dish-duck", name: "Duck breast", course: "main", hints: ["rich", "fatty"], sort: 5 },
  { id: "dish-sirloin", name: "Dry-aged sirloin", course: "main", hints: ["steak", "grilled"], sort: 6 },
  { id: "dish-risotto", name: "Mushroom risotto", course: "main", hints: ["rich"], sort: 7 },
  { id: "dish-fish", name: "Market fish", course: "main", hints: ["seafood", "light"], sort: 8 },
  { id: "dish-pork", name: "Chilli pork belly", course: "main", hints: ["spicy", "fatty"], sort: 9 },
  { id: "dish-tart", name: "Chocolate tart", course: "dessert", hints: ["dessert"], sort: 10 },
  { id: "dish-cheese", name: "Cheese", course: "dessert", hints: ["cheese"], sort: 11 },
];

const pairings: { dish: string; sku: string; priority: number; sell: string }[] = [
  { dish: "dish-oysters", sku: "pelle", priority: 1, sell: "House pick with oysters. Cold, citrus, done." },
  { dish: "dish-oysters", sku: "grosset", priority: 2, sell: "If they want a bottle: Polish Hill. Lime, dry." },
  { dish: "dish-tartare", sku: "felton", priority: 1, sell: "Tartare wants the pinot. Light red, high acid." },
  { dish: "dish-burrata", sku: "peyrassol", priority: 1, sell: "Burrata and the pale rosé. Do not oversell it." },
  { dish: "dish-chicken", sku: "yang-rouss", priority: 1, sell: "Chicken. Roussanne. A bit of weight, still fresh." },
  { dish: "dish-duck", sku: "yang-gren", priority: 1, sell: "Duck and grenache. That's the card. Not the shiraz." },
  { dish: "dish-duck", sku: "produttori-barb", priority: 2, sell: "If they are spending: Barbaresco with the duck." },
  { dish: "dish-sirloin", sku: "fontodi", priority: 1, sell: "Steak. Chianti. That's the card." },
  { dish: "dish-sirloin", sku: "produttori-langhe", priority: 2, sell: "Glass of nebbiolo if they do not want a bottle." },
  { dish: "dish-risotto", sku: "vasse", priority: 1, sell: "Mushrooms and the chardonnay. Say 'a bit of oak, it works'." },
  { dish: "dish-fish", sku: "shaw-smith", priority: 1, sell: "Fish. Sav blanc. Keep it simple." },
  { dish: "dish-pork", sku: "yang-gren", priority: 1, sell: "Grenache with the chilli pork. Fruit, not fire." },
  { dish: "dish-pork", sku: "weingut-keller", priority: 2, sell: "If they want white: the German riesling. A little fruit, kills heat." },
  { dish: "dish-tart", sku: "lustau", priority: 1, sell: "The sticky with the tart. Don't overthink it." },
  { dish: "dish-cheese", sku: "lopez", priority: 1, sell: "Old Rioja with cheese. Or the sherry if they want a glass." },
];

async function main() {
  await prisma.outcome.deleteMany();
  await prisma.recommendationEvent.deleteMany();
  await prisma.availabilityEvent.deleteMany();
  await prisma.housePairing.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.sku.deleteMany();
  await prisma.wineList.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.organization.deleteMany();

  const target = (process.argv[2] || process.env.SEED_VENUE || "willow").toLowerCase();
  if (target === "you-beauty" || target === "youbeauty") {
    await seedYouBeauty();
    return;
  }

  await seedWillow();
}

async function seedYouBeauty() {
  const org = await prisma.organization.create({
    data: { name: YOU_BEAUTY.organization },
  });
  const venue = await prisma.venue.create({
    data: {
      id: YOU_BEAUTY.id,
      organizationId: org.id,
      name: YOU_BEAUTY.name,
      city: YOU_BEAUTY.city,
      timezone: YOU_BEAUTY.timezone,
      floorPinHash: await bcrypt.hash("1234", 10),
      managerPinHash: await bcrypt.hash("2468", 10),
    },
  });
  await prisma.wineList.create({
    data: {
      venueId: venue.id,
      version: 1,
      status: "published",
      publishedAt: new Date(),
    },
  });
  for (const dish of YOU_BEAUTY_DISHES) {
    await prisma.dish.create({
      data: {
        id: dish.id,
        venueId: venue.id,
        name: dish.name,
        course: dish.course,
        styleHints: JSON.stringify(dish.hints),
        sortOrder: dish.sort,
        active: true,
      },
    });
  }
  console.log(`Seeded ${venue.name}: 0 wines, ${YOU_BEAUTY_DISHES.length} dishes.`);
  console.log("Wines are not invented. Import the real CSV from the manager screen.");
  console.log("Floor PIN 1234 · Manager PIN 2468 — placeholders, not their real PINs.");
}

async function seedWillow() {
  await prisma.outcome.deleteMany();
  await prisma.recommendationEvent.deleteMany();
  await prisma.availabilityEvent.deleteMany();
  await prisma.housePairing.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.sku.deleteMany();
  await prisma.wineList.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.organization.deleteMany();

  const org = await prisma.organization.create({
    data: { name: "Willow Hospitality" },
  });

  const venue = await prisma.venue.create({
    data: {
      id: "venue-willow",
      organizationId: org.id,
      name: "Willow & Rye",
      city: "Melbourne",
      timezone: "Australia/Melbourne",
      floorPinHash: await bcrypt.hash("1234", 10),
      managerPinHash: await bcrypt.hash("2468", 10),
    },
  });

  const list = await prisma.wineList.create({
    data: {
      venueId: venue.id,
      version: 1,
      status: "published",
      publishedAt: new Date(),
    },
  });

  const skuIds = new Map<string, string>();
  for (const sku of skus) {
    const row = await prisma.sku.create({
      data: {
        producer: sku.producer,
        cuvee: sku.cuvee,
        vintage: sku.vintage,
        color: sku.color,
        region: sku.region,
        country: sku.country,
        grapes: JSON.stringify(sku.grapes),
        styleTags: JSON.stringify(sku.styleTags),
        abvTenths: sku.abvTenths ?? null,
        vegan: sku.vegan ?? "unknown",
        organic: sku.organic ?? "unknown",
      },
    });
    skuIds.set(sku.key, row.id);
  }

  const offerIds = new Map<string, string>();
  for (const offer of offers) {
    const skuId = skuIds.get(offer.sku);
    if (!skuId) throw new Error(`Missing sku ${offer.sku}`);
    const row = await prisma.offer.create({
      data: {
        listId: list.id,
        skuId,
        binNumber: offer.bin,
        section: offer.section,
        glassPriceCents: offer.glass ?? null,
        bottlePriceCents: offer.bottle,
        posItemId: offer.pos,
        featured: Boolean(offer.featured),
        crowdPleaser: Boolean(offer.crowd),
        pushReason: offer.push ?? null,
        sellLine: offer.sell,
      },
    });
    offerIds.set(offer.sku, row.id);
  }

  for (const dish of dishes) {
    await prisma.dish.create({
      data: {
        id: dish.id,
        venueId: venue.id,
        name: dish.name,
        course: dish.course,
        styleHints: JSON.stringify(dish.hints),
        sortOrder: dish.sort,
        active: true,
      },
    });
  }

  for (const pairing of pairings) {
    const offerId = offerIds.get(pairing.sku);
    if (!offerId) throw new Error(`Missing offer for pairing ${pairing.sku}`);
    await prisma.housePairing.create({
      data: {
        dishId: pairing.dish,
        offerId,
        priority: pairing.priority,
        sellLine: pairing.sell,
      },
    });
  }

  const shiraz = offerIds.get("thistledown");
  const puffs = offerIds.get("puffeney");
  if (shiraz) {
    await prisma.availabilityEvent.create({
      data: {
        venueId: venue.id,
        offerId: shiraz,
        type: "eighty_sixed",
        note: "Last bottle at 18:10",
        createdBy: "seed",
      },
    });
  }
  if (puffs) {
    await prisma.availabilityEvent.create({
      data: {
        venueId: venue.id,
        offerId: puffs,
        type: "eighty_sixed",
        note: "Coravin empty",
        createdBy: "seed",
      },
    });
  }

  console.log(`Seeded ${venue.name}: ${offers.length} offers, ${dishes.length} dishes.`);
  console.log("Floor PIN 1234 · Manager PIN 2468");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
