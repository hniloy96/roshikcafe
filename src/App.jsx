import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import './home.css'

const IMG = {
  day: { webp: '/images/storefront-day.webp', jpg: '/images/storefront-day.jpg' },
  night: { webp: '/images/storefront-night.webp', jpg: '/images/storefront-night.jpg' },
}
const ASPECT = 3840 / 2161
// Where the round lit sign sits in the storefront image: centre as % of width/height, radius as % of width.
const SIGN = { x: 50.5, y: 19.4, r: 8.4 }
// Timeline after loading finishes (seconds): sign lights up, storefront fades in, then blur + title.
const T = { sign: 0, reveal: 1.0, title: 2.6 }
const PHASES = ['loading', 'sign', 'reveal', 'title']

const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

function useNight() {
  const [night, setNight] = useState(() => darkQuery().matches)
  useEffect(() => {
    const q = darkQuery()
    const onChange = (e) => setNight(e.matches)
    q.addEventListener('change', onChange)
    return () => q.removeEventListener('change', onChange)
  }, [])
  return night
}

// Real loading progress: downloads the storefront image (90%) and waits for the fonts (10%).
function useLoad(src) {
  const [pct, setPct] = useState(0)
  useEffect(() => {
    let live = true, img = 0, fonts = 0
    const report = () => live && setPct(Math.round(img * 90 + fonts * 10))
    // fonts are only fetched when used, so ask for the title fonts now
    Promise.all([document.fonts.load('700 1em Atma', 'রসিক'), document.fonts.load('800 1em "Baloo Da 2"', 'CAFÉ')])
      .catch(() => {}).then(() => { fonts = 1; report() })
    ;(async () => {
      try {
        const res = await fetch(src)
        const total = +res.headers.get('content-length') || 0
        const reader = res.body.getReader()
        let got = 0
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          got += value.length
          if (total) { img = got / total; report() }
        }
      } catch { /* the <img> will still try to load it */ }
      img = 1; report()
    })()
    return () => { live = false }
  }, [src])
  return pct
}

function Storefront({ src, className }) {
  return (
    <picture>
      <source srcSet={src.webp} type="image/webp" />
      <img className={className} src={src.jpg} alt="" />
    </picture>
  )
}

export default function App() {
  const reduce = useReducedMotion()
  const night = useNight()
  const src = night ? IMG.night : IMG.day
  const pct = useLoad(src.webp)
  const [phase, setPhase] = useState('loading')
  const loaded = pct >= 100

  useEffect(() => {
    if (!loaded) return
    if (reduce) { setPhase('title'); return }
    const at = (p, s) => setTimeout(() => setPhase(p), 500 + s * 1000) // 0.5s for the logo to finish filling
    const timers = [at('sign', T.sign), at('reveal', T.reveal), at('title', T.title)]
    return () => timers.forEach(clearTimeout)
  }, [loaded, reduce])

  const after = (p) => PHASES.indexOf(phase) >= PHASES.indexOf(p)
  const signMask = `radial-gradient(circle calc(var(--w) * ${SIGN.r / 100}) at ${SIGN.x}% ${SIGN.y}%, #000 92%, transparent 100%)`
  const titled = phase === 'title'

  return (
    <div className={`home ${night ? 'night' : 'day'}`}>
      {/* the storefront: a box at the image's shape that covers the screen, centred on the shop */}
      <div className="scene" style={{ '--aspect': ASPECT }}>
        <motion.div
          className="scene-inner"
          initial={false}
          animate={{ filter: titled ? `blur(10px) brightness(${night ? 0.55 : 0.8})` : 'blur(0px) brightness(1)', scale: titled ? 1.04 : 1 }}
          transition={{ duration: reduce ? 0 : 1.2, ease: 'easeInOut' }}
        >
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: after('reveal') ? 1 : 0 }} transition={{ duration: reduce ? 0 : 1.4, ease: 'easeOut' }}>
            <Storefront src={src} className="art" />
          </motion.div>
          {/* the sign alone, lit first */}
          <motion.div
            className="sign-only"
            style={{ WebkitMaskImage: signMask, maskImage: signMask }}
            initial={{ opacity: 0 }}
            animate={after('sign') ? { opacity: reduce ? 1 : [0, 0.7, 0.15, 0.9, 0.4, 1] } : { opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.9, times: [0, 0.15, 0.3, 0.5, 0.65, 1] }}
          >
            <Storefront src={src} className="art sign-glow" />
          </motion.div>
        </motion.div>
      </div>

      <AnimatePresence>
        {titled && (
          <motion.h1
            className="title"
            initial={{ opacity: 0, y: reduce ? 0 : 24, scale: reduce ? 1 : 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.3, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <span className="bn" lang="bn" aria-hidden="true">রসিক</span>
            <span className="en" aria-hidden="true">CAFÉ</span>
            <span className="sr-only">Roshik Cafe</span>
          </motion.h1>
        )}
      </AnimatePresence>

      {/* loading screen: the logo fills up from the bottom */}
      <AnimatePresence>
        {phase === 'loading' && (
          <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.5 }} role="progressbar" aria-label="Loading" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="loader-logo">
              <img className="empty" src="/images/logo-512.png" alt="" />
              <motion.img
                className="full"
                src="/images/logo-512.png"
                alt=""
                initial={{ clipPath: 'inset(100% 0 0 0)' }}
                animate={{ clipPath: `inset(${100 - pct}% 0 0 0)` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: 'easeOut' }}
              />
            </div>
            <p className="pct">{pct}%</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
