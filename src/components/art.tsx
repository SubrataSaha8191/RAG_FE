/**
 * Original flat abstract art, composed on a tile grid from a seed: the same seed
 * always draws the same picture, on the server and in the browser.
 */
const INK = "#08261d";
const COLORS = ["#0a6c51", "#b4f461", "#ffc21c", "#ff6a48", "#2f56e0", "#9b7bff", "#7fdcc0", "#f4efe2"];

function random(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const T = 100;

function shape(kind: number, turn: number, a: string, b: string) {
  const spin = `rotate(${turn * 90} 50 50)`;
  switch (kind) {
    case 0: // quarter disc
      return <path d="M0 0H100A100 100 0 0 1 0 100Z" fill={a} transform={spin} />;
    case 1: // half disc
      return <path d="M0 0H100A50 50 0 0 1 0 0Z" fill={a} transform={spin} />;
    case 2: // disc with core
      return (
        <>
          <circle cx="50" cy="50" r="42" fill={a} />
          <circle cx="50" cy="50" r="16" fill={b} />
        </>
      );
    case 3: // diagonal half
      return <path d="M0 0H100L0 100Z" fill={a} transform={spin} />;
    case 4: // concentric arcs
      return (
        <g transform={spin}>
          <path d="M0 0H100A100 100 0 0 1 0 100Z" fill={a} />
          <path d="M0 0H66A66 66 0 0 1 0 66Z" fill={b} />
          <path d="M0 0H33A33 33 0 0 1 0 33Z" fill={a} />
        </g>
      );
    case 5: // bars
      return (
        <g transform={spin} fill={a}>
          <path d="M0 8H100V24H0zM0 42H100V58H0zM0 76H100V92H0z" />
        </g>
      );
    case 6: // pixel checker
      return (
        <g transform={spin} fill={a}>
          <path d="M0 0H25V25H0zM50 0H75V25H50zM25 25H50V50H25zM75 25H100V50H75zM0 50H25V75H0zM50 50H75V75H50zM25 75H50V100H25z" />
        </g>
      );
    default:
      return null;
  }
}

export function Art({
  seed,
  cols,
  rows,
  className = "",
  animated = false,
}: {
  seed: string;
  cols: number;
  rows: number;
  className?: string;
  /** tiles assemble on load and a few keep turning */
  animated?: boolean;
}) {
  const next = random(seed);
  const pick = <V,>(list: V[]) => list[Math.floor(next() * list.length)];
  const tiles = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ground = next() < 0.34 ? INK : pick(COLORS);
      const a = pick(COLORS.filter((c) => c !== ground));
      const b = pick([INK, ...COLORS].filter((c) => c !== a));
      tiles.push(
        <g key={`${x}-${y}`} transform={`translate(${x * T} ${y * T})`}>
          <rect width={T + 0.5} height={T + 0.5} fill={ground} />
          {/* scroll effects move this group; the CSS entrance stays on the one inside */}
          <g className="art-scatter">
          <g
            className={animated ? "art-tile" : undefined}
            style={animated ? { animationDelay: `${(x + y) * 45}ms` } : undefined}
          >
            <g
              className={animated && (x * 7 + y * 3) % 5 === 0 ? "art-turn" : undefined}
              style={animated ? { animationDelay: `${((x * 3 + y) % 6) * 900}ms` } : undefined}
            >
              {/* keeps the turning centre on the tile, whatever the shape covers */}
              <rect width={T} height={T} fill="none" />
              {shape(Math.floor(next() * 8), Math.floor(next() * 4), a, b)}
            </g>
          </g>
          </g>
        </g>,
      );
    }
  }
  // two oversized forms tie the tiles into one composition
  const big =
    cols >= 5 && rows >= 4 ? (
      <g className={animated ? "art-drift" : undefined}>
        <circle cx={cols * T * 0.22} cy={rows * T * 0.74} r={T * 1.35} fill="#ff6a48" />
        <circle cx={cols * T * 0.22} cy={rows * T * 0.74} r={T * 0.6} fill={INK} />
        <path
          d={`M${cols * T * 0.62} ${T * 0.5}a${T * 1.5} ${T * 1.5} 0 0 1 ${T * 3} 0z`}
          fill="#ffc21c"
          transform={`translate(0 ${T * 1.5})`}
        />
      </g>
    ) : null;
  return (
    <svg
      viewBox={`0 0 ${cols * T} ${rows * T}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={className}
    >
      {tiles}
      {big}
    </svg>
  );
}
