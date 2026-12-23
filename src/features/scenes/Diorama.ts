import {
  AdditiveBlending, BoxGeometry, Color, DirectionalLight, DynamicDrawUsage, HalfFloatType, HemisphereLight, InstancedMesh, LinearSRGBColorSpace, Mesh, MeshStandardMaterial, Object3D, OrthographicCamera, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import type { Knot, View } from './kit'

export const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }
/** Cât de „țesut” este un nod într-un an dat: crește 2,5 ani după apariție, dispare în 1,5 ani. */
export const presence = (k: Pick<Knot, 't0' | 't1'>, y: number) => (k.t0 ? smooth((y - k.t0) / 2.5) : 1) * (k.t1 > 9000 ? 1 : 1 - smooth((y - k.t1) / 1.5))

interface Light { sky: string; sun: string; power: number; amb: number; elev: number; az: number; night: number }
const HOURS: [number, Light][] = [
  [0, { sky: '#142320', sun: '#9fc0d8', power: 0.5, amb: 0.5, elev: 0.9, az: 0.6, night: 1 }],
  [6, { sky: '#6f93a3', sun: '#e8cfae', power: 0.9, amb: 0.8, elev: 0.14, az: -1.5, night: 0.6 }],
  [7.5, { sky: '#dfe3cf', sun: '#ffdcae', power: 2.5, amb: 1.15, elev: 0.34, az: -1.25, night: 0.1 }],
  [10, { sky: '#A8C9DC', sun: '#fff1d8', power: 2.7, amb: 1.4, elev: 0.82, az: -0.75, night: 0 }],
  [13, { sky: '#A8C9DC', sun: '#fff8ea', power: 2.7, amb: 1.5, elev: 1.05, az: -0.35, night: 0 }],
  [17, { sky: '#d3d6b8', sun: '#ffd79a', power: 2.7, amb: 1.2, elev: 0.42, az: 1, night: 0.05 }],
  [19.5, { sky: '#c98f63', sun: '#ff9d5c', power: 2.2, amb: 0.85, elev: 0.17, az: 1.35, night: 0.55 }],
  [22, { sky: '#142320', sun: '#9fc0d8', power: 0.8, amb: 0.85, elev: 0.9, az: 0.6, night: 1 }],
  [24, { sky: '#142320', sun: '#9fc0d8', power: 0.5, amb: 0.5, elev: 0.9, az: 0.6, night: 1 }],
]
export function lightAt(h: number): Light {
  const i = Math.max(1, HOURS.findIndex(([t]) => t >= h)), [t0, a] = HOURS[i - 1], [t1, b] = HOURS[i], t = smooth((h - t0) / (t1 - t0)), m = (x: number, y: number) => x + (y - x) * t
  const c = (x: string, y: string) => '#' + new Color(x).lerp(new Color(y), t).getHexString()
  return { sky: c(a.sky, b.sky), sun: c(a.sun, b.sun), power: m(a.power, b.power), amb: m(a.amb, b.amb), elev: m(a.elev, b.elev), az: m(a.az, b.az), night: m(a.night, b.night) }
}

/** Câmp de noduri cu umbre: aceeași clasă pentru diorame și pentru orașele de pe hartă. */
export class BoxField {
  readonly mesh: InstancedMesh
  readonly glow: InstancedMesh
  private solid: Knot[]
  private lit: Knot[]
  private movers: number[] = []
  private o = new Object3D()
  constructor(knots: Knot[]) {
    this.lit = knots.filter((k) => k.lit); this.solid = knots.filter((k) => !k.lit)
    const g = new BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0)
    this.mesh = new InstancedMesh(g, new MeshStandardMaterial({ roughness: 0.92, metalness: 0 }), Math.max(1, this.solid.length))
    this.glow = new InstancedMesh(g, new MeshStandardMaterial({ roughness: 0.6, emissive: '#ffd98a', emissiveIntensity: 0 }), Math.max(1, this.lit.length))
    const c = new Color()
    this.solid.forEach((k, i) => { this.mesh.setColorAt(i, c.set(k.c)); if (k.mv) this.movers.push(i) }); this.lit.forEach((k, i) => this.glow.setColorAt(i, c.set(k.c)))
    for (const m of [this.mesh, this.glow]) { m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(DynamicDrawUsage); m.frustumCulled = false }
  }
  get moving() { return this.movers.length > 0 }
  private put(m: InstancedMesh, i: number, k: Knot, y: number, time: number, grow = 1) {
    const p = Math.max(1e-4, presence(k, y) * grow), o = this.o
    o.position.set(k.x, k.y * (grow < 1 ? grow : 1), k.z)
    if (k.mv && time >= 0) { const d = Math.sin(time * k.mv[2] + k.mv[1]) * k.mv[1]; if (k.mv[0] === 0) o.position.x += d; else o.position.z += d }
    o.rotation.y = k.r; o.scale.set(k.w * (0.4 + 0.6 * p), k.h * p, k.d * (0.4 + 0.6 * p)); if (p < 1e-3) o.scale.setScalar(1e-5)
    o.updateMatrix(); m.setMatrixAt(i, o.matrix)
  }
  update(y: number, time = -1, grow = 1) {
    this.solid.forEach((k, i) => this.put(this.mesh, i, k, y, time, grow)); this.lit.forEach((k, i) => this.put(this.glow, i, k, y, time, grow))
    this.mesh.instanceMatrix.needsUpdate = this.glow.instanceMatrix.needsUpdate = true
  }
  move(y: number, time: number) { for (const i of this.movers) this.put(this.mesh, i, this.solid[i], y, time); this.mesh.instanceMatrix.needsUpdate = true }
  night(n: number) { (this.glow.material as MeshStandardMaterial).emissiveIntensity = n * 1.7 }
  dispose() { for (const m of [this.mesh, this.glow]) { m.geometry.dispose(); (m.material as MeshStandardMaterial).dispose(); m.dispose() } }
}

