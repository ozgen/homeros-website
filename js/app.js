(function () {
  "use strict";

  var THEME_KEY = "homeros-theme";

  function getStoredTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredTheme(value) {
    try {
      window.localStorage.setItem(THEME_KEY, value);
    } catch (e) {
      /* ignore */
    }
  }

  function effectiveTheme() {
    var explicit = document.documentElement.getAttribute("data-theme");
    if (explicit) return explicit;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function updateThemeToggleLabel() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var current = effectiveTheme();
    var key = current === "dark" ? "common.themeToggleToLight" : "common.themeToggleToDark";
    var label = window.HomerosI18n ? window.HomerosI18n.t(key) : "";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
    var sun = btn.querySelector(".icon-sun");
    var moon = btn.querySelector(".icon-moon");
    if (sun && moon) {
      sun.hidden = current === "dark";
      moon.hidden = current !== "dark";
    }
  }

  function initTheme() {
    var stored = getStoredTheme();
    if (stored === "light" || stored === "dark") {
      document.documentElement.setAttribute("data-theme", stored);
    }
    updateThemeToggleLabel();

    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var next = effectiveTheme() === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        setStoredTheme(next);
        updateThemeToggleLabel();
      });
    }
  }

  function initLanguageSelect() {
    var selects = document.querySelectorAll(".lang-select");
    if (!selects.length || !window.HomerosI18n) return;
    selects.forEach(function (select) {
      select.value = window.HomerosI18n.getCurrentLang();
      select.addEventListener("change", function () {
        window.HomerosI18n.setLanguage(select.value);
      });
    });
    document.addEventListener("homeros:langchange", function (e) {
      selects.forEach(function (select) {
        select.value = e.detail.lang;
      });
    });
  }

  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var nav = document.getElementById("nav-links");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      var openIcon = toggle.querySelector(".icon-menu");
      var closeIcon = toggle.querySelector(".icon-close");
      if (openIcon && closeIcon) {
        openIcon.hidden = isOpen;
        closeIcon.hidden = !isOpen;
      }
      if (window.HomerosI18n) {
        toggle.setAttribute("aria-label", window.HomerosI18n.t(isOpen ? "common.menuClose" : "common.menuOpen"));
      }
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function updateFooterYear() {
    var el = document.querySelector("[data-copyright]");
    if (!el || !window.HomerosI18n) return;
    var template = window.HomerosI18n.t("footer.copyright");
    el.textContent = template.replace("{year}", String(new Date().getFullYear()));
  }

  function initAppStoreCta() {
    var cfg = window.HOMEROS_CONFIG || {};
    var el = document.querySelector("[data-appstore-cta]");
    if (!el || !cfg.appStoreUrl) return;
    var link = document.createElement("a");
    link.className = el.className.replace("btn-disabled", "btn-primary");
    link.href = cfg.appStoreUrl;
    link.textContent = el.textContent;
    link.setAttribute("rel", "noopener");
    el.replaceWith(link);
  }

  function initEmailLinks() {
    var cfg = window.HOMEROS_CONFIG || {};
    if (!cfg.supportEmail) return;
    document.querySelectorAll("[data-email-link]").forEach(function (el) {
      el.href = "mailto:" + cfg.supportEmail;
      if (el.hasAttribute("data-email-text")) {
        el.textContent = cfg.supportEmail;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.HomerosI18n) {
      window.HomerosI18n.init();
    }
    initTheme();
    initLanguageSelect();
    initMobileMenu();
    initAppStoreCta();
    initEmailLinks();
    updateFooterYear();
    document.addEventListener("homeros:langchange", function () {
      updateThemeToggleLabel();
      updateFooterYear();
    });
  });
})();
