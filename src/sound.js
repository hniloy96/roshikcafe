// All sound effects are made here with the Web Audio API (nothing downloaded).
// Music is an optional file; it plays through an "old radio" chain: band-limited, slightly driven, with crackle.
export const SOUND = {
  gate: 'tap',                  // 'tap': "tap to enter" after the chai pour unlocks audio. 'muted': no prompt, sound starts off.
  music: '/audio/music.mp3',    // drop the song here; if it is missing the site just stays quiet
  musicStart: 47,               // seconds into the song to start from
  musicVolume: 0.14,
}

let ctx, master, amb, musicGain, ambMode, loops = []

const now = () => ctx.currentTime
const noiseBuffer = (secs, fill) => {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = fill(i, d.length)
  return b
}

export function unlock() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    master = ctx.createGain(); master.connect(ctx.destination)
    amb = { night: ctx.createGain(), day: ctx.createGain() }
    for (const g of Object.values(amb)) { g.gain.value = 0; g.connect(master) }
  }
  return ctx.resume()
}
export const ready = () => !!ctx && ctx.state === 'running'

export function setMuted(m) {
  if (!ctx) return
  master.gain.setTargetAtTime(m ? 0 : 1, now(), 0.15)
}

// Fluorescent tube / neon sign switching on: starter clicks and a mains buzz that follow the sign's visual flicker.
const FLICKER = [[0, 0], [0.135, 0.7], [0.27, 0.15], [0.45, 0.9], [0.585, 0.4], [0.9, 1]] // [seconds, brightness], same as the picture
export function signOn() {
  if (!ready()) return
  const t0 = now() + 0.02
  const buzz = ctx.createGain(); buzz.gain.value = 0
  const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 900; band.Q.value = 0.8
  for (const f of [100, 200]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(band); o.start(t0); o.stop(t0 + 4) }
  band.connect(buzz); buzz.connect(master)
  let prev = 0
  for (const [t, v] of FLICKER) {
    buzz.gain.setValueAtTime(prev * 0.06, t0 + t); buzz.gain.linearRampToValueAtTime(v * 0.06, t0 + t + 0.02); prev = v
    if (v > 0.5) click(t0 + t)
  }
  buzz.gain.setTargetAtTime(0.012, t0 + 1.1, 0.3)  // settles to a faint hum, then fades away
  buzz.gain.setTargetAtTime(0, t0 + 2.6, 0.4)
}
function click(t) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuffer(0.03, (i, n) => (Math.random() * 2 - 1) * (1 - i / n) ** 3)
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500
  const g = ctx.createGain(); g.gain.value = 0.5
  s.connect(hp); hp.connect(g); g.connect(master); s.start(t)
}

// Ambience: crickets at night, a few birds in the day. Crossfades when the theme changes.
export function ambience(mode) {
  if (!ready()) return
  if (!loops.length) {
    loops.push(repeat(() => cricket(4300, -0.4), 900, 1600), repeat(() => cricket(4700, 0.5), 1300, 2400), repeat(bird, 2500, 6000))
  }
  ambMode = mode
  for (const [m, g] of Object.entries(amb)) g.gain.setTargetAtTime(m === mode ? 1 : 0, now(), 0.8)
}
function repeat(fn, min, max) { let id; const go = () => { fn(); id = setTimeout(go, min + Math.random() * (max - min)) }; id = setTimeout(go, Math.random() * max); return () => clearTimeout(id) }
function cricket(freq, pan) {
  if (ctx.state !== 'running') return
  const t = now(), o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner()
  o.frequency.value = freq; g.gain.value = 0; p.pan.value = pan
  for (let k = 0; k < 3; k++) { const s = t + k * 0.045; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.025, s + 0.008); g.gain.linearRampToValueAtTime(0, s + 0.03) }
  o.connect(g); g.connect(p); p.connect(amb.night); o.start(t); o.stop(t + 0.2)
}
function bird() {
  if (ctx.state !== 'running') return
  const t = now(), n = 2 + Math.floor(Math.random() * 3), base = 2600 + Math.random() * 900, p = ctx.createStereoPanner()
  p.pan.value = Math.random() * 1.4 - 0.7; p.connect(amb.day)
  for (let k = 0; k < n; k++) {
    const s = t + k * 0.13, o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * 1.5, s + 0.07)
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.018, s + 0.015); g.gain.linearRampToValueAtTime(0, s + 0.08)
    o.connect(g); g.connect(p); o.start(s); o.stop(s + 0.1)
  }
}

// Music through an old-radio chain. Silent if the file is missing.
export function music() {
  if (!ready() || musicGain) return
  const el = new Audio(); el.loop = true; el.preload = 'auto'
  el.addEventListener('error', () => {}, { once: true })
  el.addEventListener('loadedmetadata', () => {
    el.currentTime = Math.min(SOUND.musicStart, Math.max(0, el.duration - 1))
    const src = ctx.createMediaElementSource(el)
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 350
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.9
    const mid = ctx.createBiquadFilter(); mid.type = 'peaking'; mid.frequency.value = 1200; mid.gain.value = 4
    const drive = ctx.createWaveShaper(); drive.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh(1.6 * (i / 512 - 1)))
    musicGain = ctx.createGain(); musicGain.gain.value = 0
    src.connect(hp); hp.connect(lp); lp.connect(mid); mid.connect(drive); drive.connect(musicGain); musicGain.connect(master)
    // crackle: faint hiss with sparse pops, looping
    const crackle = ctx.createBufferSource(); crackle.loop = true
    crackle.buffer = noiseBuffer(5, () => (Math.random() * 2 - 1) * 0.04 + (Math.random() < 0.0004 ? (Math.random() * 2 - 1) : 0))
    const chp = ctx.createBiquadFilter(); chp.type = 'highpass'; chp.frequency.value = 1200
    crackle.connect(chp); chp.connect(musicGain); crackle.start()
    musicGain.gain.setTargetAtTime(SOUND.musicVolume, now(), 2) // slow fade in
    el.play().catch(() => {})
  }, { once: true })
  el.src = SOUND.music
}

export const ambienceMode = () => ambMode
