import { motion, useReducedMotion } from 'framer-motion'

// Placeholder menu: swap in the real items and prices.
const MENU = [
  { name: 'Coffee', items: ['Espresso', 'Cappuccino', 'Cafe Latte', 'Iced Coffee'] },
  { name: 'Tea & More', items: ['Masala Chai', 'Green Tea', 'Hot Chocolate', 'Fresh Lemonade'] },
  { name: 'Bakes', items: ['Croissant', 'Banana Bread', 'Chocolate Cake', 'Cookie of the Day'] },
  { name: 'Bites', items: ['Grilled Sandwich', 'Chicken Wrap', 'Soup of the Day', 'Fries'] },
]

export default function Menu() {
  const reduce = useReducedMotion()
  const rise = (i = 0) => ({
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10% 0px' },
    transition: { duration: reduce ? 0 : 0.6, delay: reduce ? 0 : i * 0.06, ease: [0.2, 0.7, 0.2, 1] },
  })
  return (
    <section className="menu" id="menu" aria-labelledby="menu-title">
      <motion.h2 id="menu-title" {...rise()}>Menu</motion.h2>
      <div className="menu-grid">
        {MENU.map((sec) => (
          <motion.div className="menu-card" key={sec.name} {...rise()}>
            <h3>{sec.name}</h3>
            <ul>
              {sec.items.map((item, i) => (
                <motion.li key={item} {...rise(i)}>
                  <span className="item">{item}</span>
                  <span className="dots" aria-hidden="true" />
                  <span className="price">৳ —</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
