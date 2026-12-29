import { motion, useTransform } from 'framer-motion'
import { COMBO_PHOTO, NOTES } from './menuData.js'

// The menu, styled like the hand-painted signs on the café wall: tilted posters and ticket combos.
// mx / my: mouse position (-1..1, springy) from App; each layer moves by its own depth for a gentle parallax.
const TILT = [-1.6, 1.2, -0.8]
// Vines: a main stem, thin curling tendrils, and leaves of a few sizes in two greens that unfurl and then sway.
const LEAF = 'M0,0 C6,-7 16,-9 28,0 C16,8 6,7 0,0Z'   // pointed leaf, base at 0,0
const VEIN = 'M1.5,0 C10,-.6 18,-.4 26,0'
const VINES = {
  head: {
    box: '0 0 240 90', d: 'M238,48 C214,22 186,64 152,46 C120,29 96,58 66,44 C44,34 26,54 6,40',
    tendrils: ['M152,46 c6,-10 18,-12 20,-4 c1,5 -5,7 -7,3', 'M66,44 c-4,12 -16,16 -20,9 c-2,-5 3,-8 6,-5'],
    leaves: [[218, 32, -55, 1], [194, 56, 40, 0.8], [170, 40, -30, 1.05], [136, 40, 30, 0.75], [112, 44, -60, 1], [88, 50, 35, 0.85], [58, 42, -40, 0.95], [34, 46, 25, 0.75], [14, 40, -45, 0.9]],
  },
  side: {
    box: '0 0 60 600', d: 'M30,0 C54,50 8,110 30,170 C50,226 10,290 30,350 C48,404 10,468 30,530 C38,556 32,580 30,600',
    tendrils: ['M30,170 c14,6 18,20 9,24 c-6,2 -8,-5 -4,-7', 'M30,350 c-14,8 -16,22 -7,25 c5,1 7,-5 3,-7', 'M30,530 c13,4 17,17 9,21'],
    leaves: [[42, 40, 30, 0.9], [18, 96, 150, 1], [40, 142, 15, 0.8], [16, 206, 165, 1.05], [43, 262, 25, 0.9], [15, 318, 150, 0.85], [41, 384, 20, 1], [17, 444, 160, 0.9], [42, 496, 30, 0.8], [18, 566, 155, 0.95]],
  },
}
function Vine({ kind, className, mx }) {
  const reduce = false // the full animation plays for everyone
  const sway = useTransform(mx, (v) => v * 2.5)
  const v = VINES[kind], draw = reduce ? 0 : 1.6
  return (
    <motion.svg className={`vine ${className}`} viewBox={v.box} aria-hidden="true" style={{ rotate: sway }}>
      <motion.path className="vine-stem" d={v.d} initial={{ pathLength: reduce ? 1 : 0 }} whileInView={{ pathLength: 1 }}
        viewport={{ once: true }} transition={{ duration: draw, ease: [0.4, 0, 0.2, 1] }} />
      {v.tendrils.map((d, i) => (
        <motion.path key={d} className="vine-tendril" d={d} initial={{ pathLength: reduce ? 1 : 0 }} whileInView={{ pathLength: 1 }}
          viewport={{ once: true }} transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : draw * (0.35 + i * 0.25) }} />
      ))}
      {v.leaves.map(([x, y, r, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
          <g className="sway" style={{ '--d': `${(i % 4) * -0.9}s` }}>
            <motion.g style={{ originX: 0, originY: 0.5 }} initial={{ scale: reduce ? 1 : 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 120, damping: 14, delay: reduce ? 0 : draw * (0.15 + (i / v.leaves.length) * 0.85) }}>
              <path className={`vine-leaf ${i % 3 === 1 ? 'light' : ''}`} d={LEAF} />
              <path className="vine-vein" d={VEIN} />
            </motion.g>
          </g>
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
  return <M className={className} style={{ ...style, x, y, rotateX, rotateY, willChange: 'transform' }} {...rest}>{children}</M>
}

// a taped-on polaroid photo that floats a little further forward than its poster
function Polaroid({ photo, caption, tilt, className, mx, my }) {
  const reduce = false // the full animation plays for everyone
  return (
    <Float mx={mx} my={my} depth={22} className={`polaroid-wrap ${className}`}>
      <motion.figure className="polaroid" style={{ '--tilt': `${tilt}deg` }}
        initial={{ opacity: 0, scale: reduce ? 1 : 0.6, rotate: reduce ? 0 : tilt * 3 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true }} transition={{ type: 'spring', stiffness: 160, damping: 14, delay: reduce ? 0 : 0.5 }}>
        <img src={photo} alt="" decoding="async" width="800" height="800" />
        <figcaption>{caption}</figcaption>
      </motion.figure>
    </Float>
  )
}
const PHOTO_TILT = [-7, -6, 5]

export default function Menu({ mx, my, sections, combos }) {
  const star = sections[0]?.items[0] // the first item on the menu, on the round sticker
  const reduce = false // the full animation plays for everyone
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
        {star && <Float mx={mx} my={my} depth={26} className="sticker-wrap">
          <motion.div className="sticker" initial={{ scale: reduce ? 1 : 0, rotate: -30 }} whileInView={{ scale: 1, rotate: -12 }}
            viewport={{ once: true }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: reduce ? 0 : 0.3 }}>
            <small>{star.name}</small><b>৳{star.price}</b>
          </motion.div>
        </Float>}
      </motion.header>

      <div className="posters">
        <Vine kind="side" className="vine-side left" mx={mx} />
        <Vine kind="side" className="vine-side right" mx={mx} />
        {sections.map((s, i) => (
          <Float key={s.id} mx={mx} my={my} depth={8 + i * 5} tilt={3} className={`poster-wrap pw-${s.id}`}>
            {s.photo && <Polaroid photo={s.photo} caption={s.caption} tilt={PHOTO_TILT[i % 3]} className="right" mx={mx} my={my} />}
            <motion.article id={s.id} className={`poster ${s.tone}`} style={{ '--tilt': `${TILT[i % TILT.length]}deg` }} {...inView(i * 0.08, 40)}>
              <h3><span lang="bn">{s.bn}</span><small>{s.en}</small></h3>
              <ul>
                {s.items.map((it) => (
                  <li key={it.id ?? it.name}>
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

      {combos.length > 0 && <div className="combos-head">
        <motion.h3 id="combos" className="combos-title" {...inView()}><span lang="bn">কম্বো</span> <small>Combos</small></motion.h3>
        <Polaroid {...COMBO_PHOTO} tilt={-7} className="combo-photo" mx={mx} my={my} />
      </div>}
      <div className="combos">
        {combos.map((c, i) => (
          <Float key={c.id ?? c.name} mx={mx} my={my} depth={6 + (i % 3) * 4} tilt={2}>
            <motion.article className="ticket" {...inView((i % 3) * 0.07)}>
              <h4>{c.name}</h4>
              <p>{c.what}</p>
              <div className="ticket-price"><small>৳</small>{c.price}</div>
              {c.save > 0 && <span className="save">Save<br /><b>৳{c.save}</b></span>}
            </motion.article>
          </Float>
        ))}
      </div>

      <p className="menu-notes">{NOTES.join('  •  ')}</p>
    </section>
  )
}
