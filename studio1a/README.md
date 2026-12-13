# Studio 1A Upminster website

Standalone site for Studio 1A (1A St Lawrence Road, Upminster), built from Rich's
2027 brief. It works the same way as the main Positive Signs site: the code lives here,
GitHub Pages serves it, and GoHighLevel holds one Custom Code element that loads it.

## Put it in GHL

1. Create one GHL page (later: the page on the Studio 1A domain).
2. Add a full-width section with no padding and a Custom Code element containing
   `ghl-snippet.html`.
3. The whole site runs inside that element. Pages are `#/studio`, `#/podcast`, `#/content`,
   `#/pricing`, `#/memberships`, `#/book`, `#/faqs`, `#/contact`.
   To pin a GHL page to one page instead, add `data-page="pricing"` to the div.

## Booking

`booking.json` holds everything the booking chooser needs: prices, the deposit, the
buffer time, and each option's GHL calendar link (`calendarUrl`). Paste each calendar's
booking-widget link (`https://app.positivesigns.uk/widget/booking/<calendarId>`) into the
matching option. Options with an empty `calendarUrl` show a "send us your preferred time"
message instead, so the site never shows a broken booking form.

The chooser is three steps: booking type, then length or package, then date, time and
payment inside the GHL calendar for that option. Each option is its own GHL Service
calendar; all of them share the "Studio 1A" room, so a booking in one blocks the others.

Set `enquiryFormUrl` to a GHL form's link to show the form on the contact page.

## Files

| Path | What it is |
| --- | --- |
| `pages/*.html` | One file per page; content only |
| `partials/header.html`, `partials/footer.html` | Shared header and footer |
| `site.css` | Styles, scoped under `.s1a` |
| `loader.js` | Loads everything, routes between pages, runs the booking chooser |
| `booking.json` | Prices, deposit, buffers and GHL calendar links |
| `index.html` | Preview: https://steveyjones.github.io/ps-community-site/studio1a/ |

## Accessibility (WCAG 2.2 AA)

Skip link, landmarks, one `h1` per page, visible focus, 44px+ targets, real buttons with
`aria-expanded` / `aria-pressed` / `aria-current="step"`, focus moves to each new step's
heading, a polite live region announces the step, and motion is off for
`prefers-reduced-motion`. Contrast: body text 16.9:1, muted 9.0:1, amber 10.1:1.
