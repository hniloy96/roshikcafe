// Everything the storefront scene needs, in one place. Swap images here when the final art is ready.
// Positions are percentages of the scene image (0-100), so they stay right at any screen size.
export default {
  // Width / height of the scene images. Day and night art must share it (and the camera angle).
  aspect: 1672 / 802,

  // ChatGPT renders, trimmed so they line up exactly (Assets/crops). Day has the Bengali writing
  // patched in from the night render. Fog is added in code on top.
  day: '/images/scene-day.jpg',
  night: '/images/scene-night.jpg',
  dayFilter: 'none',

  // Transparent PNG made from Assets/logo.jpg (full size: /images/logo.png).
  logo: '/images/logo-256.png',

  // The glowing sign above the shop: left/top of its centre point, and its width.
  sign: { x: 50, y: 9, width: 26 },

  // Clickable walls. `page` is the plain page whose <main> is shown on the wall (and the no-JS link).
  // x/y/w/h place the hotspot on the storefront art. Menu = the yellow corridor entrance on the left, About = the painted
  // wall in the right-hand opening.
  // `closeup` is the real photo shown once the camera arrives: keep these as the untouched originals.
  walls: {
    menu: { label: 'Menu', page: '/menu.html', closeup: '/images/hall.jpg', x: 2.5, y: 22, w: 18, h: 70 },
    about: { label: 'About us', page: '/about.html', closeup: '/images/about.jpg', x: 63.5, y: 27.5, w: 32, h: 58 },
  },

  // How far the camera pushes in when a wall is clicked. Kept small so the storefront art is never
  // stretched; the full-size close-up photo fades in during the move instead.
  zoom: 1.4,
}
