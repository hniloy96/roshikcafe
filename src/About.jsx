import { motion, useReducedMotion, useTransform } from 'framer-motion'

// Where the map points. Put the café's address or a Google Maps place name here; empty shows a placeholder.
// The address shown above the map (placeholder for now).
export const ADDRESS = 'House: 19 Road: 3, Dhaka 1229, Bangladesh'
// Opening hours, top to bottom as shown.
export const HOURS = [
  ['Saturday', '12.30 PM – 11.30 PM'], ['Sunday', '12.30 PM – 11.30 PM'], ['Monday', '12.30 PM – 11.30 PM'],
  ['Tuesday', '12.30 PM – 11.30 PM'], ['Wednesday', '12.30 PM – 11.30 PM'], ['Thursday', '12.30 PM – 11.30 PM'],
  ['Friday', '3.30 PM – 12.00 AM'],
]
export const MAP_PLACE = '23.829250,90.417639' // 23°49'45.3"N 90°25'03.5"E

// Julia's words, exactly as written. One string per paragraph.
const STORY = [
  'সবারই বোধহয় একটা প্যাশন প্রজেক্ট, একটা স্বপ্ন থাকে। দুই সন্তানকে বড় করতে করতে, সংসার আর পরিবারের যত্ন নিতে নিতে কখন যে জীবনের এতগুলো বছর পেরিয়ে গেল, টেরই পাইনি। সবার জন্য সময় বের করতে গিয়ে নিজের সেই ছোট্ট স্বপ্নটার জন্য আর সময় করে ওঠা হয়নি।',
  'রসিক ক্যাফে আমার সেই বহুদিনের স্বপ্ন।',
  'আমার ইচ্ছে, সারাদিনের ব্যস্ততা শেষে, অফিস কিংবা স্কুল-কলেজ ছুটির পর মানুষ এখানে আসুক। বন্ধুদের সঙ্গে আড্ডা দিক, হাসুক, গল্প করুক। এক কাপ চা আর পছন্দের কিছু খাবারের সঙ্গে তৈরি হোক এমন কিছু মুহূর্ত, যার মূল্য হয়তো আজ কেউ বুঝবে না।',
  'কিন্তু অনেক বছর পর, জীবনের কোনো এক ব্যস্ত দিনে, হঠাৎ পুরোনো বন্ধুদের কথা মনে পড়লে কেউ হয়তো হেসে বলবে, “মনে আছে, রসিকে বসে কত আড্ডা দিতাম?”',
  'কারও ফেলে আসা সুন্দর দিনগুলোর স্মৃতিতে আমার এই ছোট্ট ক্যাফেটাও একটু জায়গা করে নেবে—এর চেয়ে বড় প্রাপ্তি আমার আর কী হতে পারে?',
]
const SIGNATURE = '— জুলিয়া আমিন'

// one layer of the photo collage; depth = how far it drifts with the mouse
function Layer({ mx, my, depth, name, children, delay = 0 }) {
  const reduce = useReducedMotion()
  const x = useTransform(mx, (v) => v * depth), y = useTransform(my, (v) => v * depth * 0.7)
  return (
    <motion.div className={`clayer clayer-${name}`} style={{ x, y }}
      initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 140, damping: 16, delay: reduce ? 0 : delay }}>
      {children}
    </motion.div>
  )
}

const Glass = () => (
  <svg viewBox="-40 -75 80 120" aria-hidden="true">
    <path d="M-10,-50 c-6,-8 6,-12 0,-22 M6,-50 c-6,-8 6,-12 0,-22" className="c-steam" />
    <clipPath id="about-glass"><path d="M-30,-40 L30,-40 L23,40 L-23,40 Z" /></clipPath>
    <rect x="-40" y="-14" width="80" height="60" fill="#c98b4e" clipPath="url(#about-glass)" />
    <rect x="-40" y="-16" width="80" height="5" fill="#ecd0a0" clipPath="url(#about-glass)" />
    <path d="M-30,-40 L30,-40 L23,40 L-23,40 Z" className="c-glass" />
    {[-18, -9, 0, 9, 18].map((x) => <path key={x} d={`M${x},-36 L${x * 0.77},37`} className="c-flute" />)}
  </svg>
)
const Leaf = () => (
  <svg viewBox="0 0 80 40" aria-hidden="true">
    <path d="M2,20 C20,2 52,0 78,20 C52,40 20,38 2,20Z" className="c-leaf" />
    <path d="M4,20 C30,18 50,18 76,20" className="c-vein" />
  </svg>
)

export default function About({ mx, my }) {
  const reduce = useReducedMotion()
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Dhaka' })
  return (
    <>
    <section id="about" className="about" aria-labelledby="about-title">
      <motion.div className="about-card"
        initial={{ opacity: 0, y: reduce ? 0 : 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: reduce ? 0 : 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
        <h2 id="about-title">About Us</h2>
        <div className="story" lang="bn">
          {STORY.map((p, i) => <p key={i} className={i === 1 ? 'lead' : undefined}>{p}</p>)}
          <p className="signature">{SIGNATURE}</p>
        </div>
      </motion.div>
      <div className="about-collage">
        <Layer mx={mx} my={my} depth={-10} name="tealeaves">
          {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
        </Layer>
        <Layer mx={mx} my={my} depth={10} name="note" delay={0.3}>
          <span>Cha, Adda<br />&amp; Good Food</span>
        </Layer>
        <Layer mx={mx} my={my} depth={18} name="photo" delay={0.1}>
          <figure className="polaroid big">
            <img src="/images/about/julia.webp" alt="Julia Amin, who started Roshik Cafe, sipping milk tea from a small glass" width="720" height="900" decoding="async" />
            <figcaption>Julia Amin</figcaption>
          </figure>
        </Layer>
        <Layer mx={mx} my={my} depth={30} name="leaf" delay={0.45}><Leaf /></Layer>
        <Layer mx={mx} my={my} depth={38} name="glass" delay={0.55}><Glass /></Layer>
        <Layer mx={mx} my={my} depth={26} name="badge" delay={0.65}>
          <img src="/images/logo-256.png" alt="" width="256" height="256" />
        </Layer>
      </div>

    </section>

    <motion.section id="visit" className="visit" aria-labelledby="visit-title"
      initial={{ opacity: 0, y: reduce ? 0 : 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: reduce ? 0 : 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
      <h2 id="visit-title">Come Visit Us</h2>
      <div className="visit-grid">
        <div>
          <p className="address"><span aria-hidden="true">📍</span> {ADDRESS}</p>
          <h3>Opening Hours</h3>
          <table className="hours">
            <tbody>
              {HOURS.map(([day, time]) => (
                <tr key={day} className={day === today ? 'today' : undefined}><th scope="row">{day}</th><td>{time}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
          <div className="map">
            {MAP_PLACE ? (
              <>
                <iframe title="Roshik Cafe on the map" src={`https://maps.google.com/maps?q=${encodeURIComponent(MAP_PLACE)}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                  onLoad={(e) => e.currentTarget.classList.add('ready')} />
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_PLACE)}`} target="_blank" rel="noreferrer">📍 Open in Google Maps</a>
              </>
            ) : (
              <div className="map-slot">Map coming soon</div>
            )}
          </div>
        </div>
        <p className="credit">Patishapta photo: <a href="https://commons.wikimedia.org/wiki/File:Patishapta_with_kheer_-_Berhampore_01.jpg" target="_blank" rel="noreferrer">Random4556</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>
    </motion.section>
    </>
  )
}
