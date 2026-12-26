/** Small deterministic hash, so the same id always draws the same emblem. */
function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return h >>> 0;
}

const TONES = [
  ["#08261d", "#b4f461"],
  ["#2f56e0", "#ffffff"],
  ["#ffc21c", "#08261d"],
  ["#ff6a48", "#2a0d06"],
  ["#9b7bff", "#ffffff"],
];

/** A mirrored 5x5 pixel emblem: each assistant and teammate gets their own. */
export function PixelAvatar({ seed, className = "size-11" }: { seed: string; className?: string }) {
  const h = hash(seed);
  const [bg, fg] = TONES[h % TONES.length];
  const bits = hash(`${seed}:cells`);
  const cells: [number, number][] = [];
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 3; x++) {
      if ((bits >> (y * 3 + x)) & 1) {
        cells.push([x, y]);
        if (x < 2) cells.push([4 - x, y]);
      }
    }
  }
  return (
    <svg viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden className={`shrink-0 rounded-lg ${className}`}>
      <rect width="7" height="7" fill={bg} />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x + 1} y={y + 1} width="1" height="1" fill={fg} />
      ))}
    </svg>
  );
}
