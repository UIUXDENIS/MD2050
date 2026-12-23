/** Ambianță generată integral în browser: bâzâit de cimpoi, foșnet de vânt și un motiv lent, pentatonic. Fără fișiere audio. */
let ctx: AudioContext | null = null, master: GainNode, timer = 0
const NOTES = [220, 261.63, 293.66, 329.63, 392, 440]
export async function startSound(volume: number) {
  if (!ctx) {
    ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination)
    for (const [f, g] of [[110, 0.07], [164.81, 0.035], [110.4, 0.05]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; a.gain.value = g; o.connect(a).connect(master); o.start() }
    const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain()
    n.buffer = buf; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.6; ng.gain.value = 0.05; lfo.frequency.value = 0.07; lg.gain.value = 0.03
    lfo.connect(lg).connect(ng.gain); n.connect(bp).connect(ng).connect(master); n.start(); lfo.start()
  }
  await ctx.resume(); setVolume(volume); clearInterval(timer)
  timer = window.setInterval(() => pluck(NOTES[Math.floor(Math.random() * NOTES.length)], 0.05), 3200)
}
export function setVolume(v: number) { if (ctx) master.gain.linearRampToValueAtTime(v, ctx.currentTime + 0.4) }
export function stopSound() { clearInterval(timer); if (ctx) { setVolume(0); const c = ctx; setTimeout(() => { if (master.gain.value < 0.01) void c.suspend() }, 600) } }
export function pluck(f: number, g = 0.08) {
  if (!ctx || ctx.state !== 'running') return
  const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'sine'; o.frequency.value = f
  a.gain.setValueAtTime(0, ctx.currentTime); a.gain.linearRampToValueAtTime(g, ctx.currentTime + 0.03); a.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4)
  o.connect(a).connect(master); o.start(); o.stop(ctx.currentTime + 2.5)
}
