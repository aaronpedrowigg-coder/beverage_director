import Link from "next/link";
import { demoVenue } from "@/lib/auth";

export default async function HomePage() {
  const venue = await demoVenue();

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-between px-5 py-10">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-amber">B2B · staff only</p>
        <h1 className="mt-3 font-display text-5xl leading-[0.95]">
          On List
        </h1>
        <p className="mt-4 max-w-md text-lg text-paper-dim">
          A pocket tool for {venue?.name ?? "one restaurant"}. Tonight&apos;s
          list. Live 86s. Three taps. The server still makes the call.
        </p>
      </div>

      <div className="space-y-3">
        <Link className="tap block bg-paper text-center text-xl font-semibold text-ink" href="/floor">
          Floor device
        </Link>
        <Link className="tap block text-center text-xl" href="/manager">
          Manager
        </Link>
        <p className="pt-2 text-sm text-paper-mute">
          Demo PINs — floor 1234 · manager 2468. No guest QR. No invented bottles.
        </p>
      </div>
    </main>
  );
}
