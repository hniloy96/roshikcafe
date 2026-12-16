import { motion, useReducedMotion, useTransform } from 'framer-motion'
import { COMBO_PHOTO, COMBOS, NOTES, SECTIONS } from './menuData.js'

// The menu, styled like the hand-painted signs on the café wall: tilted posters and ticket combos.
// mx / my: mouse position (-1..1, springy) from App; each layer moves by its own depth for a gentle parallax.
const TILT = [-1.6, 1.2, -0.8]
const LEAF = 'M0,0 C5,-7 15,-8 22,0 C15,7 5,7 0,0Z'

// Line-art vine that draws itself in, then its leaves unfurl one by one.
const VINES = {
  head: { box: '0 0 240 90', d: 'M236,46 C205,14 172,76 134,46 S72,12 44,48 S12,70 4,42', leaves: [[206, 30, -50], [170, 62, 35], [134, 46, -25], [98, 26, -60], [72, 40, 25], [44, 48, -35], [20, 62, 45]] },
  side: { box: '0 0 60 600', d: 'M30,0 C58,60 2,120 30,180 S58,300 30,360 S2,480 30,600', leaves: [[44, 52, 25], [16, 118, 155], [45, 178, 20], [15, 245, 160], [45, 305, 25], [16, 372, 150], [44, 432, 20], [15, 500, 160], [44, 560, 30]] },
}
function Vine({ kind, className, mx }) {
  const reduce = useReducedMotion()
  const sway = useTransform(mx, (v) => v * 2.5)
  const v = VINES[kind]
  return (
    <motion.svg className={`vine ${className}`} viewBox={v.box} aria-hidden="true" style={{ rotate: sway }}>
      <motion.path className="vine-stem" d={v.d} initial={{ pathLength: reduce ? 1 : 0 }} whileInView={{ pathLength: 1 }}
        viewport={{ once: true }} transition={{ duration: reduce ? 0 : 1.8, ease: 'easeInOut' }} />
      {v.leaves.map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <motion.path className="vine-leaf" d={LEAF} style={{ originX: 0, originY: 0.5 }}
            initial={{ scale: reduce ? 1 : 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 180, damping: 12, delay: reduce ? 0 : 0.4 + (i / v.leaves.length) * 1.4 }} />
        </g>
      ))}
    </motion.svg>
  )
}

// a layer that drifts with the mouse; depth in px at the screen edge
function Float({ mx, my, depth, tilt = 0, as = 'div', className, style, children, ...rest }) {
  const x = useTransform(mx, (v) => v * depth), y = useTransform(my, (v) => v * depth * 0.6)
  const rotateY = useTransform(mx, (v) => v * tilt), rotateX = useTransform(my, (v) => -v * tilt)
  const M = motion[as]
  return <M className={className} style={{ ...style, x, y, rotateX, rotateY }} {...rest}>{children}</M>
}

// a taped-on polaroid photo that floats a little further forward than its poster
function Polaroid({ photo, caption, tilt, className, mx, my }) {
  const reduce = useReducedMotion()
  return (
    <Float mx={mx} my={my} depth={22} className={`polaroid-wrap ${className}`}>
      <motion.figure className="polaroid" style={{ '--tilt': `${tilt}deg` }}
        initial={{ opacity: 0, scale: reduce ? 1 : 0.6, rotate: reduce ? 0 : tilt * 3 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true }} transition={{ type: 'spring', stiffness: 160, damping: 14, delay: reduce ? 0 : 0.5 }}>
        <img src={photo} alt="" loading="lazy" width="800" height="800" />
        <figcaption>{caption}</figcaption>
      </motion.figure>
    </Float>
  )
}
const PHOTO_TILT = [7, -6, 5]

export default function Menu({ mx, my }) {
  const reduce = useReducedMotion()
  const inView = (delay = 0, y = 28) => ({
    initial: { opacity: 0, y: reduce ? 0 : y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-8% 0px' },
    transition: { duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: [0.2, 0.7, 0.2, 1] },
  })

  return (
    <section className="menu" id="menu" aria-labelledby="menu-title">
      <motion.header className="menu-head" {...inView()}>
        <Vine kind="head" className="vine-head left" mx={mx} />
        <Vine kind="head" className="vine-head right" mx={mx} />
        <Float mx={mx} my={my} depth={14} tilt={6}>
          <h2 id="menu-title"><span lang="bn">মেনু</span> <span className="sr-only">Menu</span></h2>
          <p className="tagline">Cha, Adda &amp; Good Food</p>
        </Float>
        <Float mx={mx} my={my} depth={26} className="sticker-wrap">
          <motion.div className="sticker" initial={{ scale: reduce ? 1 : 0, rotate: -30 }} whileInView={{ scale: 1, rotate: -12 }}
            viewport={{ once: true }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: reduce ? 0 : 0.3 }}>
            <small>Milk Tea</small><b>৳{SECTIONS[0].items[0].price}</b>
          </motion.div>
        </Float>
      </motion.header>

      <div className="posters">
        <Vine kind="side" className="vine-side left" mx={mx} />
        <Vine kind="side" className="vine-side right" mx={mx} />
        {SECTIONS.map((s, i) => (
          <Float key={s.id} mx={mx} my={my} depth={8 + i * 5} tilt={3} className="poster-wrap">
            {s.photo && <Polaroid photo={s.photo} caption={s.caption} tilt={PHOTO_TILT[i % 3]} className="right" mx={mx} my={my} />}
            <motion.article id={s.id} className={`poster ${s.tone}`} style={{ '--tilt': `${TILT[i % TILT.length]}deg` }} {...inView(i * 0.08, 40)}>
              <h3><span lang="bn">{s.bn}</span><small>{s.en}</small></h3>
              <ul>
                {s.items.map((it) => (
                  <li key={it.name}>
                    <span className="name">{it.name}{it.qty && <em>{it.qty}</em>}</span>
                    <span className="dots" aria-hidden="true" />
                    <span className="price"><small>৳</small>{it.price}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          </Float>
        ))}
      </div>

      <div className="combos-head">
        <motion.h3 id="combos" className="combos-title" {...inView()}><span lang="bn">কম্বো</span> <small>Combos</small></motion.h3>
        <Polaroid {...COMBO_PHOTO} tilt={-7} className="combo-photo" mx={mx} my={my} />
      </div>
      <div className="combos">
        {COMBOS.map((c, i) => (
          <Float key={c.name} mx={mx} my={my} depth={6 + (i % 3) * 4} tilt={2}>
            <motion.article className="ticket" {...inView((i % 3) * 0.07)}>
              <h4>{c.name}</h4>
              <p>{c.what}</p>
              <div className="ticket-price"><small>৳</small>{c.price}</div>
              <span className="save">Save<br /><b>৳{c.save}</b></span>
            </motion.article>
          </Float>
        ))}
      </div>

      <p className="menu-notes">{NOTES.join('  •  ')}</p>
    </section>
  )
}
