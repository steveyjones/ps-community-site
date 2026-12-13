# Positive Signs Community website

The main site for Positive Signs Community CIC (positivesigns.community), built from Rich's
2027 redevelopment brief. The pages live here; GoHighLevel only holds a two-line snippet that
loads them, so a push to `main` updates the live GHL page with no edits in GHL.

## How it reaches GHL

1. GitHub Pages serves this repo at `https://steveyjones.github.io/ps-community-site/`.
2. Each GHL page has one Custom Code element containing `ghl-snippet.html`, with `data-page`
   set to the file name in `pages/` (for example `home`).
3. `loader.js` loads `site.css`, Montserrat, `partials/header.html`, the page, and
   `partials/footer.html` into that element. Files are revalidated on every load, so changes
   show within a minute or two of a push (GitHub Pages build time).

Page title, meta description, favicon and the URL slug stay in GHL page settings.

## Files

| Path | What it is |
| --- | --- |
| `pages/*.html` | One file per page; content only |
| `partials/header.html`, `partials/footer.html` | Shared header (nav) and footer |
| `site.css` | All styles, scoped under `.psc` so GHL styles don't clash |
| `loader.js` | Loads everything into the GHL page; mobile menu, BSL video slots |
| `index.html` | Local / GitHub Pages preview |

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## BSL video

Any element with `data-psc-video="YOUTUBE_ID"` becomes a captioned, privacy-enhanced YouTube
embed. The homepage hero slot is empty until a BSL welcome video exists.

## Accessibility (WCAG 2.2 AA)

- Skip link, landmarks, one `h1` per page, labelled sections.
- Visible focus ring on every link and button; targets at least 44px.
- Colour pairs checked: body `#3a4350` on white 9.6:1; orange text/buttons `#c2410c`
  with white 5.2:1; brand orange `#fe6c02` is used only for decoration (it is 2.9:1 on white).
- Mobile menu is a real button with `aria-expanded`; Escape closes it.
- Motion turned off for `prefers-reduced-motion`.

## Adding a page

1. Add `pages/<name>.html`.
2. In GHL, create the page, add a full-width Custom Code element with the snippet and
   `data-page="<name>"`.
3. Update the nav link in `partials/header.html` from `/#section` to the new page's path.
