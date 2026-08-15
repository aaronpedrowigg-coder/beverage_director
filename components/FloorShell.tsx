import Link from "next/link";
import { lockDevice } from "@/app/actions/session";

export function FloorShell({
  venueName,
  role,
  children,
}: {
  venueName: string;
  role: "floor" | "manager";
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto min-h-dvh max-w-[430px] px-4 pb-10 pt-5">
      <header className="mb-4 flex items-baseline justify-between gap-3">
        <h1 className="font-display text-2xl leading-none">{venueName}</h1>
        <form action={lockDevice}>
          <button
            className="text-xs font-semibold uppercase tracking-wide text-ink-faint"
            type="submit"
          >
            Lock
          </button>
        </form>
      </header>
      {/* The wine page covers pairing, so the old three-tap flow is no longer
          worth a permanent slot. It still lives at /floor/food. */}
      {role === "floor" ? (
        <nav className="mb-5 grid grid-cols-3 gap-2">
          <Link className="tap min-h-0 px-2 py-2 text-center text-sm" href="/floor">
            Wine
          </Link>
          <Link
            className="tap min-h-0 px-2 py-2 text-center text-sm"
            href="/floor/eighty-six"
          >
            86
          </Link>
          <Link
            className="tap min-h-0 px-2 py-2 text-center text-sm"
            href="/floor/brief"
          >
            Brief
          </Link>
        </nav>
      ) : (
        <nav className="mb-5 grid grid-cols-3 gap-2">
          <Link className="tap min-h-0 px-2 py-2 text-center text-sm" href="/manager">
            List
          </Link>
          <Link
            className="tap min-h-0 px-2 py-2 text-center text-sm"
            href="/manager/pairings"
          >
            Pairings
          </Link>
          <Link
            className="tap min-h-0 px-2 py-2 text-center text-sm"
            href="/manager/import"
          >
            Import
          </Link>
        </nav>
      )}
      {children}
    </div>
  );
}
