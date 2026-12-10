// Small SVG path builders for the original logo, icons and illustrations.
const toRad = (deg: number) => (deg * Math.PI) / 180
const round2 = (n: number) => Math.round(n * 100) / 100

function point(cx: number, cy: number, radius: number, deg: number): string {
  return `${round2(cx + radius * Math.cos(toRad(deg)))} ${round2(cy + radius * Math.sin(toRad(deg)))}`
}

/**
 * Outline of a gear: `teeth` teeth, the first one pointing up.
 * `tipDeg` / `rootDeg` are the angular widths of a tooth at its tip and at its base.
 */
export function gearPath(
  cx: number,
  cy: number,
  outer: number,
  root: number,
  teeth: number,
  tipDeg: number,
  rootDeg: number,
): string {
  const step = 360 / teeth
  const parts: string[] = []
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step - 90
    const nextStart = point(cx, cy, root, a + step - rootDeg / 2)
    if (i === 0) parts.push(`M${point(cx, cy, root, a - rootDeg / 2)}`)
    parts.push(
      `L${point(cx, cy, outer, a - tipDeg / 2)}`,
      `L${point(cx, cy, outer, a + tipDeg / 2)}`,
      `L${point(cx, cy, root, a + rootDeg / 2)}`,
      `A${root} ${root} 0 0 1 ${nextStart}`,
    )
  }
  parts.push('Z')
  return parts.join('')
}

/** Triangular rays around a circle, alternating long and short (a sunburst). */
export function sunburstPath(
  cx: number,
  cy: number,
  base: number,
  tipLong: number,
  tipShort: number,
  count: number,
  halfDeg: number,
): string {
  const step = 360 / count
  const parts: string[] = []
  for (let i = 0; i < count; i += 1) {
    const a = i * step - 90
    const tip = i % 2 === 0 ? tipLong : tipShort
    parts.push(
      `M${point(cx, cy, base, a - halfDeg)}`,
      `L${point(cx, cy, tip, a)}`,
      `L${point(cx, cy, base, a + halfDeg)}`,
      'Z',
    )
  }
  return parts.join('')
}

/** Position of a point on a circle (angle in degrees, 0 = right, -90 = up). */
export function polar(cx: number, cy: number, radius: number, deg: number): { x: number; y: number } {
  return {
    x: round2(cx + radius * Math.cos(toRad(deg))),
    y: round2(cy + radius * Math.sin(toRad(deg))),
  }
}
