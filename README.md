# Roshik Cafe website

**roshikcafe.com**: one scrolling page (Vite + React + Framer Motion): a chai loader, the storefront intro,
then Menu, About Us and Come Visit Us.

```
index.html             entry page
src/App.jsx            loader, storefront intro, day/night, nav, page layout
src/ChaLoader.jsx      the chai-pour loading animation
src/Menu.jsx           menu posters, polaroid photos, combo tickets, vines
src/siteData.js        reads the live menu and promotions from the Roshik admin
src/menuData.js        poster colours and photos, plus a spare menu for when the admin can't be reached
src/About.jsx          About Us story, address, opening hours, map
src/home.css           all styles
public/images/         storefront photos (day/night, wide and phone), food and about photos, logo
public/CNAME           custom domain
```

## Run locally
```
npm install
npm run dev
```
Then open the address it prints (usually http://localhost:5173).

## Placeholders to fill in
Address, hours and map spot at the top of `src/About.jsx`.

## Hosting (GitHub Pages)
Pushing to `main` builds the site and deploys `dist/` (`.github/workflows/deploy.yml`).
1. Repo Settings > Pages > Source: **GitHub Actions**.
2. At the domain registrar, point `roshikcafe.com` to GitHub Pages:
   A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`,
   and a CNAME for `www` to `<username>.github.io`.
3. Tick "Enforce HTTPS" once the certificate is issued.
