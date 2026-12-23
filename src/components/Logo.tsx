import { mark, wordmark } from '../brand/logo'

export const Wordmark = ({ className, dot = 'currentColor' }: { className?: string; dot?: string }) => (
  <svg className={className} viewBox={`0 0 ${wordmark.w} 9`} role="img" aria-label="MD.2050" shapeRendering="crispEdges" fill="currentColor">
    <path d={wordmark.d} />
    <path d={wordmark.dot} transform={`translate(${wordmark.dotX} ${wordmark.dotY})`} fill={dot} />
  </svg>
)
export const Mark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 13 13" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor"><path d={mark} /></svg>
)
