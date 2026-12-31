(function () {
  "use strict";

  var SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

  function validVersion(version) {
    return typeof version === "string" && SEMVER.test(version);
  }

  function validDate(date) {
    return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      !isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
  }

  function validStoreUrl(platform, value) {
    if (typeof value !== "string" || value !== value.trim()) return false;
    try {
      var url = new URL(value);
      if (url.protocol !== "https:" || url.username || url.password || url.port || url.hash) return false;
      if (platform === "ios") {
        return url.hostname === "apps.apple.com" &&
          /^\/(?:[a-z]{2}\/)?app\/(?:[^/]+\/)?id[1-9]\d*\/?$/.test(url.pathname);
      }
      return platform === "android" && url.hostname === "play.google.com" &&
        url.pathname === "/store/apps/details" && url.searchParams.getAll("id").length === 1 &&
        /^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+$/.test(url.searchParams.get("id") || "");
    } catch (e) {
      return false;
    }
  }

  function canDownload(platform, release) {
    return !!release && release.status === "available" && validStoreUrl(platform, release.storeUrl);
  }

  function renderPlatforms() {
    var platforms = (window.HOMEROS_CONFIG || {}).platforms || {};
    var t = window.HomerosI18n.t;
    document.querySelectorAll("[data-platform-release]").forEach(function (container) {
      var platform = container.getAttribute("data-platform-release");
      var release = platforms[platform];
      container.replaceChildren();
      if (!release || ["coming-soon", "beta-testing", "available"].indexOf(release.status) === -1) return;
      var status = document.createElement("p");
      status.className = "platform-status";
      status.textContent = t("release.platforms." + platform) + " — " + t("release.statuses." + release.status);
      container.appendChild(status);
      if (validVersion(release.version)) {
        var version = document.createElement("p");
        version.className = "platform-version";
        version.textContent = t("release.version") + " " + release.version;
        container.appendChild(version);
      }
      if (canDownload(platform, release)) {
        var link = document.createElement("a");
        link.className = "btn btn-primary";
        link.href = release.storeUrl;
        link.textContent = t("release.download." + platform);
        container.appendChild(link);
      }
    });
  }

  function renderNotes() {
    var container = document.getElementById("release-notes");
    if (!container) return;
    var cfg = window.HOMEROS_CONFIG;
    var lang = window.HomerosI18n.getCurrentLang();
    var t = window.HomerosI18n.t;
    container.replaceChildren();
    cfg.releases.forEach(function (release) {
      var article = document.createElement("article");
      article.className = "release-entry";
      var heading = document.createElement("h2");
      heading.textContent = t("release.platforms." + release.platform) + " — " + release.version;
      var time = document.createElement("time");
      time.dateTime = release.date;
      time.textContent = new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(release.date));
      var list = document.createElement("ul");
      release.changes[lang].forEach(function (change) {
        var item = document.createElement("li");
        item.textContent = change;
        list.appendChild(item);
      });
      article.append(heading, time, list);
      container.appendChild(article);
    });
    document.getElementById("release-empty").hidden = cfg.releases.length !== 0;
  }

  window.HomerosRelease = {
    validVersion: validVersion,
    validDate: validDate,
    validStoreUrl: validStoreUrl,
    canDownload: canDownload,
    render: function () {
      renderPlatforms();
      renderNotes();
    }
  };
})();
