import type { PriceBand } from "./types";

export function formatCents(cents: number): string {
  const dollars = cents / 100;
  if (Number.isInteger(dollars)) return `$${dollars}`;
  return `$${dollars.toFixed(2)}`;
}

/** Inclusive min/max in cents for a staff price-band tap. */
export function bandRange(band: PriceBand): { min: number; max: number } {
  switch (band) {
    case "glass_12":
      return { min: 0, max: 1400 };
    case "glass_16":
      return { min: 1401, max: 1800 };
    case "glass_20":
      return { min: 1801, max: 2300 };
    case "glass_splash":
      return { min: 2301, max: 1_000_000 };
    case "bottle_50":
      return { min: 0, max: 5000 };
    case "bottle_80":
      return { min: 5001, max: 8000 };
    case "bottle_120":
      return { min: 8001, max: 12000 };
    case "bottle_splash":
      return { min: 12001, max: 1_000_000 };
  }
}

export function bandLabel(band: PriceBand): string {
  switch (band) {
    case "glass_12":
      return "Around $12";
    case "glass_16":
      return "Around $16";
    case "glass_20":
      return "Around $20";
    case "glass_splash":
      return "Splash-out glass";
    case "bottle_50":
      return "Under $50";
    case "bottle_80":
      return "Under $80";
    case "bottle_120":
      return "Under $120";
    case "bottle_splash":
      return "Splash-out bottle";
  }
}

export function offerPriceCents(
  glassPriceCents: number | null,
  bottlePriceCents: number,
  format: "glass" | "bottle",
): number | null {
  return format === "glass" ? glassPriceCents : bottlePriceCents;
}
