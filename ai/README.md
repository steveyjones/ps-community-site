# PositiveSigns.ai site

Code for positivesigns.ai (GHL location "PositiveSigns.AI", website "Positivesigns.ai").
Same method as the main site: GitHub Pages serves these files and one GHL Custom Code element loads them.

- `loader.js` – loads `site.css`, `partials/header.html`, `pages/<page>.html`, `partials/footer.html`
- Pages: `home`, `solutions`, `products`, `compliance`, `faq`, `contact`
- GHL snippet: see `ghl-snippet.html` (set `data-page`). GHL page paths should be `/`, `/solutions`, `/products`, `/compliance`, `/faq`, `/contact`.
- Local preview: serve the repo and open `ai/index.html?page=home`.
- Contact form: create a GHL form, then put its id in `data-psai-form` in `pages/contact.html`.
- Colours: brand green #3AAA35 is decoration only on white; text and buttons use #23781f (5.6:1).
