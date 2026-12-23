/** Trecerea între capitole: marginea în trepte a unui covor, în culoarea capitolului următor. */
export function StepEdge({ color, id }: { color: string; id: string }) {
  return (
    <svg className="edge" aria-hidden="true" height="40" width="100%" shapeRendering="crispEdges">
      <defs><pattern id={`edge-${id}`} width="80" height="40" patternUnits="userSpaceOnUse"><path fill={color} d="M0 40V32h8V24h8V16h8V8h8V0h16v8h8v8h8v8h8v8h8v8z" /></pattern></defs>
      <rect width="100%" height="40" fill={`url(#edge-${id})`} />
    </svg>
  )
}
