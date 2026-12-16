import { motion, useReducedMotion } from 'framer-motion'
import { COMBOS, NOTES, SECTIONS } from './menuData.js'

// The menu, styled like the hand-painted signs on the café wall: tilted posters and ticket combos.
const TILT = [-1.6, 1.2, -0.8]

export default function Menu() {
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
        <h2 id="menu-title"><span lang="bn">মেনু</span> <span className="sr-only">Menu</span></h2>
        <p className="tagline">Cha, Adda &amp; Good Food</p>
        <motion.div className="sticker" initial={{ scale: reduce ? 1 : 0, rotate: -30 }} whileInView={{ scale: 1, rotate: -12 }}
          viewport={{ once: true }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: reduce ? 0 : 0.3 }}>
          <small>Milk Tea</small><b>৳{SECTIONS[0].items[0].price}</b>
        </motion.div>
      </motion.header>

      <nav className="menu-jump" aria-label="Menu sections">
        {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`}>{s.en}</a>)}
        <a href="#combos">Combos</a>
      </nav>

      <div className="posters">
        {SECTIONS.map((s, i) => (
          <motion.article key={s.id} id={s.id} className={`poster ${s.tone}`} style={{ '--tilt': `${TILT[i % TILT.length]}deg` }} {...inView(i * 0.08, 40)}>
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
        ))}
      </div>

      <motion.h3 id="combos" className="combos-title" {...inView()}><span lang="bn">কম্বো</span> <small>Combos</small></motion.h3>
      <div className="combos">
        {COMBOS.map((c, i) => (
          <motion.article key={c.name} className="ticket" {...inView((i % 3) * 0.07)}>
            <h4>{c.name}</h4>
            <p>{c.what}</p>
            <div className="ticket-price"><small>৳</small>{c.price}</div>
            <span className="save">Save<br /><b>৳{c.save}</b></span>
          </motion.article>
        ))}
      </div>

      <p className="menu-notes">{NOTES.join('  •  ')}</p>
    </section>
  )
}
