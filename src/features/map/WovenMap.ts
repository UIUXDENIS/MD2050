import {
  BoxGeometry, Color, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight, PCFSoftShadowMap, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PerspectiveCamera, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import gsap from 'gsap'
import { CITIES, type CityId } from '../../data/cities'
import { LAYERS, type LayerId } from '../../data/layers'
import { CELL, CELLS, CENTER, groundAt, heightOf, project, weaveTone, geo } from './geo'
import { BoxField } from '../scenes/Diorama'
import type { Knot } from '../scenes/kit'
import { skyline } from '../scenes/scenes'
import { LANDMARKS, LANDMARK_SCALE } from './landmarks'

const VERT = /* glsl */ `
attribute vec3 iPos; attribute vec3 iSize; attribute vec3 iColor; attribute vec4 iMeta; attribute float iShade;
uniform float uAssemble, uRise, uGrow, uTime, uTerrain, uPulse;
varying vec3 vColor; varying vec3 vN; varying vec2 vUv; varying float vY; varying vec2 vXZ; varying float vShade; varying float vDist;
float hash(float n){ return fract(sin(n)*43758.5453); }
void main(){
  vec3 size = iSize; vec3 base = iPos;
  float rot = iMeta.z;
  if (uTerrain > .5) {
    float o = iMeta.y * .72;
    float t = smoothstep(o, o + .28, uAssemble);
    t = 1. - pow(1. - t, 3.);
    float s = iMeta.x;
    vec3 far = vec3((hash(s)-.5)*46., 3. + hash(s+1.)*15., (hash(s+2.)-.5)*40.);
    float flatH = .12;
    float local = smoothstep(0., 1., uRise * 1.6 - iMeta.w * .6);
    size.y = mix(flatH, iSize.y, local);
    size *= mix(.16, 1., t);
    base = mix(far, base, t);
    rot = (1. - t) * (hash(s+3.) * 5.);
  } else {
    float g = clamp(uGrow * 1.5 - iMeta.y * .5, 0., 1.);
    g = 1. - pow(1. - g, 3.);
    base.y = mix(iMeta.w, base.y, g);
    size *= vec3(mix(.6, 1., g), g, mix(.6, 1., g));
    if (uPulse > .5 && iMeta.x > 0.) { float p = sin(uTime * 2.2 - iMeta.x * .55); size *= 1. + .35 * smoothstep(.55, 1., p); }
  }
  vec3 p = position; p.y += .5; p *= size;
  float c = cos(rot), s2 = sin(rot);
  p.xz = mat2(c, s2, -s2, c) * p.xz;
  vec3 n = normal; n.xz = mat2(c, s2, -s2, c) * n.xz;
  vec3 w = base + p;
  vColor = iColor; vN = n; vUv = uv; vY = position.y + .5; vXZ = base.xz; vShade = mix(1., iShade, uTerrain * smoothstep(.2, 1., uRise));
  vec4 mv = modelViewMatrix * vec4(w, 1.); vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`
const FRAG = /* glsl */ `
precision highp float;
uniform float uTerrain; uniform vec3 uFocus; uniform vec3 uFocusColor; uniform vec3 uFog; uniform vec2 uFogR;
varying vec3 vColor; varying vec3 vN; varying vec2 vUv; varying float vY; varying vec2 vXZ; varying float vShade; varying float vDist;
void main(){
  float top = step(.5, vN.y);
  float light = mix(.62 + .2 * abs(vN.z) + .1 * max(vN.x, 0.), 1., top);
  vec3 col = vColor;
  if (uTerrain > .5) {
    float d = distance(vXZ, uFocus.xy);
    col = mix(col, uFocusColor, (1. - smoothstep(.13, .15, abs(d - uFocus.z))) * step(.05, uFocus.z));
    float w = fwidth(vUv.y);
    float knot = abs(fract((vUv.y + abs(vUv.x - .5)) * 2.) - .5) * 2.;
    col *= mix(1., .9 + .1 * smoothstep(.12, .3, knot), top * (1. - smoothstep(.06, .2, w)));
    light *= mix(.7 + .3 * vY, 1., top);
  }
  // soare cald pe fețele luminate, umbră rece pe rest
  vec3 tint = mix(vec3(.60, .70, .82), vec3(1.05, 1.02, .95), vShade);
  col = col * light * tint;
  col = mix(col, uFog, smoothstep(uFogR.x, uFogR.y, vDist));
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`

export type Theme = 'daylight' | 'carbon'
const TONES: Record<Theme, { low: string; high: string; motif: string; heart: string; edge: string; water: string }> = {
  daylight: { low: '#D9DCC6', high: '#F6F6EE', motif: '#94B58F', heart: '#D4FA52', edge: '#5E9A6F', water: '#7FB0CB' },
  carbon: { low: '#26493A', high: '#5C9672', motif: '#A3C99A', heart: '#7DB08A', edge: '#F3F3E9', water: '#A8C9DC' },
}

interface Inst { pos: [number, number, number]; size: [number, number, number]; color: string | Color; meta: [number, number, number, number]; shade?: number }
export interface ScreenPoint { id: CityId; x: number; y: number; visible: boolean }
export interface Options { theme: Theme; interactive: boolean; reduced: boolean; background: string; transparent?: boolean; hero?: boolean; onLost?: (lost: boolean) => void; onFrame?: (p: ScreenPoint[]) => void }

export class WovenMap {
  readonly scene = new Scene()
  readonly camera = new PerspectiveCamera(32, 1, 0.5, 220)
  readonly renderer: WebGLRenderer
  readonly controls?: OrbitControls
  readonly target = new Vector3(CENTER[0], 0, CENTER[1])
  /** Deplasarea subiectului în cadru, ca fracție din lățime/înălțime (compoziții asimetrice). */
  readonly shift = { x: 0, y: 0 }
  private terrain: Mesh
  private cities = new Map<CityId, { f: BoxField; g: Group; k: { v: number } }>()
  
  private layers = new Map<LayerId, Mesh>()
  private raf = 0
  private visible = false
  private dirty = 2
  private dpr: number
  private slow = 0
  private last = 0
  private ro: ResizeObserver
  private io: IntersectionObserver
  private disposed = false
  private anchors: { id: CityId; v: Vector3 }[] = []

  constructor(private canvas: HTMLCanvasElement, private opt: Options) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: !!opt.transparent, powerPreference: 'high-performance' })
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    this.renderer.setClearColor(new Color(opt.background), opt.transparent ? 0 : 1)
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = PCFSoftShadowMap
    const sun = new DirectionalLight('#fff0d6', 2.6); this.scene.add(sun, sun.target, new HemisphereLight('#dcecf4', '#7d8a68', 1.5)); sun.position.set(-0.62, 0.62, 0.5).multiplyScalar(60)
    if (opt.hero) { const c = project(CITIES[0].at); sun.position.x += c[0]; sun.position.z += c[1]; sun.target.position.set(c[0], 1, c[1]); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 20, far: 100 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.01 }
    canvas.addEventListener('webglcontextlost', this.lost); canvas.addEventListener('webglcontextrestored', this.back)
    this.terrain = this.buildTerrain()
    this.scene.add(this.terrain)
    for (const c of CITIES) if (!opt.hero || c.id === 'chisinau') this.buildCity(c.id); else this.anchorOf(c.id, 0.62)
    if (opt.interactive) for (const id of Object.keys(LAYERS) as LayerId[]) { const m = this.buildLayer(id); this.layers.set(id, m); this.scene.add(m) }
    if (opt.interactive) {
      const k = (this.controls = new OrbitControls(this.camera, canvas))
      k.enableZoom = false // rotița rămâne a paginii; zoom din butoane, taste sau ciupire
      k.enableDamping = !opt.reduced
      k.dampingFactor = 0.08
      k.minPolarAngle = 0.12; k.maxPolarAngle = 1.32; k.minDistance = 7; k.maxDistance = 95
      k.screenSpacePanning = false
      k.target.copy(this.target)
      k.addEventListener('change', () => this.invalidate())
      canvas.style.touchAction = 'pan-y'
      canvas.addEventListener('wheel', this.onWheel, { passive: false })
    }
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement!)
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.start() }, { rootMargin: '80px' }); this.io.observe(canvas)
    document.addEventListener('visibilitychange', this.onVis)
    this.resize()
  }

  private lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(this.raf); this.raf = 0; this.opt.onLost?.(true) }
  private back = () => { this.opt.onLost?.(false); this.invalidate() }
  private onVis = () => { if (!document.hidden && this.visible) this.start() }
  private onWheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.08 : 0.92, 0) }

  private material(terrain: boolean, pulse = false) {
    return new ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG,
      uniforms: { uAssemble: { value: 1 }, uRise: { value: 1 }, uGrow: { value: 0 }, uTime: { value: 0 }, uTerrain: { value: terrain ? 1 : 0 }, uPulse: { value: pulse ? 1 : 0 }, uFocus: { value: new Vector3() }, uFocusColor: { value: new Color('#F3F3E9') }, uFog: { value: new Color(this.opt.background) }, uFogR: { value: this.opt.hero ? new Vector2(14, 46) : new Vector2(110, 200) } },
    })
  }
  private mesh(list: Inst[], mat: ShaderMaterial) {
    const box = new BoxGeometry(1, 1, 1), g = new InstancedBufferGeometry()
    g.index = box.index; g.setAttribute('position', box.getAttribute('position')); g.setAttribute('normal', box.getAttribute('normal')); g.setAttribute('uv', box.getAttribute('uv'))
    const n = list.length, P = new Float32Array(n * 3), S = new Float32Array(n * 3), H = new Float32Array(n).fill(1), C = new Float32Array(n * 3), M = new Float32Array(n * 4), col = new Color()
    list.forEach((o, i) => { P.set(o.pos, i * 3); S.set(o.size, i * 3); M.set(o.meta, i * 4); H[i] = o.shade ?? 1; col.set(o.color as string).toArray(C, i * 3) })
    g.setAttribute('iPos', new InstancedBufferAttribute(P, 3)); g.setAttribute('iSize', new InstancedBufferAttribute(S, 3))
    g.setAttribute('iColor', new InstancedBufferAttribute(C, 3).setUsage(DynamicDrawUsage)); g.setAttribute('iMeta', new InstancedBufferAttribute(M, 4))
    g.setAttribute('iShade', new InstancedBufferAttribute(H, 1)); g.instanceCount = n
    const m = new Mesh(g, mat); m.frustumCulled = false
    return m
  }
  private buildTerrain() {
    const t = TONES[this.opt.theme], low = new Color(t.low), high = new Color(t.high), shade = bakeShade()
    const list = CELLS.map((cell, i): Inst => {
      const tone = weaveTone(cell), k = Math.round(Math.min(1, cell.h / 340) * 5) / 5
      const color = tone === 4 ? t.water : tone === 3 ? t.edge : tone === 2 ? t.heart : tone === 1 ? t.motif : low.clone().lerp(high, k)
      // întâi conturul, apoi rând cu rând, ca la războiul de țesut
      const order = cell.edge ? (0.28 * (Math.atan2(cell.z - CENTER[1], cell.x - CENTER[0]) + Math.PI)) / (2 * Math.PI) : 0.32 + 0.68 * (cell.r / geo.rows)
      const dist = Math.min(1, Math.hypot(cell.x - CENTER[0], cell.z - CENTER[1]) / 20)
      return { pos: [cell.x, 0, cell.z], size: [CELL * 0.93, cell.river ? heightOf(cell.h) * 0.8 : heightOf(cell.h), CELL * 0.93], color, meta: [i * 0.37 + 1, order, 0, dist], shade: shade[i] }
    })
    return this.mesh(list, this.material(true))
  }
  private anchorOf(id: CityId, s: number) {
    const [cx, cz] = project(CITIES.find((c) => c.id === id)!.at)
    let y0 = 0
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) y0 = Math.max(y0, groundAt(cx + dx * s, cz + dz * s))
    this.anchors.push({ id, v: new Vector3(cx, y0 + 0.2, cz) }); return [cx, y0, cz] as const
  }
  private buildCity(id: CityId) {
    const hero = !!this.opt.hero, s = hero ? 0.25 : LANDMARK_SCALE[id], [x, y, z] = this.anchorOf(id, hero ? 1.6 : s)
    const knots: Knot[] = hero ? skyline() : [[0, -0.5, 0, 4, 0.52, 3.4, '#34634B', 0] as const, ...LANDMARKS[id]()].map(([bx, by, bz, w, h, d, c, r = 0]) => ({ x: bx, y: by, z: bz, w, h, d, c, r, t0: 0, t1: 9999, lit: false }))
    const f = new BoxField(knots), g = new Group(); g.add(f.mesh, f.glow); g.position.set(x, y, z); g.scale.setScalar(s); if (hero) g.rotation.y = 0.12; g.visible = false
    f.update(2050, -1, 1e-3); this.cities.set(id, { f, g, k: { v: 0 } }); this.scene.add(g)
  }
  private buildLayer(id: LayerId) {
    const list: Inst[] = []
    for (const f of LAYERS[id]) {
      const real = f.status === 'real', color = real ? '#F3F3E9' : '#D4FA52'
      if (f.at) {
        const [x, z] = project(f.at), y = groundAt(x, z)
        if (real) list.push({ pos: [x, y, z], size: [0.1, 1.1, 0.1], color, meta: [0, 0, 0, y] }, { pos: [x, y + 1.1, z], size: [0.42, 0.42, 0.42], color, meta: [0, 0.4, 0, y] })
        else for (let k = 0; k < 5; k++) list.push({ pos: [x, y + 1 + k * 0.13, z], size: [[0.16, 0.36, 0.56, 0.36, 0.16][k], 0.13, [0.16, 0.36, 0.56, 0.36, 0.16][k]], color, meta: [1 + k * 0.2, 0.2 + k * 0.1, Math.PI / 4, y] })
      }
      if (f.path) {
        let acc = 0, idx = 1
        const step = real ? 0.2 : 0.42
        for (let i = 1; i < f.path.length; i++) {
          const a = project(f.path[i - 1]), b = project(f.path[i]), len = Math.hypot(b[0] - a[0], b[1] - a[1]), rot = -Math.atan2(b[1] - a[1], b[0] - a[0])
          for (; acc < len; acc += step) {
            const x = a[0] + ((b[0] - a[0]) * acc) / len, z = a[1] + ((b[1] - a[1]) * acc) / len, y = groundAt(x, z)
            list.push({ pos: [x, y + (real ? 0.02 : 0.32), z], size: real ? [0.2, 0.1, 0.13] : [0.24, 0.13, 0.13], color, meta: [real ? 0 : idx, Math.min(1, idx / 60), rot, y] }); idx++
          }
          acc -= len
        }
      }
    }
    const m = this.mesh(list, this.material(false, !this.opt.reduced)); m.visible = false
    return m
  }

  u(name: 'uAssemble' | 'uRise') { return (this.terrain.material as ShaderMaterial).uniforms[name] as { value: number } }
  private tween(target: object, vars: gsap.TweenVars) { return gsap.to(target, { ...vars, duration: this.opt.reduced ? 0 : vars.duration, onUpdate: () => this.invalidate(), onComplete: () => this.invalidate() }) }
  growCity(id: CityId | 'all', on = true, duration = 1.4) {
    for (const [k, c] of this.cities) if (id === 'all' || k === id) {
      c.g.visible = true; gsap.killTweensOf(c.k)
      gsap.to(c.k, { v: on ? 1 : 0, duration: this.opt.reduced ? 0 : duration, ease: 'power2.out', onUpdate: () => { c.f.update(2050, -1, Math.max(1e-3, c.k.v)); this.invalidate() }, onComplete: () => { c.f.update(2050, -1, on ? 1 : 1e-3); c.g.visible = on; this.invalidate() } })
    }
  }
  setLayer(id: LayerId, on: boolean) {
    const m = this.layers.get(id); if (!m) return
    const g = (m.material as ShaderMaterial).uniforms.uGrow
    if (on) m.visible = true
    gsap.killTweensOf(g); this.tween(g, { value: on ? 1 : 0, duration: 0.9, ease: 'power2.out' }).then(() => { if (!on) m.visible = false; this.invalidate() })
  }
  /** Mută camera pe o sferă în jurul unui punct: azimut și înălțime în radiani. */
  place(at: Vector3, dist: number, polar: number, azimuth: number) {
    // ceața urmează camera: țara rămâne clară de departe, iar orizontul se estompează doar de aproape
    if (this.opt.hero) ((this.terrain.material as ShaderMaterial).uniforms.uFogR.value as Vector2).set(dist + 3, dist + 36)
    this.target.copy(at)
    this.camera.position.set(at.x + dist * Math.sin(polar) * Math.sin(azimuth), at.y + dist * Math.cos(polar), at.z + dist * Math.sin(polar) * Math.cos(azimuth))
    if (this.controls) { this.controls.target.copy(at); this.controls.update() } else this.camera.lookAt(at)
    this.invalidate()
  }
  private pose = { x: 0, y: 0, z: 0, dist: 60, polar: 0.6, az: 0 }
  private readPose() {
    const t = this.controls?.target ?? this.target, d = this.camera.position.clone().sub(t)
    Object.assign(this.pose, { x: t.x, y: t.y, z: t.z, dist: d.length(), polar: Math.acos(d.y / d.length()), az: Math.atan2(d.x, d.z) })
  }
  fly(at: Vector3, dist: number, polar: number, az: number, duration = 2.2) {
    this.readPose(); gsap.killTweensOf(this.pose)
    const p = this.pose, v = new Vector3()
    return gsap.to(p, { x: at.x, y: at.y, z: at.z, dist, polar, az, duration: this.opt.reduced ? 0 : duration, ease: 'power3.inOut', onUpdate: () => this.place(v.set(p.x, p.y, p.z), p.dist, p.polar, p.az) })
  }
  /** Distanța la care întreaga țară încape în cadru. */
  get overviewDist() { const a = this.camera.aspect; return Math.min(92, a > 1 ? 66 : Math.max(66, 60 / a)) }
  overview(duration = 2) { this.focus(null); return this.fly(new Vector3(CENTER[0], 0, CENTER[1]), this.overviewDist, 0.62, -0.18, duration) }
  goTo(id: CityId, duration = 2.2) { const a = this.anchors.find((c) => c.id === id)!; this.focus(id); return this.fly(a.v.clone().add(new Vector3(0, 0.5, 0)), this.camera.aspect > 1.25 ? 12.5 : 16, 1.06, -0.42, duration) }
  anchor(id: CityId) { return this.anchors.find((c) => c.id === id)!.v }
  focus(id: CityId | null) {
    const f = (this.terrain.material as ShaderMaterial).uniforms.uFocus.value as Vector3
    if (!id) { gsap.killTweensOf(f); this.tween(f, { z: 0, duration: 0.4 }); return }
    const a = this.anchor(id); f.set(a.x, a.z, 0.1); gsap.killTweensOf(f); this.tween(f, { z: 2.4, duration: 1.6, ease: 'power2.out' })
  }
  zoom(factor: number, duration = 0.35) { this.readPose(); const p = this.pose; this.fly(new Vector3(p.x, p.y, p.z), Math.max(7, Math.min(95, p.dist * factor)), p.polar, p.az, duration) }
  rotate(dAz: number, dPolar: number) { this.readPose(); const p = this.pose; this.fly(new Vector3(p.x, p.y, p.z), p.dist, Math.max(0.12, Math.min(1.32, p.polar + dPolar)), p.az + dAz, 0.35) }
  stopMotion() { gsap.killTweensOf(this.pose) }

  resize() {
    const el = this.canvas.parentElement!, w = el.clientWidth, h = el.clientHeight
    if (!w || !h) return
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.applyShift()
  }
  applyShift() {
    const s = this.renderer.getSize(new Vector2())
    this.camera.setViewOffset(s.x, s.y, -this.shift.x * s.x, -this.shift.y * s.y, s.x, s.y)
    this.invalidate()
  }
  invalidate() { this.dirty = 2; this.start() }
  private start() { if (!this.raf && this.visible && !this.disposed) { this.last = 0; this.raf = requestAnimationFrame(this.loop) } }
  private loop = (t: number) => {
    this.raf = 0
    if (!this.visible || document.hidden || this.disposed) return
    const pulsing = !this.opt.reduced && [...this.layers.values()].some((m) => m.visible)
    this.controls?.update()
    if (this.dirty > 0 || pulsing) {
      for (const m of this.layers.values()) (m.material as ShaderMaterial).uniforms.uTime.value = t / 1000
      this.renderer.render(this.scene, this.camera)
      this.emit()
      if (this.last) { // rezoluție adaptivă: dacă rămâne sub ~30 fps, coboară densitatea
        this.slow = t - this.last > 34 ? this.slow + 1 : Math.max(0, this.slow - 1)
        if (this.slow > 24 && this.dpr > 0.8) { this.dpr = Math.max(0.75, this.dpr * 0.78); this.slow = 0; this.resize() }
      }
      this.last = t; this.dirty--
      this.raf = requestAnimationFrame(this.loop)
    }
  }
  private emit() {
    if (!this.opt.onFrame) return
    const s = this.renderer.getSize(new Vector2()), v = new Vector3()
    this.opt.onFrame(this.anchors.map(({ id, v: a }) => {
      v.copy(a).project(this.camera)
      const x = ((v.x + 1) / 2) * s.x, y = ((1 - v.y) / 2) * s.y
      return { id, x, y, visible: v.z < 1 && x > 0 && x < s.x && y > 0 && y < s.y }
    }))
  }
  dispose() {
    this.disposed = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); this.controls?.dispose()
    document.removeEventListener('visibilitychange', this.onVis); this.canvas.removeEventListener('wheel', this.onWheel)
    gsap.killTweensOf(this.pose); gsap.killTweensOf(this.shift)
    this.canvas.removeEventListener('webglcontextlost', this.lost); this.canvas.removeEventListener('webglcontextrestored', this.back)
    for (const c of this.cities.values()) { gsap.killTweensOf(c.k); this.scene.remove(c.g); c.f.dispose() }
    this.scene.traverse((o) => { if (o instanceof Mesh) { gsap.killTweensOf((o.material as ShaderMaterial).uniforms.uGrow); o.geometry.dispose(); (o.material as ShaderMaterial).dispose() } })
    this.renderer.dispose()
  }
}
/** Umbre coapte o singură dată din relieful real al hărții: soare din sud-vest, plus ocluzie din cele opt celule vecine. */
function bakeShade(): number[] {
  const at = new Map(CELLS.map((c) => [c.r * 1000 + c.c, heightOf(c.h)]))
  return CELLS.map((c) => {
    const h = heightOf(c.h); let lit = 1, occ = 0
    for (let i = 1; i < 12; i++) { const n = at.get((c.r + Math.round(i * 0.62)) * 1000 + c.c - Math.round(i * 0.78)); if (n !== undefined) lit = Math.min(lit, 1 - Math.max(0, Math.min(1, (n - h - i * CELL * 0.4) * 5))) }
    for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) occ += Math.max(0, (at.get((c.r + y) * 1000 + c.c + x) ?? h) - h)
    const w = at.get((c.r + 1) * 1000 + c.c - 1) ?? h, e = at.get((c.r - 1) * 1000 + c.c + 1) ?? h, slope = Math.max(-0.35, Math.min(0.35, (e - w) * 1.1))
    return Math.max(0, Math.min(1.2, (0.35 + 0.65 * lit) * (0.86 + slope) - Math.min(0.3, occ * 0.35) + 0.08))
  })
}
export { hasWebGL } from './webgl'
