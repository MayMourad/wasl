/**
 * Wayfinding plate: the majlis in plan with its five rooms. The room the visitor is in is
 * woven in; the others stay drawn in outline. Decorative (the page title names the room).
 */
const ROOMS: Record<string, { x: number; y: number; w: number; h: number; door: string }> = {
  '01': { x: 4, y: 4, w: 34, h: 22, door: 'M28 26h6' }, // Discover — north-west
  '02': { x: 82, y: 4, w: 34, h: 22, door: 'M86 26h6' }, // Connect — north-east
  '03': { x: 94, y: 30, w: 22, h: 24, door: 'M94 38v6' }, // Labs — east
  '04': { x: 43, y: 60, w: 34, h: 16, door: 'M56 60h8' }, // Hubs — south
  '05': { x: 4, y: 30, w: 22, h: 24, door: 'M26 38v6' }, // Insights — west
  '06': { x: 82, y: 60, w: 34, h: 16, door: 'M86 60h6' }, // Admin — south-east
};

export function RoomPlate({ index }: { index?: string }) {
  return (
    <svg className="room-plate" viewBox="0 0 120 80" aria-hidden="true">
      <defs>
        <pattern id="rp-twill" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="1.4" height="3" fill="var(--c-terracotta)" />
        </pattern>
      </defs>
      {/* the majlis */}
      <rect className="rp-majlis" x="30" y="12" width="60" height="44" />
      <path className="rp-door" d="M52 56h16" />
      {Object.entries(ROOMS).map(([k, r]) => (
        <g key={k} className={k === index ? 'rp-room is-here' : 'rp-room'}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={k === index ? 'url(#rp-twill)' : 'none'} />
          <path className="rp-door" d={r.door} />
        </g>
      ))}
      {index && ROOMS[index] && <rect className="rp-knot" x={60 - 3} y={34 - 3} width={6} height={6} transform="rotate(45 60 34)" />}
    </svg>
  );
}
