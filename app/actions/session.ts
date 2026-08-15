"use server";

import { redirect } from "next/navigation";
import { clearSession, demoVenue, setSession, verifyPin } from "@/lib/auth";

export async function unlockWithPin(formData: FormData) {
  const pin = String(formData.get("pin") ?? "").trim();
  const role = String(formData.get("role") ?? "floor");
  if (!/^\d{4}$/.test(pin)) {
    return { error: "Four digits." };
  }
  if (role !== "floor" && role !== "manager") {
    return { error: "Unknown role." };
  }
  const venue = await demoVenue();
  if (!venue) return { error: "No venue seeded. Run npm run db:setup." };
  const ok = await verifyPin(venue.id, pin, role);
  if (!ok) return { error: "Wrong PIN." };
  await setSession({
    venueId: venue.id,
    venueName: venue.name,
    role,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  });
  redirect(role === "manager" ? "/manager" : "/floor");
}

export async function lockDevice() {
  await clearSession();
  redirect("/");
}
