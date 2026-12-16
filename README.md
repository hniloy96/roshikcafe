# Roshik Cafe website

**roshikcafe.com**: the home page is an interactive storefront (Vite + React + Framer Motion).
Click the left wall for the Menu and the right wall for About Us. Menu and About also exist as plain pages.

```
index.html             entry for the storefront scene
src/App.jsx            the scene: fog, parallax, day/night, glowing sign, wall zoom
src/scene.config.js    scene images, sign and wall positions: swap art here
src/scene.css          scene styles
public/menu.html       Menu (plain page; its <main> is also shown on the left wall)
public/about.html      About Us + map (also shown on the right wall)
public/css/style.css   shared page styles
public/images/         photos and logo
public/CNAME           custom domain
```

## Run locally
```
npm install
npm run dev
```
Then open the address it prints (usually http://localhost:5173).

## Placeholders to fill in
Search `public/*.html` for `[`: address, hours, phone, story, menu items and prices.
The map on About Us searches for "Roshik Cafe"; replace its `src` with the real Google Maps embed link.

## Hosting (GitHub Pages)
Pushing to `main` builds the site and deploys `dist/` (`.github/workflows/deploy.yml`).
1. Repo Settings > Pages > Source: **GitHub Actions**.
2. At the domain registrar, point `roshikcafe.com` to GitHub Pages:
   A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`,
   and a CNAME for `www` to `<username>.github.io`.
3. Tick "Enforce HTTPS" once the certificate is issued.
