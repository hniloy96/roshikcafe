import { useEffect, useRef, useState } from 'react'

// Loading animation: a chai "pull". Two small cutting-chai glasses take turns lifting, tipping and pouring into each other.
// Keeps pouring until the page has loaded AND at least MIN_POURS pours are done, then stops with a full glass and calls onDone.
const GLASS = 'M-35,-45 L35,-45 L27,45 L-27,45 Z' // drawn around (0,0), opening at the top
const FLUTES = [-21, -10.5, 0, 10.5, 21].map((x) => `M${x},-40 L${x * 0.77},41`)
const REST = [{ x: 75, y: 175 }, { x: 175, y: 175 }] // left and right glass on the table
const LIFT = [{ x: 107, y: 62 }, { x: 143, y: 62 }] // where each one goes to pour into the other
const TILT = 115, FULL = 0.85
const POUR = 0.6, UP = 0.14, DOWN = 0.13 // seconds: whole pour, lift/tip, put back
const MIN_POURS = 4

const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t))
const mix = (a, b, t) => a + (b - a) * t
const rot = (x, y, deg) => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c] }

// one glass: where it is, its tilt, how full, and where its tea surface sits
function glassAt(i, lifted, level, tilt = 0) {
  const dir = i === 0 ? 1 : -1 // left glass tips right, right glass tips left
  const x = mix(REST[i].x, LIFT[i].x, lifted), y = mix(REST[i].y, LIFT[i].y, lifted), r = dir * TILT * lifted + tilt
  const [lx, ly] = rot(dir * 35, -45, r) // the lip corner that ends up lowest
  const lip = [x + lx, y + ly]
  const surf = mix(y + 45 - 90 * level, lip[1] - 38 * (level / FULL), lifted)
  return { x, y, r, lip, surf, level }
}

export default function ChaLoader({ pct, onDone }) {
  const [t, setT] = useState(0)
  const done = useRef(false), last = useRef(null), clock = useRef(0), pctRef = useRef(pct)
  pctRef.current = pct

  useEffect(() => {
    let raf
    const tick = (now) => {
      // advance at most 50ms a frame, so a paused or background tab never skips the pours
      clock.current += Math.min(0.05, (now - (last.current ?? now)) / 1000); last.current = now
      const s = clock.current
      const k = Math.floor(s / POUR)
      // stop at the end of a pour once loaded and enough pours are done
      if (k >= MIN_POURS && pctRef.current >= 100) {
        setT(k * POUR); done.current = true; onDone?.(); return
      }
      setT(s); raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const k = Math.floor(t / POUR + 1e-6), u = t - k * POUR
  const src = k % 2, dst = 1 - src // even pours go left → right
  const lifted = done.current ? 0 : ease(u / UP) * (1 - ease((u - (POUR - DOWN)) / DOWN))
  const flow = done.current ? 1 : ease((u - UP) / (POUR - UP - DOWN))
  const g = []
  g[src] = glassAt(src, lifted, FULL * (1 - flow))
  // the catching glass is held by hand: tipped ~12° toward the stream, with a small wobble (the tea stays level: it is clipped, not rotated)
  const catchTilt = (src === 0 ? -1 : 1) * lifted * (12 + 2 * Math.sin(t * 13))
  g[dst] = glassAt(dst, 0, FULL * flow, catchTilt)
  const pouring = !done.current && flow > 0.02 && flow < 0.98
  const S = g[src], D = g[dst]
  const landX = D.x + (src === 0 ? -8 : 8)
  const midX = (S.lip[0] + landX) / 2

  // the counter follows the pours, but never runs ahead of the real loading
  const shown = done.current ? 100 : Math.min(pct, Math.floor((t / (MIN_POURS * POUR)) * 100))

  return (
    <>
    <svg className={`cha${done.current ? ' done' : ''}`} viewBox="0 0 250 240" aria-hidden="true">
      <defs>
        <linearGradient id="cha-tea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98b4e" /><stop offset="1" stopColor="#8a5226" />
        </linearGradient>
        {g.map((G, i) => (
          <clipPath key={i} id={`cha-clip${i}`}><path d={GLASS} transform={`translate(${G.x} ${G.y}) rotate(${G.r})`} /></clipPath>
        ))}
      </defs>

      {/* tea in each glass, with froth on top */}
      {g.map((G, i) => G.level > 0.01 && (
        <g key={i} clipPath={`url(#cha-clip${i})`}>
          <rect x="0" y={G.surf} width="250" height="240" fill="url(#cha-tea)" />
          <rect x="0" y={G.surf - 1} width="250" height="4" fill="#ecd0a0" />
        </g>
      ))}

      {/* the stream: arcs from the lip and thins out as the pour ends */}
      {pouring && (
        <>
          <path className="stream" strokeWidth={mix(4.5, 1.2, flow)}
            d={`M${S.lip[0]},${S.lip[1]} Q${midX + (src === 0 ? 10 : -10)},${S.lip[1] + 6} ${landX},${D.surf}`} />
          <g className="steam" transform={`translate(${midX} ${(S.lip[1] + D.surf) / 2 - 6})`} opacity={0.6}>
            <path d="M0,0 c-5,-8 5,-13 0,-22 c-4,-7 3,-10 1,-15" />
          </g>
          {[0, 1, 2].map((j) => {
            const ph = (t * 7 + j / 3) % 1
            return <circle key={j} className="splash" r={1.8 - ph * 1.2} cx={landX + (j - 1) * 6 * ph} cy={D.surf - 5 * Math.sin(ph * Math.PI)} opacity={1 - ph} />
          })}
        </>
      )}

      {/* steam rising from the hot tea, strongest from the fuller, upright glass */}
      {g.map((G, i) => {
        const o = (G.level / FULL) * (1 - Math.min(1, Math.abs(G.r) / 40))
        return o > 0.05 && (
          <g key={'s' + i} className="steam" transform={`translate(${G.x} ${Math.min(G.surf, G.y) - 8})`} opacity={o}>
            <path d="M-9,0 c-6,-9 6,-15 0,-25 c-5,-8 4,-12 1,-18" />
            <path d="M7,-2 c-6,-9 6,-15 0,-25 c-5,-8 4,-12 1,-18" />
          </g>
        )
      })}

      {g.map((G, i) => (
        <g key={i} className="glass" transform={`translate(${G.x} ${G.y}) rotate(${G.r})`}>
          <path d={GLASS} />
          {FLUTES.map((d) => <path key={d} d={d} className="flute" />)}
        </g>
      ))}
    </svg>
    <p className="pct">{shown}%</p>
    </>
  )
}
