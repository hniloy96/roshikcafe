import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import ChaLoader from './ChaLoader.jsx'
import Menu from './Menu.jsx'
import About from './About.jsx'
import './home.css'

const IMG = {
  day: { webp: '/images/storefront-day.webp', jpg: '/images/storefront-day.jpg' },
  night: { webp: '/images/storefront-night.webp', jpg: '/images/storefront-night.jpg' },
}
// Upright phones get tall versions of the same photo (sky and road added above and below the untouched shop).
const IMG_PHONE = {
  day: { webp: '/images/storefront-day-phone.webp', jpg: '/images/storefront-day-phone.jpg' },
  night: { webp: '/images/storefront-night-phone.webp', jpg: '/images/storefront-night-phone.jpg' },
}
const ASPECT = 3840 / 2161, ASPECT_PHONE = 1290 / 3000
// Where the round lit sign sits in each image: centre as % of width/height, radius as % of width.
const SIGN = { x: 50.5, y: 19.4, r: 8.4 }, SIGN_PHONE = { x: 50.93, y: 36.24, r: 15.63 }
const PHONE_QUERY = '(orientation: portrait) and (max-width: 820px)'
// Timeline after loading finishes (seconds): sign lights up, storefront fades in, then blur + title.
const T = { sign: 0, reveal: 1.0, title: 2.0 }
const PHASES = ['loading', 'sign', 'reveal', 'title']

// always open at the top (no restored scroll or #section jump), so every visit starts with the intro
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
if (location.hash) history.replaceState(null, '', location.pathname + location.search)
window.scrollTo(0, 0)

// Free-shingara promo on the message sign: shows for one week, then the sign goes back to its usual line by itself.
const PROMO_END = new Date('2026-12-24T00:00:00+06:00') // end of 23 Dec, Dhaka time
const promoOn = Date.now() < PROMO_END.getTime()

const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

// Day/night: the visitor's own choice (remembered), otherwise their system setting.
function useNight() {
  const saved = () => localStorage.getItem('theme')
  const [night, setNight] = useState(() => (saved() ? saved() === 'night' : darkQuery().matches))
  useEffect(() => {
    const q = darkQuery()
    const onChange = (e) => !saved() && setNight(e.matches)
    q.addEventListener('change', onChange)
    return () => q.removeEventListener('change', onChange)
  }, [])
  const toggle = () => setNight((n) => { localStorage.setItem('theme', n ? 'day' : 'night'); return !n })
  return [night, toggle]
}

// Everything else the page shows, fetched and decoded behind the loader so nothing pops in later.
const EXTRAS = ['cha', 'snacks', 'pitha', 'combo', 'thanda'].map((f) => `/images/food/${f}.webp`)
  .concat('/images/about/julia.webp', '/images/logo-256.png')
const FONTS = [['700 1em Atma', 'রসিক'], ['800 1em "Baloo Da 2"', 'CAFÉ'], ['700 1em "Baloo Da 2"', 'মেনু Menu']]

