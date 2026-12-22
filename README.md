# Ghaith Sheibani — Portfolio

A responsive, dependency-free portfolio based on Ghaith's supplied CV. Dark charcoal, acid-lime accents, custom dimensional illustrations, and locally served assets.

## Open locally

Open `index.html` directly in a modern browser, or run:

```sh
npm run dev
```

Then visit `http://127.0.0.1:4173`. No installation or build step is required. Set `PORT` to choose another port.

## Content and design

- `index.html`: introduction, about, experience, expertise, and contact.
- `js/projects.js`: all ten CV projects and their documented contributions and repository links.
- `js/portfolio.js`: filtering, gallery expansion, accessible native project dialogs, mobile navigation, and copying the email address.
- `style/portfolio-v2.css`: responsive layout, design tokens, print styles, and reduced-motion behavior.
- `assets/`: original CV, portrait extracted from the CV, original SVG artwork, and favicon.

The four product visuals are original **interface concepts**, not screenshots of client systems. Employment dates and project descriptions follow the supplied CV; the site does not assert current employment or invented project results. Contact links use email, GitHub, and WhatsApp. No form submissions, tracking, cookies, or backend service are needed.

In the original working folder, the unused template assets remain for reference and the original HTML is backed up in `tmp/original-index.html`. These legacy files are excluded from the portable ZIP.

## Validation and hosting

Run `npm run check` to check JavaScript syntax. For static hosting, upload `index.html`, `style/portfolio-v2.css`, `js/projects.js`, `js/portfolio.js`, `assets/`, and `fonts/`. No server-side runtime is needed on the host. Review the CV before public publication because the downloadable document contains personal contact details.
