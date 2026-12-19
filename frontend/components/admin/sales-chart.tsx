"use client";

import { useState } from "react";
import { formatCompactPrice, formatPrice } from "@/lib/format";
import { shop } from "@/lib/shop";
import type { Period, SalesPoint } from "@/lib/types";

// Bars: this period. Line: the period before. Both in lira on the same axis.
// Plain HTML and SVG, so no chart library is sent to the browser.
export function SalesChart({ points, period, names }: { points: SalesPoint[]; period: Period; names: { current: string; previous: string } }) {
  const [active, setActive] = useState<number | null>(null);

  const top = niceMax(Math.max(...points.map((p) => Math.max(p.sales ?? 0, p.previousSales))));
  const percent = (value: number) => (value / top) * 100;
  const center = (index: number) => ((index + 0.5) / points.length) * 100;
  const step = { TODAY: 3, WEEK: 1, MONTH: 5 }[period];
  const shown = active === null ? undefined : points[active];

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") setActive(null);
    const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (move === 0) return;
    event.preventDefault();
    setActive((index) => Math.min(points.length - 1, Math.max(0, index === null ? 0 : index + move)));
  }

  return (
    <figure>
      <figcaption className="mb-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
        <span className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-[3px] bg-accent" /> {names.current}</span>
        <span className="flex items-center gap-2"><span aria-hidden className="h-0.5 w-4 rounded bg-[#85808f]" /> {names.previous}</span>
      </figcaption>

      <div className="flex">
        <div aria-hidden className="relative h-60 w-14 shrink-0 text-sm tabular-nums text-soft">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="absolute right-3 translate-y-1/2" style={{ bottom: `${i * 25}%` }}>{axisLabel((top / 4) * i)}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            tabIndex={0}
            role="group"
            aria-label={`Sales chart: ${names.current} compared with ${names.previous}. Use the left and right arrow keys to read the values.`}
            className="relative h-60 rounded"
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            onPointerLeave={() => setActive(null)}
          >
            {[0, 1, 2, 3, 4].map((i) => <span key={i} aria-hidden className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${i * 25}%` }} />)}

            <div className="absolute inset-0 flex">
              {points.map((point, index) => (
                // The whole column reacts to the pointer, not only the thin bar
                <div key={point.start} onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)}
                  className={`flex flex-1 items-end justify-center ${index === active ? "bg-accent-soft/60" : ""}`}>
                  {!!point.sales && (
                    <span className={`w-[68%] max-w-6 rounded-t bg-accent transition-opacity ${active !== null && index !== active ? "opacity-50" : ""}`}
                      style={{ height: `${percent(point.sales)}%` }} />
                  )}
                </div>
              ))}
            </div>

            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full overflow-visible">
              {/* non-scaling-stroke: the drawing is stretched to the card, but the line stays 2px */}
              <polyline points={points.map((p, i) => `${center(i)},${100 - percent(p.previousSales)}`).join(" ")}
                fill="none" stroke="#85808f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>

            {shown && active !== null && (
              <div role="status" className="pointer-events-none absolute top-0 z-10 w-48 rounded-xl border border-line bg-card p-3 text-sm shadow-lg shadow-ink/10"
                style={center(active) < 50 ? { left: `calc(${center(active)}% + 16px)` } : { right: `calc(${100 - center(active)}% + 16px)` }}>
                <p className="mb-1.5 text-soft">{pointLabel(shown.start, period, true)}</p>
                <p className="flex items-center gap-2">
                  <span aria-hidden className="h-0.5 w-3 rounded bg-accent" />
                  <strong className="font-semibold tabular-nums">{shown.sales === null ? "Not yet" : formatPrice(shown.sales)}</strong>
                </p>
                <p className="flex items-center gap-2">
                  <span aria-hidden className="h-0.5 w-3 rounded bg-[#85808f]" />
                  <span className="tabular-nums">{formatPrice(shown.previousSales)}</span> <span className="text-soft">before</span>
                </p>
              </div>
            )}
          </div>
          <div aria-hidden className="relative mt-2 h-5 text-sm text-soft">
            {points.map((point, index) => index % step === 0 && (
              <span key={point.start} className={`absolute -translate-x-1/2 whitespace-nowrap ${(index / step) % 2 === 1 ? "max-sm:hidden" : ""}`} style={{ left: `${center(index)}%` }}>
                {pointLabel(point.start, period)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer text-soft hover:text-ink">Show the numbers as a table</summary>
        <div className="mt-3 max-h-64 overflow-auto rounded-xl border border-line">
          <table className="w-full tabular-nums">
            <thead className="sticky top-0 bg-muted text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Time</th>
                <th className="px-4 py-2 text-right font-medium">{names.current}</th>
                <th className="px-4 py-2 text-right font-medium">{names.previous}</th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => (
                <tr key={point.start} className="border-t border-line">
                  <td className="px-4 py-2">{pointLabel(point.start, period, true)}</td>
                  <td className="px-4 py-2 text-right">{point.sales === null ? "–" : formatPrice(point.sales)}</td>
                  <td className="px-4 py-2 text-right">{formatPrice(point.previousSales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

const axisLabel = (value: number) => formatCompactPrice(value).replace(/\.00$/, "");

// Days and hours of the shop's city, also when the owner opens this page in another country
function pointLabel(start: string, period: Period, long = false) {
  const options: Intl.DateTimeFormatOptions =
    period === "TODAY" ? { hour: "2-digit", minute: "2-digit" }
    : period === "WEEK" && !long ? { weekday: "short" }
    : { weekday: long ? "short" : undefined, day: "numeric", month: "short" };
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: shop.timeZone }).format(new Date(start));
}

// 4,870 -> 8,000: the next number whose quarters are round, so the axis says 0, 2,000, 4,000...
function niceMax(value: number) {
  if (value <= 0) return 4000;
  const unit = 10 ** Math.floor(Math.log10(value / 4));
  return [1, 2, 2.5, 5, 10].map((factor) => factor * unit * 4).find((max) => max >= value) ?? value;
}
