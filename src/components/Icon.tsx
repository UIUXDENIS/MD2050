import { useMemo } from 'react'
import { iconRows, rowsToPath } from '../brand/icons'
import type { DomainId } from '../features/simulator/model'
export function Icon({ id }: { id: DomainId }) {
  const d = useMemo(() => rowsToPath(iconRows(id)), [id])
  return <svg className="icon" viewBox="0 0 11 11" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor"><path d={d} /></svg>
}
