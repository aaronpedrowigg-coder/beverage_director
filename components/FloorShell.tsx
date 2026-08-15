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
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-amber">
            {role === "manager" ? "Back office" : "Floor"}
          </p>
          <h1 className="font-display text-3xl leading-none">{venueName}</h1>
        </div>
        <form action={lockDevice}>
          <button className="tap px-3 py-2 text-sm" type="submit">
            Lock
          </button>
        </form>
      </header>
      {role === "floor" ? (
        <nav className="mb-6 grid grid-cols-4 gap-2">
          <Link className="tap px-2 text-center text-sm" href="/floor">
            Wine
          </Link>
          <Link className="tap px-2 text-center text-sm" href="/floor/food">
            3 taps
          </Link>
          <Link className="tap px-2 text-center text-sm" href="/floor/eighty-six">
            86
          </Link>
          <Link className="tap px-2 text-center text-sm" href="/floor/brief">
            Brief
          </Link>
        </nav>
      ) : (
        <nav className="mb-6 grid grid-cols-3 gap-2">
          <Link className="tap text-center text-sm" href="/manager">
            List
          </Link>
          <Link className="tap text-center text-sm" href="/manager/pairings">
            Pairings
          </Link>
          <Link className="tap text-center text-sm" href="/manager/import">
            Import
          </Link>
        </nav>
      )}
      {children}
    </div>
  );
}
