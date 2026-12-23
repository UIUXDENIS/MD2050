import type { View } from './kit'
import type { SceneId } from './scenes'
/** Imaginile conceptuale pre-randate. `then`/`now` au aceeași cameră, ca să poată fi comparate. */
export interface Shot { scene: SceneId; year: number; hour: number; view?: Partial<View>; w?: number; h?: number }
export const SHOTS: Record<string, Shot> = {}
for (const s of ['gates', 'boulevard', 'orhei', 'soroca', 'village', 'station', 'school', 'farm'] as const) { SHOTS[`${s}-2026`] = { scene: s, year: 2026, hour: 10 }; SHOTS[`${s}-2050`] = { scene: s, year: 2050, hour: 10 } }
for (const s of ['balti', 'cahul', 'comrat'] as const) SHOTS[`${s}-2050`] = { scene: s, year: 2050, hour: 10 }
const wide = { w: 1920, h: 900 }
Object.assign(SHOTS, {
  'open-mobility': { scene: 'gates', year: 2050, hour: 17, view: { at: [0, 1.5, 0.6], dist: 15, polar: 1.36, az: 0.1, fov: 38 }, ...wide },
  'open-energy': { scene: 'comrat', year: 2050, hour: 19.2, view: { at: [0.6, 1.7, -1.6], dist: 20, polar: 1.36, az: -0.34, fov: 34 }, ...wide },
  'open-edu': { scene: 'school', year: 2050, hour: 8.6, view: { at: [-1, 0.9, 0], dist: 15, polar: 1.22, az: -0.42, fov: 34 }, ...wide },
  'open-agri': { scene: 'farm', year: 2050, hour: 17, view: { at: [-1.6, 0.2, -1], dist: 18, polar: 1.18, az: -0.8, fov: 34 }, ...wide },
  'open-economy': { scene: 'balti', year: 2050, hour: 13, view: { at: [-0.4, 1.2, -0.6], dist: 18, polar: 1.2, az: 0.42, fov: 34 }, ...wide },
  'open-health': { scene: 'cahul', year: 2050, hour: 7.6, view: { at: [-0.4, 0.8, 0.4], dist: 15, polar: 1.18, az: 0.62, fov: 36 }, ...wide },
  'day-07': { scene: 'village', year: 2050, hour: 7, view: { at: [0, 0.7, -0.4], dist: 11, polar: 1.26, az: -0.36, fov: 38 }, ...wide },
  'day-08': { scene: 'soroca', year: 2050, hour: 8, view: { at: [-1.4, 0.8, -2.2], dist: 15, polar: 1.2, az: 2.7, fov: 38 }, ...wide },
  'day-09': { scene: 'school', year: 2050, hour: 9.4, view: { at: [-2, 0.7, 1.4], dist: 9.5, polar: 1.2, az: 0.35, fov: 40 }, ...wide },
  'day-12': { scene: 'farm', year: 2050, hour: 12.6, view: { at: [0.6, 0.4, 1.4], dist: 14, polar: 1.16, az: 0.5, fov: 38 }, ...wide },
  'day-15': { scene: 'cahul', year: 2050, hour: 15, view: { at: [-3.4, 1.2, 0.6], dist: 14, polar: 1.24, az: 0.95, fov: 38 }, ...wide },
  'day-18': { scene: 'soroca', year: 2050, hour: 19, view: { at: [1.8, 1, 0], dist: 15, polar: 1.24, az: 0.9, fov: 38 }, ...wide },
  'day-22': { scene: 'village', year: 2050, hour: 22, view: { at: [0, 0.8, 0], dist: 16, polar: 1.16, az: -0.2, fov: 36 }, ...wide },
} satisfies Record<string, Shot>)
