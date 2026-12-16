// Everything the storefront scene needs, in one place. Swap images here when the final art is ready.
// Positions are percentages of the scene image (0-100), so they stay right at any screen size.
export default {
  // Width / height of the scene images. Day and night art must share it (and the camera angle).
  aspect: 1024 / 768,

  // Stand-ins: both are the real night photo. Replace with the ChatGPT day-fog and night-fog renders.
  day: '/images/storefront.jpg',
  night: '/images/storefront.jpg',
  // shortcut: fakes daylight from the night photo; set to 'none' once `day` is a real daytime image.
  dayFilter: 'brightness(1.55) saturate(.75) contrast(.85) sepia(.15)',

  // Transparent PNG made from Assets/logo.jpg (full size: /images/logo.png).
  logo: '/images/logo-256.png',

  // The glowing sign above the shop: left/top of its centre point, and its width.
  sign: { x: 53, y: 27, width: 34 },

  // Clickable walls. `page` is the plain page whose <main> is shown on the wall (and the no-JS link).
  // x/y/w/h place the hotspot on the storefront art. Menu = the yellow corridor entrance on the left, About = the painted
  // nook on the right. Re-check these against the final art.
  // `closeup` is the real photo shown once the camera arrives: keep these as the untouched originals.
  walls: {
    menu: { label: 'Menu', page: '/menu.html', closeup: '/images/hall.jpg', x: 4, y: 38, w: 19, h: 42 },
    about: { label: 'About us', page: '/about.html', closeup: '/images/about.jpg', x: 56, y: 44, w: 24, h: 30 },
  },

  // How far the camera pushes in when a wall is clicked.
  zoom: 2.4,
}
