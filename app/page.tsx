import Link from "next/link";
import { redirect } from "next/navigation";
import { demoVenue, getSession } from "@/lib/auth";
import { isDatabaseUninitialized } from "@/lib/db";

type Venue = Awaited<ReturnType<typeof demoVenue>>;

// Reads live venue state, so it must not be baked in at build time.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let venue: Venue = null;
  let setupNeeded = false;

  try {
    venue = await demoVenue();
    setupNeeded = venue === null;
  } catch (error) {
    if (!isDatabaseUninitialized(error)) throw error;
    setupNeeded = true;
  }

  if (setupNeeded) return <SetupNeeded />;

  // An unlocked device goes straight to the wine page. A server opening the app
  // mid-service wants the wine in their hand, not a menu of menus.
  const session = await getSession();
  if (session) redirect(session.role === "manager" ? "/manager" : "/floor");

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-between px-5 py-10">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-brand">B2B · staff only</p>
        <h1 className="mt-3 font-display text-5xl leading-[0.95]">
          On List
        </h1>
        <p className="mt-4 max-w-md text-lg text-ink-soft">
          A pocket tool for {venue?.name ?? "one restaurant"}. Tonight&apos;s
          list. Live 86s. Three taps. The server still makes the call.
        </p>
      </div>

      <div className="space-y-3">
        <Link className="tap block bg-brand text-center text-xl font-semibold text-white" href="/floor">
          Floor device
        </Link>
        <Link className="tap block text-center text-xl" href="/manager">
          Manager
        </Link>
        <p className="pt-2 text-sm text-ink-faint">
          Demo PINs — floor 1234 · manager 2468. No guest QR. No invented bottles.
        </p>
      </div>
    </main>
  );
}

function SetupNeeded() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-10">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-brand">Setup</p>
        <h1 className="mt-3 font-display text-4xl leading-tight">
          No venue yet
        </h1>
        <p className="mt-4 text-lg text-ink-soft">
          The database has not been created and seeded, so there is no list to
          pour from. Run this once, then reload:
        </p>
      </div>

      <pre className="overflow-x-auto rounded-lg bg-brand-soft p-4 text-sm text-ink">
        <code>npm run db:setup</code>
      </pre>

      <p className="text-sm text-ink-faint">
        That generates the Prisma client, pushes the schema, and seeds the demo
        venue. It needs a <code className="text-ink-soft">.env</code> file —
        copy it from <code className="text-ink-soft">.env.example</code> if it
        is missing.
      </p>
    </main>
  );
}
