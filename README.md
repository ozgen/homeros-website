# HOMEROS website

The official marketing, support and legal pages for HOMEROS, an offline,
AI-powered document reader and audiobook app. Static HTML, CSS and vanilla
JavaScript, no build step, no backend, no trackers — built to run on GitHub
Pages.

link: https://ozgen.github.io/homeros-website/index.html

## Structure

```text
homeros-website/
├── index.html        Homepage: hero, features, privacy summary
├── support.html       Support / FAQ (App Store Support URL)
├── privacy.html        Privacy policy (App Store Privacy Policy URL)
├── terms.html          Terms of use
├── 404.html            Custom not-found page
├── assets/             Logo, icons, images
├── css/                 styles.css (base) + responsive.css (breakpoints)
├── js/
│   ├── config.js        Support email, App Store URL, Android status
│   ├── i18n.js           Tiny translation engine (no fetch, no build step)
│   └── app.js            Theme toggle, language switch, mobile menu
├── locales/             en.js / de.js / tr.js translation dictionaries
├── docs/RELEASE_CHECKLIST.md   Items to confirm before public submission
└── .github/workflows/pages.yml GitHub Pages deployment
```

## Running locally

Translations load from plain `<script>` tags (no `fetch`), so the site works
even by double-clicking `index.html` in a browser. A local server is still the
more realistic way to test it:

```bash
cd homeros-website
python3 -m http.server 8080
# then open http://localhost:8080
```

## Updating content

- **Support email** — edit `supportEmail` in `js/config.js`. It is used
  everywhere an email link appears (Support page button, Privacy/Terms
  contact links).
- **App Store link** — edit `appStoreUrl` in `js/config.js`. While it is
  `null`, the homepage shows a "Coming soon" badge instead of a link. Once
  set, the badge becomes a real link automatically.
- **Android status** — edit `androidStatus` in `js/config.js`.
- **Translations** — edit `locales/en.js`, `locales/de.js`, `locales/tr.js`.
  Each file assigns a nested object to `window.HOMEROS_LOCALES.<lang>`; keep
  the same key structure across all three files. Elements are translated via
  `data-i18n="some.key"` (text content), `data-i18n-html="some.key"`
  (markup-aware content) or `data-i18n-attr="attr:some.key"` (an attribute).
- **Privacy / Terms effective dates** — edit `privacyEffectiveDate` and
  `termsEffectiveDate` in `js/config.js`.
- **Logo / screenshots** — replace files under `assets/images/` and
  `assets/icons/` at the same paths and sizes. See
  `docs/RELEASE_CHECKLIST.md` for what still needs to be swapped in before a
  public submission.

## Deploying to GitHub Pages

This repository includes `.github/workflows/pages.yml`, which deploys on
every push to `main` using GitHub's official Pages actions.

1. Push this repository to GitHub as `homeros-website`.
2. In the repository, go to **Settings → Pages** and set **Source** to
   **GitHub Actions**.
3. Push to `main`; the workflow builds and publishes the site automatically.
4. The site will be available at
   `https://<your-username>.github.io/homeros-website/`.

If you'd rather not use Actions, you can instead set **Source** to **Deploy
from a branch** (`main`, root) — this is a plain static site, so either
method works. The `.nojekyll` file at the repository root prevents GitHub
from running the Jekyll build step, which is unnecessary here and would
otherwise ignore folders starting with an underscore.

All asset references use relative paths, so the site also works unmodified
under a project subpath (`/homeros-website/`) or a custom domain.

## App Store URLs

Once this site is deployed, use:

- **Marketing URL** — the homepage, e.g.
  `https://<your-username>.github.io/homeros-website/`
- **Support URL** — `.../support.html`
- **Privacy Policy URL** — `.../privacy.html`

## Before public release

See `docs/RELEASE_CHECKLIST.md` for the full list of product claims, assets
and legal content that need confirmation against the real, shipped app
before this site is submitted with an App Store listing.

## Quality checks performed

- Desktop and mobile layouts reviewed at common breakpoints.
- Light and dark themes reviewed (system preference and manual toggle).
- English, German and Turkish content reviewed for completeness.
- Internal links between all four pages verified.
- Keyboard navigation: skip link, visible focus states, native `<details>`
  FAQ items, and a real `<select>` for the language switcher.
- No external network requests: fonts, icons and translations are all
  bundled, so there are no third-party calls, trackers or analytics.
