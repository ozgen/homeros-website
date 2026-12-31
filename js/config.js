// Central configuration for the HOMEROS website.
window.HOMEROS_CONFIG = {
  supportEmail: "ozgenmehmett@gmail.com",

  // Status: "coming-soon", "beta-testing", or "available".
  // Set "available" only after the owner confirms publication in that store.
  // Versions are SemVer strings; null means no public version is confirmed.
  platforms: {
    ios: { status: "coming-soon", version: null, storeUrl: null },
    android: { status: "coming-soon", version: null, storeUrl: null }
  },

  // Published releases only, newest first. See docs/RELEASING.md for the schema.
  releases: [],

  languages: ["en", "de", "tr"],
  defaultLanguage: "en",
  privacyEffectiveDate: "2026-12-26",
  termsEffectiveDate: "2026-12-26"
};
