import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./db";

export type Role = "floor" | "manager";

export type Session = {
  venueId: string;
  venueName: string;
  role: Role;
  exp: number;
};

const COOKIE = "bd_session";
const TTL_SECONDS = 60 * 60 * 12;

function secret() {
  return process.env.SESSION_SECRET ?? "dev-only-change-me-before-any-real-venue";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function encodeSession(session: Session): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(token: string | undefined): Session | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
    if (session.exp < Date.now()) return null;
    if (session.role !== "floor" && session.role !== "manager") return null;
    return session;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  return decodeSession(jar.get(COOKIE)?.value);
}

export async function requireSession(role?: Role): Promise<Session> {
  const session = await getSession();
  if (!session) throw new Error("PIN required.");
  if (role === "manager" && session.role !== "manager") {
    throw new Error("Manager PIN required.");
  }
  return session;
}

export async function setSession(session: Session) {
  const jar = await cookies();
  jar.set(COOKIE, encodeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function verifyPin(venueId: string, pin: string, role: Role) {
  const venue = await prisma.venue.findUnique({ where: { id: venueId } });
  if (!venue) return null;
  const hash = role === "manager" ? venue.managerPinHash : venue.floorPinHash;
  const ok = await bcrypt.compare(pin, hash);
  if (!ok) return null;
  return venue;
}

export async function demoVenue() {
  const named = process.env.DEMO_VENUE?.trim();
  if (named) {
    const match = await prisma.venue.findFirst({
      where: { OR: [{ id: named }, { name: named }] },
      include: { organization: true },
    });
    if (match) return match;
  }
  return prisma.venue.findFirst({
    orderBy: { createdAt: "asc" },
    include: { organization: true },
  });
}
