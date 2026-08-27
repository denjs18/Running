"use client";

import { useState } from "react";

/**
 * Champ numérique piloté au pouce : deux gros boutons +/- et une valeur
 * éditable au clavier si besoin. C'est la brique de toute la saisie.
 */
export function Stepper({
  name,
  label,
  suffix,
  initial,
  step = 1,
  min = 0,
  max = 9999,
  decimals = 0,
}: {
  name: string;
  label: string;
  suffix?: string;
  initial: number;
  step?: number;
  min?: number;
  max?: number;
  decimals?: number;
}) {
  const [value, setValue] = useState(initial);

  const clamp = (n: number) =>
    Math.min(max, Math.max(min, Number(n.toFixed(decimals))));

  return (
    <div className="flex-1">
      <label className="mb-1 block text-[11px] font-medium tracking-wide text-muted uppercase">
        {label}
      </label>
      <div className="flex items-stretch overflow-hidden rounded-xl border border-line bg-panel-2">
        <button
          type="button"
          aria-label={`Diminuer ${label}`}
          onClick={() => setValue((v) => clamp(v - step))}
          className="w-11 shrink-0 text-xl text-muted active:bg-line"
        >
          −
        </button>
        <div className="flex flex-1 items-baseline justify-center gap-1 py-2.5">
          <input
            name={name}
            inputMode="decimal"
            type="number"
            step={step}
            value={Number.isNaN(value) ? "" : value}
            onChange={(e) => setValue(Number.parseFloat(e.target.value))}
            onBlur={() => setValue((v) => (Number.isNaN(v) ? min : clamp(v)))}
            className="w-full min-w-0 bg-transparent text-center text-2xl font-semibold tabular-nums outline-none"
          />
          {suffix && <span className="shrink-0 pr-1 text-xs text-muted">{suffix}</span>}
        </div>
        <button
          type="button"
          aria-label={`Augmenter ${label}`}
          onClick={() => setValue((v) => clamp((Number.isNaN(v) ? min : v) + step))}
          className="w-11 shrink-0 text-xl text-muted active:bg-line"
        >
          +
        </button>
      </div>
    </div>
  );
}
