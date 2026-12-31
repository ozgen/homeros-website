// Lightweight i18n: reads translation dictionaries from window.HOMEROS_LOCALES
// (populated by locales/*.js) and applies them to elements marked with
// data-i18n / data-i18n-html / data-i18n-attr. No fetch, no build step, so it
// works equally well from a local file:// page and from GitHub Pages.
(function () {
  "use strict";

  var STORAGE_KEY = "homeros-lang";

  function getConfig() {
    return window.HOMEROS_CONFIG || { languages: ["en"], defaultLanguage: "en" };
  }

  function resolve(dict, path) {
    var parts = path.split(".");
    var node = dict;
    for (var i = 0; i < parts.length; i++) {
      if (node == null || typeof node !== "object") return undefined;
      node = node[parts[i]];
    }
    return node;
  }

  function t(key, lang) {
    var cfg = getConfig();
    lang = lang || getCurrentLang();
    var locales = window.HOMEROS_LOCALES || {};
    var value = resolve(locales[lang], key);
    if (value === undefined && lang !== cfg.defaultLanguage) {
      value = resolve(locales[cfg.defaultLanguage], key);
    }
    return value === undefined ? key : value;
  }

  function detectInitialLang() {
    var cfg = getConfig();
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored && cfg.languages.indexOf(stored) !== -1) return stored;
    } catch (e) {
      /* localStorage unavailable (private mode, etc.) */
    }
    var browserLangs = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < browserLangs.length; i++) {
      var short = (browserLangs[i] || "").slice(0, 2).toLowerCase();
      if (cfg.languages.indexOf(short) !== -1) return short;
    }
    return cfg.defaultLanguage;
  }

  var currentLang = null;

  function getCurrentLang() {
    return currentLang || getConfig().defaultLanguage;
  }

  function applyTranslations() {
    var lang = getCurrentLang();
    document.documentElement.setAttribute("lang", lang);

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var value = t(node.getAttribute("data-i18n"), lang);
      if (typeof value === "string") node.textContent = value;
    }

    var htmlNodes = document.querySelectorAll("[data-i18n-html]");
    for (var j = 0; j < htmlNodes.length; j++) {
      var hNode = htmlNodes[j];
      var hValue = t(hNode.getAttribute("data-i18n-html"), lang);
      if (typeof hValue === "string") hNode.innerHTML = hValue;
    }

    var attrNodes = document.querySelectorAll("[data-i18n-attr]");
    for (var k = 0; k < attrNodes.length; k++) {
      var aNode = attrNodes[k];
      var spec = aNode.getAttribute("data-i18n-attr").split(";");
      for (var s = 0; s < spec.length; s++) {
        var pair = spec[s].split(":");
        if (pair.length !== 2) continue;
        var attrName = pair[0].trim();
        var attrKey = pair[1].trim();
        var attrValue = t(attrKey, lang);
        if (typeof attrValue === "string") aNode.setAttribute(attrName, attrValue);
      }
    }

    var titleKey = document.documentElement.getAttribute("data-i18n-title");
    if (titleKey) {
      document.title = t(titleKey, lang);
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", document.title);
    }

    var descKey = document.documentElement.getAttribute("data-i18n-description");
    if (descKey) {
      var metaDesc = document.querySelector('meta[name="description"]');
      var metaOg = document.querySelector('meta[property="og:description"]');
      var descValue = t(descKey, lang);
      if (metaDesc) metaDesc.setAttribute("content", descValue);
      if (metaOg) metaOg.setAttribute("content", descValue);
    }

    document.querySelectorAll("[data-lang-option]").forEach(function (el) {
      var isActive = el.getAttribute("data-lang-option") === lang;
      el.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    document.dispatchEvent(new CustomEvent("homeros:langchange", { detail: { lang: lang } }));
  }

  function setLanguage(lang) {
    var cfg = getConfig();
    if (cfg.languages.indexOf(lang) === -1) return;
    currentLang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* ignore */
    }
    applyTranslations();
  }

  function init() {
    currentLang = detectInitialLang();
    applyTranslations();
  }

  window.HomerosI18n = {
    t: t,
    init: init,
    setLanguage: setLanguage,
    getCurrentLang: getCurrentLang
  };
})();
