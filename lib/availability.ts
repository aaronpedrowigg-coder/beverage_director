export type AvailabilityRow = {
  offerId: string;
  type: string;
  createdAt: Date | string;
};

const GONE = new Set(["eighty_sixed"]);

/** Latest event wins. No event means in stock — unknown is not treated as gone. */
export function projectEightySix(events: AvailabilityRow[]): Set<string> {
  const latest = new Map<string, AvailabilityRow>();
  for (const event of events) {
    const prev = latest.get(event.offerId);
    if (!prev || toTime(event.createdAt) >= toTime(prev.createdAt)) {
      latest.set(event.offerId, event);
    }
  }
  const gone = new Set<string>();
  for (const [offerId, event] of latest) {
    if (GONE.has(event.type)) gone.add(offerId);
  }
  return gone;
}

export function isSellable(offerId: string, eightySixed: Set<string>): boolean {
  return !eightySixed.has(offerId);
}

function toTime(value: Date | string): number {
  return value instanceof Date ? value.getTime() : Date.parse(value);
}
