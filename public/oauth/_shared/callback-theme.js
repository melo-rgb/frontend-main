(function () {
  "use strict";

  if (!Object.hasOwn) {
    Object.hasOwn = function (obj, prop) {
      return Object.prototype.hasOwnProperty.call(obj, prop);
    };
  }

  // Keep behavior aligned with src/components/theme-provider.tsx
  var STORAGE_KEY = "vite-ui-theme";

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY) || "";
    } catch (_) {
      return "";
    }
  }

  function resolveTheme(theme) {
    if (theme === "system") {
      try {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      } catch (_) {
        return "light";
      }
    }
    return theme === "dark" ? "dark" : "light";
  }

  function applyTheme(resolved) {
    var root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolved);

    var meta = document.querySelector("meta[name='theme-color']");
    if (meta) {
      meta.setAttribute("content", resolved === "dark" ? "#000000" : "#ffffff");
    }
  }

  // Default is light (per product expectation for Profile-style pages).
  var stored = getStoredTheme();
  var theme = stored || "light";
  applyTheme(resolveTheme(theme));
})();
