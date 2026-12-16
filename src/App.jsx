import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import scene from './scene.config.js'
import './scene.css'

const OVERSCAN = 1.08 // scene is drawn a bit larger than the screen so parallax never shows its edges
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

function useViewport() {
  const [vp, setVp] = useState({ w: innerWidth, h: innerHeight })
  useEffect(() => {
    const onResize = () => setVp({ w: innerWidth, h: innerHeight })
    addEventListener('resize', onResize)
    return () => removeEventListener('resize', onResize)
  }, [])
  return vp
}

// Night by default when the visitor's system is dark; follows the system until they press the toggle.
function useNight() {
  const [night, setNight] = useState(() => darkQuery().matches)
  useEffect(() => {
    const q = darkQuery()
    const onChange = (e) => setNight(e.matches)
    q.addEventListener('change', onChange)
    return () => q.removeEventListener('change', onChange)
  }, [])
  return [night, setNight]
}

// The walls show the <main> of menu.html / about.html, so that content lives in one place.
function usePageMain(url) {
  const [html, setHtml] = useState(null)
  useEffect(() => {
    if (!url) return
    let live = true
    setHtml(null)
    fetch(url)
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((t) => live && setHtml(new DOMParser().parseFromString(t, 'text/html').querySelector('main')?.innerHTML ?? ''))
      .catch(() => live && setHtml(''))
    return () => { live = false }
  }, [url])
  return html
}

function Layer({ depth, sx, sy, className, children }) {
  const x = useTransform(sx, (v) => v * -depth)
  const y = useTransform(sy, (v) => v * -depth)
  return <motion.div className={`layer ${className}`} style={{ x, y }}>{children}</motion.div>
}

// A plain left click walks to the wall; ctrl/cmd/middle clicks still open the plain page.
const isPlainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

