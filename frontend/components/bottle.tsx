import { useId } from "react";

// Drawn bottle for perfumes without a photo. The name decides colour and shape,
// so one perfume always looks the same, in every size and on every page.
const tints = [
  { light: "#f6cf86", dark: "#b96a1c", back: "#faf0dd" }, // amber
  { light: "#f3b4bf", dark: "#a83a5b", back: "#fbeaed" }, // rose
  { light: "#bfd8a8", dark: "#4f7a3a", back: "#edf4e6" }, // fig
  { light: "#b3d3e8", dark: "#2f6f9c", back: "#e8f2f9" }, // sea
  { light: "#cdb8f2", dark: "#6a3fc0", back: "#f1ebfc" }, // violet
  { light: "#cfcbd2", dark: "#5d5766", back: "#f0eff2" }, // smoke
];

const shapes = [
  { body: "M50 104h100a12 12 0 0 1 12 12v102a14 14 0 0 1-14 14H52a14 14 0 0 1-14-14V116a12 12 0 0 1 12-12z", liquid: 140 },
  { body: "M100 98c42 0 68 28 68 68s-26 68-68 68-68-28-68-68 26-68 68-68z", liquid: 148 },
  { body: "M72 92h56c14 0 22 14 22 30v96a14 14 0 0 1-14 14H64a14 14 0 0 1-14-14v-96c0-16 8-30 22-30z", liquid: 132 },
];

const hash = (text: string) => [...text].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) >>> 0, 54157); // the start number only decides who gets which colour

export function bottleLook(name: string) {
  const number = hash(name);
  return { tint: tints[number % tints.length], shape: shapes[Math.floor(number / 7) % shapes.length] };
}

export function Bottle({ name, className = "" }: { name: string; className?: string }) {
  const id = useId();
  const { tint, shape } = bottleLook(name);
  return (
    <svg viewBox="0 0 200 250" aria-hidden className={className}>
      <defs>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tint.light} />
          <stop offset="1" stopColor={tint.dark} />
        </linearGradient>
        <linearGradient id={`${id}c`} x1="0" x2="1">
          <stop offset="0" stopColor="#3a3542" />
          <stop offset=".35" stopColor="#77707f" />
          <stop offset="1" stopColor="#1b1821" />
        </linearGradient>
        <clipPath id={`${id}b`}><path d={shape.body} /></clipPath>
      </defs>
      <ellipse cx="100" cy="236" rx="66" ry="7" fill="#14121a" opacity=".16" />
      <rect x="86" y="72" width="28" height="30" rx="3" fill="#d8b25c" />
      <rect x="74" y="26" width="52" height="54" rx="7" fill={`url(#${id}c)`} />
      <path d={shape.body} fill="#fff" opacity=".75" />
      <g clipPath={`url(#${id}b)`}>
        <rect x="0" y={shape.liquid - 18} width="200" height="140" fill={`url(#${id}l)`} />
        <rect x="46" y="90" width="12" height="150" fill="#fff" opacity=".38" />
      </g>
      <path d={shape.body} fill="none" stroke={tint.dark} strokeOpacity=".35" strokeWidth="2" />
      <rect x="72" y="158" width="56" height="34" rx="2" fill="#fff" opacity=".92" />
      <rect x="81" y="169" width="38" height="3" rx="1.5" fill="#14121a" />
      <rect x="88" y="178" width="24" height="2.5" rx="1.25" fill="#14121a" opacity=".45" />
    </svg>
  );
}
