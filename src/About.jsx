import { motion, useReducedMotion } from 'framer-motion'

// Placeholder About section: story, address, hours and map come next.
export default function About() {
  const reduce = useReducedMotion()
  return (
    <motion.section id="about" className="about" aria-labelledby="about-title"
      initial={{ opacity: 0, y: reduce ? 0 : 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: reduce ? 0 : 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
      <h2 id="about-title"><span lang="bn">আমাদের কথা</span><small>About Us</small></h2>
      <p>[Our story goes here.]</p>
      <dl>
        <div><dt>Address</dt><dd>[Address]</dd></div>
        <div><dt>Hours</dt><dd>[Opening hours]</dd></div>
      </dl>
      <div className="map-slot">[Map]</div>
    </motion.section>
  )
}