export default function App() {
  const reduce = useReducedMotion()
  const vp = useViewport()
  const [night, setNight] = useNight()
  const [focus, setFocus] = useState(null) // key of the wall we are walking to
  const [open, setOpen] = useState(false) // wall content showing (after the camera arrives)
  const panelRef = useRef(null)
  const returnFocus = useRef(null)
  const wall = focus && scene.walls[focus]
  const html = usePageMain(wall?.page)

  // Mouse position, -0.5..0.5 for parallax and pixels for the light that follows the cursor.
  const mx = useMotionValue(0), my = useMotionValue(0)
  const px = useMotionValue(vp.w / 2), py = useMotionValue(vp.h / 2)
  const sx = useSpring(mx, { stiffness: 50, damping: 18 }), sy = useSpring(my, { stiffness: 50, damping: 18 })
  const lx = useSpring(px, { stiffness: 120, damping: 20 }), ly = useSpring(py, { stiffness: 120, damping: 20 })
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return
    px.set(e.clientX); py.set(e.clientY)
    if (!reduce) { mx.set(e.clientX / vp.w - 0.5); my.set(e.clientY / vp.h - 0.5) }
  }

  // Scene box: covers the screen at the art's aspect ratio, so % positions line up with the image.
  // The art is wider than most screens: cap how much of its width is cropped so both walls stay on
  // screen (the sky colour and fog fill any space above/below). Phones crop more to keep it readable.
  const sceneW = Math.max(vp.w, Math.min(vp.h * scene.aspect, vp.w * (vp.w < 700 ? 1.6 : 1.05))) * OVERSCAN
  const sceneH = sceneW / scene.aspect
  const box = { width: sceneW, height: sceneH, left: (vp.w - sceneW) / 2, top: (vp.h - sceneH) / 2 }

  // Camera: scale up, then slide so the wall's centre lands in the middle of the screen.
  let camera = { scale: 1, x: 0, y: 0, rotateY: 0 }
  if (wall) {
    const s = scene.zoom
    const cx = ((wall.x + wall.w / 2) / 100 - 0.5) * sceneW
    const cy = ((wall.y + wall.h / 2) / 100 - 0.5) * sceneH
    camera = { scale: s, x: -cx * s, y: -cy * s, rotateY: focus === 'menu' ? 8 : -8 }
  }

  const go = (key) => (e) => {
    if (!isPlainClick(e)) return
    e.preventDefault()
    returnFocus.current = e.currentTarget
    setFocus(key)
  }
  const close = () => { setOpen(false); setFocus(null) }

  useEffect(() => {
    if (!focus) return
    const onKey = (e) => e.key === 'Escape' && close()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [focus])
  useEffect(() => {
    if (open) panelRef.current?.focus()
    else returnFocus.current?.focus()
  }, [open])

  return (
    <div className={`stage ${night ? 'night' : 'day'}`} onPointerMove={onPointerMove}>
      <h1 className="sr-only">Roshik Cafe</h1>

      <header className="scene-nav">
        <a className="scene-brand" href="/" onClick={(e) => { if (focus && isPlainClick(e)) { e.preventDefault(); close() } }}>
          <img src={scene.logo} alt="" />
          <span>Roshik Cafe</span>
        </a>
        <nav aria-label="Main">
          {Object.entries(scene.walls).map(([key, w]) => (
            <a key={key} href={w.page} onClick={go(key)} aria-current={focus === key ? 'page' : undefined}>{w.label}</a>
          ))}
          <button type="button" className="mode" onClick={() => setNight((n) => !n)} aria-pressed={night}>
            {night ? '☀ Day' : '☾ Night'}
          </button>
        </nav>
      </header>

      <motion.div
        className="camera"
        animate={camera}
        transition={reduce ? { duration: 0 } : { duration: 1.3, ease: [0.65, 0, 0.35, 1] }}
        onAnimationComplete={() => focus && setOpen(true)}
      >
        <Layer depth={14} sx={sx} sy={sy} className="base">
          <div className="scene" style={box} aria-hidden={!!focus || undefined}>
            <img className="art" src={scene.day} alt="" style={{ filter: scene.dayFilter }} />
            <motion.img
              className="art"
              src={scene.night}
              alt=""
              initial={false}
              animate={{ opacity: night ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 1.2 }}
            />
            {Object.entries(scene.walls).map(([key, w]) => (
              <a
                key={key}
                className="hotspot"
                href={w.page}
                onClick={go(key)}
                tabIndex={focus ? -1 : undefined}
                style={{ left: `${w.x}%`, top: `${w.y}%`, width: `${w.w}%`, height: `${w.h}%` }}
              >
                <span className="hotspot-label">{w.label}</span>
              </a>
            ))}
          </div>
        </Layer>

        <Layer depth={26} sx={sx} sy={sy} className="sign-layer">
          <div className="scene" style={box}>
            <div
              className={`sign ${night ? 'lit' : ''}`}
              style={{ left: `${scene.sign.x}%`, top: `${scene.sign.y}%`, width: `${scene.sign.width}%`, fontSize: Math.min(sceneW * scene.sign.width / 100 * 0.16, vp.w * 0.085) }}
              aria-hidden="true"
            >
              <img src={scene.logo} alt="" />
              <span className="bn" lang="bn">রসিক</span>
              <span className="en">CAFÉ</span>
            </div>
          </div>
        </Layer>

        <Layer depth={45} sx={sx} sy={sy} className="fog fog-back" />
        <Layer depth={70} sx={sx} sy={sy} className="fog fog-front" />
        <div className="layer haze" />
      </motion.div>

      <motion.div className="cursor-light" style={{ x: lx, y: ly }} aria-hidden="true" />

      <AnimatePresence>
        {wall?.closeup && (
          // Fades in while the camera is still moving, so the zoomed storefront is never seen stretched.
          <motion.img
            key={wall.closeup}
            className="closeup"
            src={wall.closeup}
            alt=""
            initial={{ opacity: 0, scale: reduce ? 1 : 1.12 }}
            animate={{ opacity: 1, scale: 1, transition: { delay: reduce ? 0 : 0.35, duration: reduce ? 0 : 0.95, ease: [0.33, 0, 0.2, 1] } }}
            exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.5 } }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && wall && (
          <motion.section
            key={focus}
            ref={panelRef}
            className="wall-panel"
            role="dialog"
            aria-modal="true"
            aria-label={wall.label}
            tabIndex={-1}
            initial={{ opacity: 0, y: reduce ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.45 }}
          >
            <button type="button" className="back" onClick={close}>← Back to the storefront</button>
            {html === null && <p className="muted">Loading…</p>}
            {html === '' && <p>Couldn't load this. <a href={wall.page}>Open the {wall.label} page</a></p>}
            {html && <div className="wall-content" dangerouslySetInnerHTML={{ __html: html }} />}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
