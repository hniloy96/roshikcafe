# Roshik Cafe website

Simple static site for **roshikcafe.com**: plain HTML + CSS, no build step.

```
index.html   Home
menu.html    Menu
about.html   About Us + map
css/style.css
images/      photos and logo (see images/README.md)
CNAME        custom domain for GitHub Pages
```

## Preview locally
Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.

## Placeholders to fill in
Search for `[` in the HTML files: address, hours, phone, tagline, story, menu items and prices.
Image slots are the striped boxes (`<div class="img-slot">`); swap each for an `<img>` once photos are in `images/`.
The map on About Us uses a search for "Roshik Cafe"; replace its `src` with the real Google Maps embed link.

## Hosting (GitHub Pages)
1. Repo Settings > Pages > Source: deploy from branch `main`, folder `/ (root)`.
2. At the domain registrar, point `roshikcafe.com` to GitHub Pages:
   A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`,
   and a CNAME for `www` to `<username>.github.io`.
3. Tick "Enforce HTTPS" once the certificate is issued.
