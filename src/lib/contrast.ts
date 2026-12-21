/**
 * WCAG 2.x contrast ratio for sRGB colours written as 3- or 6-digit hex.
 * https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio
 */

/** Parses `#rgb` or `#rrggbb` into 0..255 channels. Throws on anything else. */
export function parseHexColour(value: string): [number, number, number] {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  const digits = match?.[1];
  if (digits === undefined) throw new Error(`Not a hex colour: ${value}`);
  const full =
    digits.length === 3
      ? digits
          .split("")
          .map((d) => d + d)
          .join("")
      : digits;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function linearise(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexColour(hex).map(linearise) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio between two colours, 1 to 21. Order does not matter. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * The colour seen when `top` is drawn at `alpha` (0..1) over `bottom`, as
 * 6-digit hex. Same sRGB mixing as the browser uses for a translucent fill.
 */
export function mixHex(top: string, bottom: string, alpha: number): string {
  const a = Math.min(1, Math.max(0, alpha));
  const t = parseHexColour(top);
  const b = parseHexColour(bottom);
  return `#${t
    .map((channel, i) => Math.round(channel * a + (b[i] ?? 0) * (1 - a)))
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}
