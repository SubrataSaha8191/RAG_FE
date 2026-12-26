/** The mark is a page built of pixels with one line highlighted: an answer and its source. */
export function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden className="size-7 rounded-md">
        <rect width="8" height="8" fill="#0a6c51" />
        <path d="M1 1h6v1H1zM1 6h4v1H1z" fill="#fff" />
        <path d="M1 3h2v2H1zM3 3h2v2H3zM5 3h2v2H5z" fill="#ffd84d" />
      </svg>
      <span className="text-lg font-bold tracking-tight">RAGBOT</span>
    </span>
  );
}
