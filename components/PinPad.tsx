"use client";

import { useState, useTransition } from "react";
import { unlockWithPin } from "@/app/actions/session";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "ok"];

export function PinPad({ role }: { role: "floor" | "manager" }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function press(key: string) {
    setError(null);
    if (key === "clear") {
      setPin("");
      return;
    }
    if (key === "ok") {
      submit(pin);
      return;
    }
    const next = (pin + key).slice(0, 4);
    setPin(next);
    if (next.length === 4) submit(next);
  }

  function submit(value: string) {
    const form = new FormData();
    form.set("pin", value);
    form.set("role", role);
    start(async () => {
      const result = await unlockWithPin(form);
      if (result?.error) {
        setError(result.error);
        setPin("");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-center gap-3" aria-hidden>
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={`h-3.5 w-3.5 rounded-full border border-paper ${
              pin.length > index ? "bg-paper" : "bg-transparent"
            }`}
          />
        ))}
      </div>
      {error ? <p className="text-center text-crush">{error}</p> : null}
      <div className="grid grid-cols-3 gap-3">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className="tap min-h-[72px] text-center text-2xl font-semibold"
            disabled={pending}
            onClick={() => press(key)}
          >
            {key === "clear" ? "⌫" : key === "ok" ? "OK" : key}
          </button>
        ))}
      </div>
      <p className="text-center text-sm text-paper-mute">
        Shared device. PIN dies when you lock.
      </p>
    </div>
  );
}
