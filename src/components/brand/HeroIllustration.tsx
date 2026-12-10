import { gearPath, sunburstPath } from '../../lib/geometry.ts'

// Original welcome illustration: a small factory skyline, a turning gear, a sunburst and
// a few connected dots. Colors come from tokens.css via CSS classes (art-*).
const SUN_RAYS = sunburstPath(246, 66, 40, 56, 48, 18, 3.4)
const GEAR = gearPath(72, 92, 27, 22, 8, 16, 23)

export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      className={['art', className ?? ''].filter(Boolean).join(' ')}
      viewBox="0 0 320 200"
      aria-hidden="true"
      focusable="false"
    >
      <path className="art-gold" d={SUN_RAYS} />
      <circle className="art-gold" cx="246" cy="66" r="34" />

      <path className="art-line" d="M30 44L82 28L142 46L196 24" />
      {[
        [30, 44],
        [82, 28],
        [142, 46],
        [196, 24],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} className="art-node" cx={x} cy={y} r="5" />
      ))}

      <g className="art-gear">
        <path className="art-white" d={GEAR} />
        <circle className="art-bg" cx="72" cy="92" r="11" />
        <circle className="art-gold" cx="72" cy="92" r="4" />
      </g>

      <rect className="art-soft" x="0" y="168" width="320" height="32" />

      <path className="art-white" d="M104 170V124l20 14v-14l20 14v-14l20 14v-14l20 14V170z" />
      <rect className="art-white" x="112" y="92" width="11" height="34" />
      <rect className="art-gold" x="112" y="100" width="11" height="5" />
      <circle className="art-soft" cx="118" cy="82" r="6" />
      <circle className="art-soft" cx="126" cy="70" r="8" />

      <rect className="art-white" x="196" y="126" width="62" height="44" rx="2" />
      {[206, 224, 242].map((x) => (
        <g key={x}>
          <rect className="art-bg" x={x} y="134" width="8" height="8" rx="1.5" />
          <rect className="art-bg" x={x} y="150" width="8" height="8" rx="1.5" />
        </g>
      ))}

      <rect className="art-white" x="268" y="146" width="40" height="24" rx="2" />
      <rect className="art-gold" x="276" y="154" width="24" height="8" rx="1.5" />
    </svg>
  )
}
