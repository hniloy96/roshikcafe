import { useEffect, useState } from 'react'
import { COMBOS, SECTIONS } from './menuData.js'

// The live menu and promotions, straight from the Roshik admin. If the café's system can't be reached,
// the page falls back to the copy in menuData.js.
const API = import.meta.env.VITE_SITE_API ?? 'https://api.roshikcafe.com/api/site'
const TONES = ['blue', 'purple', 'green', 'red']

// "Steamed Chicken Momo (5 pcs)" → the name, and "5 pcs" on its little pill
const split = (name) => { const m = name.match(/^(.+?)\s*\(([^()]+)\)$/); return m ? { name: m[1], qty: m[2] } : { name } }

export function shape(data) {
  const sections = data.sections.map((s, i) => {
    // the four posters we designed keep their colour, photo and hand-picked title; a new category gets a plain one
    const own = SECTIONS.find((o) => o.key === s.id)
    return {
      id: own?.id ?? `more-${s.id}`, tone: own?.tone ?? TONES[i % 4], photo: own?.photo, caption: own?.caption,
      en: s.en, bn: own?.en === s.en ? own.bn : s.bn,
      items: s.items.map((it) => ({ id: it.id, ...split(it.en), price: [...new Set(it.prices)].join(' / ') })),
    }
  })
  const combos = data.combos.map((c) => ({
    id: c.id, name: c.en, price: c.price, save: c.save,
    what: c.parts.map((p) => (p.quantity > 1 ? `${p.quantity} × ` : '') + p.en).join(' + '),
  }))
  return { sections, combos, promotions: data.promotions }
}

const FALLBACK = { sections: SECTIONS, combos: COMBOS, promotions: [] }
export function useSite() {
  const [site, setSite] = useState(FALLBACK)
  useEffect(() => {
    let live = true
    // no-store: Cloudflare tells browsers to keep answers for hours, and a price change should show on the next visit
    fetch(API, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d) => live && setSite(shape(d)))
      .catch(() => { /* keep the copy that came with the page */ })
    return () => { live = false }
  }, [])
  return site
}
