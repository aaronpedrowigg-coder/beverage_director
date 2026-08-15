import type { ShiftBrief as Brief } from "@/lib/brief";

export function ShiftBrief({ brief }: { brief: Brief }) {
  return (
    <article className="space-y-6 print:text-black">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-amber">90-second brief</p>
        <h2 className="font-display text-3xl">{brief.generatedFor}</h2>
      </header>

      <section>
        <h3 className="mb-2 text-sm uppercase tracking-[0.16em] text-paper-mute">86s</h3>
        {brief.eightySix.length === 0 ? (
          <p>None. Do not invent any.</p>
        ) : (
          <ul className="space-y-1">
            {brief.eightySix.map((item) => (
              <li key={item.name} className="text-crush">
                {item.name} · {item.section}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-sm uppercase tracking-[0.16em] text-paper-mute">
          Push tonight
        </h3>
        <ul className="space-y-3">
          {brief.push.map((item) => (
            <li key={item.name}>
              <p className="font-display text-xl">{item.name}</p>
              <p className="text-paper-dim">{item.sellLine}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 text-sm uppercase tracking-[0.16em] text-paper-mute">
          One pairing per main
        </h3>
        <ul className="space-y-3">
          {brief.pairings.map((item) => (
            <li key={item.dish}>
              <p className="font-semibold">{item.dish}</p>
              <p className="font-display text-xl">{item.wine}</p>
              <p className="text-paper-dim">{item.sellLine}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 text-sm uppercase tracking-[0.16em] text-paper-mute">
          By the glass
        </h3>
        <ul className="space-y-2">
          {brief.btg.map((item) => (
            <li
              key={item.name}
              className={item.eightySixed ? "text-crush line-through" : ""}
            >
              <span className="text-amber">{item.price}</span> {item.name}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
