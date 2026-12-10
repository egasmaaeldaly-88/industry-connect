import { gearPath, polar, sunburstPath } from '../../lib/geometry.ts'

// Original emblem: a gear (industry) with three linked dots (connection) inside a green disc,
// surrounded by a gold ring and a circular sunburst. Colors come from tokens.css via CSS classes.
const RAYS = sunburstPath(50, 50, 38, 49.5, 45, 24, 3.4)
const GEAR = gearPath(50, 50, 24, 19.8, 8, 15, 21)
const NODES = [-90, 30, 150].map((deg) => polar(50, 50, 6.4, deg))

export function Emblem({ className }: { className?: string }) {
  return (
    <svg
      className={['emblem', className ?? ''].filter(Boolean).join(' ')}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <path className="emblem__rays" d={RAYS} />
      <circle className="emblem__ring" cx="50" cy="50" r="38" />
      <circle className="emblem__disc" cx="50" cy="50" r="34.2" />
      <path className="emblem__gear" d={GEAR} />
      <circle className="emblem__disc" cx="50" cy="50" r="11.5" />
      <path
        className="emblem__link"
        d={`M${NODES[0].x} ${NODES[0].y}L${NODES[1].x} ${NODES[1].y}L${NODES[2].x} ${NODES[2].y}Z`}
      />
      {NODES.map((node) => (
        <circle key={`${node.x}-${node.y}`} className="emblem__node" cx={node.x} cy={node.y} r="2.4" />
      ))}
    </svg>
  )
}