// Real loading progress: the storefront image (70%), the other pictures (20%) and the fonts (10%).
function useLoad(src, other) {
  const [pct, setPct] = useState(0)
  useEffect(() => {
    let live = true, img = 0, fonts = 0, extras = 0
    const report = () => live && setPct(Math.round(img * 70 + extras * 20 + fonts * 10))
    // fonts are only fetched when used, so ask for them now
    Promise.all(FONTS.map(([f, t]) => document.fonts.load(f, t))).catch(() => {}).then(() => { fonts = 1; report() })
    const list = EXTRAS.concat(other)
    let done = 0
    list.forEach((s) => { const i = new Image(); i.src = s; i.decode().catch(() => {}).then(() => { extras = ++done / list.length; report() }) })
    // a slow extra picture or font never holds the site back for more than 8 seconds
    const t = setTimeout(() => { extras = fonts = 1; report() }, 8000)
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
    return () => { live = false; clearTimeout(t) }
  }, [src, other])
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
  // everything plays in full for every visitor, even if their computer is set to "reduce motion"
  const reduce = false
  const [night, toggleNight] = useNight()
  const [phone] = useState(() => matchMedia(PHONE_QUERY).matches) // picked once at load so the intro never swaps pictures midway
  const IMGS = phone ? IMG_PHONE : IMG, SIGNP = phone ? SIGN_PHONE : SIGN
  const [firstSrc] = useState(() => (night ? IMGS.night : IMGS.day).webp) // the loader waits for the first picture only
  const [otherSrc] = useState(() => (night ? IMGS.day : IMGS.night).webp) // the other theme too, so the toggle never flashes
  const pct = useLoad(firstSrc, otherSrc)
  const [phase, setPhase] = useState('loading')
  const [poured, setPoured] = useState(false)
  const loaded = pct >= 100 && (poured || reduce) // the chai pull finishes its last pour before the intro starts

  useEffect(() => {
    if (!loaded) return
    if (reduce) { setPhase('title'); return }
    const at = (p, s) => setTimeout(() => setPhase(p), 450 + s * 1000) // let the full glass settle first
    const timers = [at('sign', T.sign), at('reveal', T.reveal), at('title', T.title)]
    return () => timers.forEach(clearTimeout)
  }, [loaded, reduce])

  // the page only scrolls once the intro is done; the title drifts up and fades as you scroll
  useEffect(() => { document.body.style.overflow = phase === 'title' ? '' : 'hidden' }, [phase])
  const { scrollY } = useScroll()
  const titleFade = useTransform(scrollY, [0, 400], [1, 0])

  // springy -1..1 values that the layers follow at different depths: the mouse on computers, the phone's tilt on phones
  const mx = useSpring(0, { stiffness: 45, damping: 22 }), my = useSpring(0, { stiffness: 45, damping: 22 })
  const SX = 0.38, SY = 0.5 // how far things move: kept small, sideways smallest
  useEffect(() => {
    if (matchMedia('(pointer: fine)').matches) {
      const move = (e) => { mx.set(((e.clientX / innerWidth) * 2 - 1) * SX); my.set(((e.clientY / innerHeight) * 2 - 1) * SY) }
      addEventListener('pointermove', move)
      return () => removeEventListener('pointermove', move)
    }
    if (!('DeviceOrientationEvent' in window)) return
    const clamp = (v) => Math.max(-1, Math.min(1, v))
    let base = null // the way the phone is held when we start counts as "centre"
    const tilt = (e) => {
      if (e.beta == null) return
      base ??= { b: e.beta, g: e.gamma }
      base.b += (e.beta - base.b) * 0.01; base.g += (e.gamma - base.g) * 0.01 // slowly re-centre if they change how they hold it
      mx.set(clamp((e.gamma - base.g) / 25) * SX); my.set(clamp((e.beta - base.b) / 25) * SY)
    }
    addEventListener('deviceorientation', tilt) // Android sends tilt straight away
    // iPhones only send it after a tap and a yes, so ask on the first tap
    const ask = () => DeviceOrientationEvent.requestPermission?.().catch(() => {})
    addEventListener('touchend', ask, { once: true })
    return () => { removeEventListener('deviceorientation', tilt); removeEventListener('touchend', ask) }
  }, [])
  // Safari redraws the big blurred storefront on every move, which made it lag; there the background stays still
  const [safari] = useState(() => matchMedia('(pointer: fine)').matches && /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent)) // Mac Safari only; iPhones keep the tilt
  const bgX = useTransform(mx, (v) => (safari ? 0 : v * -12)), bgY = useTransform(my, (v) => (safari ? 0 : v * -8))
  const titleX = useTransform(mx, (v) => v * 18), titleY = useTransform(my, (v) => v * 12)
  const titleRY = useTransform(mx, (v) => v * 8), titleRX = useTransform(my, (v) => v * -6)

  // top-left nav: smooth scroll to each part, highlight the one on screen
  const NAV = [['home', 'Home'], ['menu', 'Menu'], ['about', 'About Us'], ['visit', 'Visit']]
  const [active, setActive] = useState('home')
  useEffect(() => {
    if (phase !== 'title') return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [phase])
  const go = (e, id) => {
    e.preventDefault()
    document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    history.replaceState(null, '', id === 'home' ? location.pathname : '#' + id)
  }

  const after = (p) => PHASES.indexOf(phase) >= PHASES.indexOf(p)
  const signMask = `radial-gradient(circle calc(var(--w) * ${SIGNP.r / 100}) at ${SIGNP.x}% ${SIGNP.y}%, #000 92%, transparent 100%)`
  const titled = phase === 'title'

  // phones: tuck the nav away while scrolling down so it never sits on the text; bring it back on any scroll up
  const [navHidden, setNavHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const on = () => { const y = window.scrollY; if (Math.abs(y - last) > 6) { setNavHidden(y > last && y > 120 && innerWidth < 700); last = y } }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  return (
    <div className={night ? 'night' : 'day'}>
    <div className={after('reveal') ? 'home revealed' : 'home'}>
      {/* the storefront: a box at the image's shape that covers the screen, centred on the shop */}
      <div className={phone ? 'scene phone' : 'scene'} style={{ '--aspect': phone ? ASPECT_PHONE : ASPECT }}>
        <motion.div
          className="scene-inner"
          style={{ x: bgX, y: bgY }}
          initial={false}
          animate={{ filter: titled ? `blur(10px) brightness(${night ? 0.55 : 0.8})` : 'blur(0px) brightness(1)', scale: titled ? 1.04 : 1 }}
          transition={{ duration: reduce ? 0 : 0.7, ease: 'easeInOut' }}
        >
          {['day', 'night'].map((mode) => {
            const on = (mode === 'night') === night
            // the other picture is only fetched once the intro is done, so the toggle can crossfade to it
            if (!on && !titled) return null
            return (
              <motion.div key={mode} className="layer" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.9, ease: 'easeInOut' }}>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: after('reveal') ? 1 : 0 }} transition={{ duration: reduce ? 0 : 1.0, ease: 'easeOut' }}>
                  <Storefront src={IMGS[mode]} className="art" />
                </motion.div>
                {/* the sign alone, lit first */}
                <motion.div
                  className="sign-only"
                  style={{ WebkitMaskImage: signMask, maskImage: signMask }}
                  initial={{ opacity: 0 }}
                  animate={after('sign') ? { opacity: reduce ? 1 : [0, 0.7, 0.15, 0.9, 0.4, 1] } : { opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.9, times: [0, 0.15, 0.3, 0.5, 0.65, 1] }}
                >
                  <Storefront src={IMGS[mode]} className={`art ${mode === 'night' ? 'sign-glow' : ''}`} />
                </motion.div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>


      {/* loading screen: the logo fills up from the bottom */}
      <AnimatePresence>
        {phase === 'loading' && (
          <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.5 }} role="progressbar" aria-label="Loading" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <ChaLoader pct={reduce ? 100 : pct} onDone={() => setPoured(true)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>

    {titled && (
      <main className="page">
        <motion.h1 className="title" id="home"
          initial={{ opacity: 0, y: reduce ? 0 : 24, scale: reduce ? 1 : 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.3, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <motion.span style={{ opacity: titleFade, x: titleX, y: titleY, rotateX: titleRX, rotateY: titleRY }} className="title-inner">
            <span className="bn" lang="bn" aria-hidden="true">রসিক</span>
            <span className="en" aria-hidden="true">CAFÉ</span>
            <span className="sr-only">Roshik Cafe</span>
          </motion.span>
        </motion.h1>
        <motion.div className="teaser" lang="bn" initial={{ opacity: 0, scale: 0.9, rotate: -2 }} whileInView={{ opacity: 1, scale: 1, rotate: -2 }}
          viewport={{ once: true, margin: '-15% 0px' }} transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
          {promoOn && (
            <p className="promo"><span className="promo-tag" lang="en">⚡ LIMITED TIME OFFER! ⚡</span>
              <span className="promo-en" lang="en">Get a free off-menu item: Shingara!</span>
              <span className="promo-big">মোমো (৫ পিস) + যেকোনো চা = একটি শিঙাড়া একদম ফ্রি!!! 🥟☕</span>
              শুধু এই সপ্তাহেই! দেরি না করে আজই চলে আসুন রসিকে! 🔥</p>
          )}
          <p>{promoOn ? 'আরো মজার মজার' : 'মজার মজার'} সারপ্রাইজ আর ডিল পেতে আমাদের ওয়েবসাইটে চোখ রাখুন <span aria-hidden="true">👀</span></p>
        </motion.div>
        <Menu mx={mx} my={my} />
        <About mx={mx} my={my} />
        <footer className="site-footer">
          <p>Site built and maintained by Hamim Niloy</p>
          <p>© {new Date().getFullYear()} Roshik Café. All rights reserved.</p>
          <p className="credit">Photos: patishapta by <a href="https://commons.wikimedia.org/wiki/File:Patishapta_with_kheer_-_Berhampore_01.jpg" target="_blank" rel="noreferrer">Random4556</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>); other food photos via Unsplash.</p>
        </footer>
      </main>
    )}

      {titled && (
        <motion.nav className={navHidden ? 'site-nav tucked' : 'site-nav'} aria-label="Main" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 1 }}>
          {NAV.map(([id, label]) => (
            <a key={id} href={'#' + id} onClick={(e) => go(e, id)} aria-current={active === id ? 'true' : undefined}>{label}</a>
          ))}
        </motion.nav>
      )}

      {titled && (
        <motion.button
          className="theme-toggle"
          onClick={toggleNight}
          aria-label={night ? 'Switch to day' : 'Switch to night'}
          title={night ? 'Day' : 'Night'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 1 }}
        >
          {night ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>
          )}
        </motion.button>
      )}

    </div>
  )
}