export class Diorama {
  readonly scene = new Scene()
  readonly camera = new PerspectiveCamera(30, 1, 0.5, 120)
  readonly renderer: WebGLRenderer
  private field?: BoxField
  private sun = new DirectionalLight('#fff', 2.5)
  private hemi = new HemisphereLight('#dfeef5', '#8d8468', 1.4)
  private year = 2026
  private raf = 0; private on = false; private dirty = true; private last = 0; private slow = 0; private dpr: number
  /** Ridică scena în cadru, ca panoul de jos să nu o acopere (fracție din înălțime). */
  lift = 0
  private view?: View; private azShift = 0; private polarShift = 0
  private ro?: ResizeObserver; private io?: IntersectionObserver
  constructor(private canvas: HTMLCanvasElement, private opt: { reduced: boolean; still?: boolean; onLost?: () => void }) {
    this.renderer = new WebGLRenderer({ canvas, antialias: !opt.still, preserveDrawingBuffer: !!opt.still, powerPreference: 'high-performance' })
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = PCFSoftShadowMap
    this.dpr = Math.min(devicePixelRatio || 1, 1.75)
    const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 70 }); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03
    this.scene.add(s, s.target, this.hemi)
    if (opt.still) return
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement!)
    this.io = new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (this.on) this.kick() }); this.io.observe(canvas)
    canvas.addEventListener('webglcontextlost', this.lost); canvas.addEventListener('webglcontextrestored', this.back)
    this.resize()
  }
  private lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(this.raf); this.raf = 0; this.opt.onLost?.() }
  private back = () => this.invalidate()
  load(knots: Knot[], view: View) {
    if (this.field) { this.scene.remove(this.field.mesh, this.field.glow); this.field.dispose() }
    this.field = new BoxField(knots); this.scene.add(this.field.mesh, this.field.glow); this.view = view; this.field.update(this.year, this.opt.reduced ? -1 : 0); this.look(); this.setHour(10)
  }
  setYear(y: number) { this.year = y; this.field?.update(y, this.opt.reduced ? -1 : performance.now() / 1000); this.invalidate() }
  setHour(h: number) {
    const l = lightAt(h); this.scene.background = new Color(l.sky)
    this.sun.color.set(l.sun); this.sun.intensity = l.power; this.hemi.intensity = l.amb; this.hemi.color.set(l.night > 0.5 ? '#6f97a8' : '#e6f1f6'); this.aim(l.elev, l.az); this.field?.night(l.night); this.invalidate(); return l
  }
  private aim(elev: number, az: number) { this.sun.position.set(Math.sin(az) * Math.cos(elev), Math.sin(elev), Math.cos(az) * Math.cos(elev)).multiplyScalar(34) }
  /** Orbitare ușoară în jurul poziției din scenariu, în radiani. */
  orbit(az: number, polar = 0) { this.azShift = az; this.polarShift = polar; this.look() }
  look() {
    const v = this.view; if (!v) return
    const a = this.camera.aspect, d = v.dist * Math.max(1, 1.5 / a) * (a < 1 ? 0.8 : 1), p = Math.max(0.35, Math.min(1.42, v.polar + this.polarShift)), z = v.az + this.azShift, at = new Vector3(...v.at)
    this.camera.fov = v.fov ?? 30; this.camera.position.set(at.x + d * Math.sin(p) * Math.sin(z), at.y + d * Math.cos(p), at.z + d * Math.sin(p) * Math.cos(z)); this.camera.lookAt(at); if (this.lift) { const s = this.renderer.getSize(new Vector2()); this.camera.setViewOffset(s.x, s.y, 0, s.y * this.lift * (a > 1 ? 1 : 0), s.x, s.y) } this.camera.updateProjectionMatrix(); this.invalidate()
  }
  resize() { const e = this.canvas.parentElement!; if (!e.clientWidth) return; this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(e.clientWidth, e.clientHeight, false); this.camera.aspect = e.clientWidth / e.clientHeight; this.look() }
  invalidate() { this.dirty = true; this.kick() }
  private kick() { if (!this.raf && this.on && !this.opt.still) { this.last = 0; this.raf = requestAnimationFrame(this.loop) } }
  private loop = (t: number) => {
    this.raf = 0; if (!this.on || document.hidden) { document.addEventListener('visibilitychange', () => this.kick(), { once: true }); return }
    const live = !this.opt.reduced && this.field?.moving
    if (live) this.field!.move(this.year, t / 1000)
    if (live || this.dirty) {
      this.renderer.render(this.scene, this.camera); this.dirty = false
      if (this.last && t - this.last > 40) { if (++this.slow > 20 && this.dpr > 0.8) { this.dpr = Math.max(0.75, this.dpr * 0.75); this.slow = 0; this.resize() } }
      this.last = t; this.raf = requestAnimationFrame(this.loop)
    }
  }
  /** Imagine statică: media a `n` lumini cu umbre (soare cu disc real + boltă), adică ocluzie ambientală autentică. */
  still(w: number, h: number, hour: number, n = 40) {
    const r = this.renderer, l = lightAt(hour); r.setPixelRatio(1); r.setSize(w, h, false); this.camera.aspect = w / h; this.look(); this.setHour(hour); this.hemi.intensity = l.amb * 0.42
    const rt = new WebGLRenderTarget(w, h, { type: HalfFloatType, samples: 4, colorSpace: LinearSRGBColorSpace }), acc = new WebGLRenderTarget(w, h, { type: HalfFloatType })
    const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = (m: ShaderMaterial) => { const s = new Scene(); s.add(new Mesh(new PlaneGeometry(2, 2), m)); return s }
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
    const add = quad(new ShaderMaterial({ uniforms: { t: { value: rt.texture }, k: { value: 1 / n } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*k,1.);}', blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true }))
    const out = quad(new ShaderMaterial({ uniforms: { t: { value: acc.texture } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;float v=distance(u,vec2(.5));c*=1.-.16*smoothstep(.45,.85,v);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}', depthTest: false }))
    r.autoClear = false; r.setRenderTarget(acc); r.setClearColor(0, 1); r.clear()
    const sunN = Math.round(n * 0.45), sunCol = new Color(l.sun), skyCol = new Color(l.sky).lerp(new Color('#ffffff'), 0.45)
    for (let i = 0; i < n; i++) {
      if (i < sunN) { const a = i * 2.399, q = Math.sqrt(i / sunN) * 0.05; this.aim(l.elev + Math.cos(a) * q, l.az + Math.sin(a) * q * 1.5); this.sun.color.copy(sunCol); this.sun.intensity = (l.power * 1.02 * n) / sunN }
      else { const j = i - sunN, m = n - sunN, e = Math.asin(1 - ((j + 0.5) / m) * 0.86); this.aim(e, j * 2.399); this.sun.color.copy(skyCol); this.sun.intensity = (l.amb * 1.6 * n) / m }
      this.sun.shadow.needsUpdate = true; r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(); r.render(this.scene, this.camera); r.setRenderTarget(acc); r.render(add, cam)
    }
    r.setRenderTarget(null); r.outputColorSpace = SRGBColorSpace; r.clear(); r.render(out, cam); rt.dispose(); acc.dispose(); r.autoClear = true
  }
  size() { return this.renderer.getSize(new Vector2()) }
  dispose() {
    cancelAnimationFrame(this.raf); this.on = false; this.ro?.disconnect(); this.io?.disconnect(); this.field?.dispose(); this.sun.dispose()
    this.canvas.removeEventListener('webglcontextlost', this.lost); this.canvas.removeEventListener('webglcontextrestored', this.back); this.renderer.dispose()
  }
}

