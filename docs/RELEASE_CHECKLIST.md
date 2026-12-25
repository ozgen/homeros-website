# Release checklist

Items below must be confirmed against the actual shipped HOMEROS app before this
website is submitted as the official App Store Marketing, Support or Privacy
Policy URL. None of these are displayed on the public pages as open questions;
they are tracked here instead, per the project's instruction to keep
unresolved information out of the live policy pages.

## Assets

- [ ] `assets/images/logo.png` and `assets/icons/*` are cropped from an early
      concept illustration (`Emerald Homer Audio Book Icon.png`), not the final
      exported app icon asset catalog. Swap in the final production icon once
      it is locked, at the same file paths and sizes.
- [ ] The hero and feature sections use an HTML/CSS reconstruction of the
      real app UI (colors, labels, and layout taken from actual v1.0
      screenshots), not real screenshots. Real device screenshots available
      during this build contained a client's confidential vulnerability scan
      PDF loaded as test content — these must never be published. Before
      submission, capture clean screenshots using a non-sensitive sample
      document (e.g. a public-domain book) on the release build, light and
      dark, and replace the CSS mockups if real screenshots are preferred.
- [ ] Replace the Open Graph image (currently the raw logo artwork) with a
      dedicated 1200x630 social preview image, if desired.

## Product claims

- [ ] Confirm each claim in the Features section against the release build:
      natural narration, offline listening after model download, synchronized
      text highlighting, narrator profiles, adjustable playback speed,
      background/lock screen playback, sleep timer, listening activity and
      daily goals, and the three supported UI languages. Engineering notes
      from the last recovery pass indicate some of these were still being
      verified for reliability; do not publish stronger claims than the
      release build actually supports.
- [ ] Confirm the supported playback speed range shown to users if HOMEROS
      ever surfaces specific numbers (e.g. 0.5x–3x) in its own UI, so the
      website does not contradict the app.

## Support

- [ ] Confirm `ozgenmehmett@gmail.com` (set in `js/config.js`) is the
      permanent, monitored support address for App Store submission, or
      replace it with a dedicated support mailbox.
- [ ] Update `js/config.js` → `appStoreUrl` once HOMEROS is published, and
      remove the "Coming soon" messaging.
- [ ] Revisit the Android "coming soon" wording if a timeline becomes public.

## Privacy policy

- [ ] Confirm the exact third-party/on-device libraries bundled in the
      release build (for example PDF reading and on-device voice synthesis
      components) and name them explicitly in the "Third-party components"
      section if HOMEROS's own disclosures require it.
- [ ] Confirm no diagnostic or crash logs are ever transmitted off-device.
      Engineering notes describe local-only OSLog diagnostics with no
      telemetry; confirm this is still accurate for the release build.
- [ ] Confirm the exact domain/CDN used for the one-time AI voice model
      download, and that it is HTTPS-only.
- [ ] Confirm whether "HOMEROS Plus" (batch import, advanced organization,
      listening insights) ships in the release build. Design material marks
      it as a future concept, not part of v1.0; the current privacy policy
      only describes the voluntary one-time "Support HOMEROS" payment seen in
      the v1.0 Settings screen. If Plus ships, add a dedicated in-app
      purchase description once its mechanics are final.
- [ ] Confirm the voluntary support payment tiers and whether they are
      consumable or non-consumable in-app purchases, since this can affect
      refund and purchase language.
- [ ] Legal review: data controller legal entity name, jurisdiction, and
      whether any formal GDPR/CCPA compliance language should be added. The
      current page intentionally avoids claiming formal compliance.
- [ ] Confirm whether a children's privacy section is needed based on the
      app's age rating.

## Terms of use

- [ ] `terms.html` is a draft and requires owner/legal review before public
      release, as instructed in the project brief.

## Deployment

- [ ] Decide whether to configure a custom domain for GitHub Pages (not
      configured; the site currently targets the default project URL).
- [ ] Confirm GitHub Pages is set to build via the included GitHub Actions
      workflow (Settings → Pages → Source → GitHub Actions), or switch to
      "Deploy from a branch" if preferred — both work with this static site.
