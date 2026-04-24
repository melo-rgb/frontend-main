(function () {
  "use strict";

  var MESSAGES = {
    en: {
      page_title: "{provider} sign-in",
      title_processing: "Signing you in",
      status_wait: "Please wait. This usually takes a moment.",
      status_success_redirect: "Signed in. Redirecting…",
      status_failed_retry: "Sign-in failed. Please try again.",
      status_request_failed: "Request failed. Please try again later.",
    },
    "zh-CN": {
      page_title: "{provider} 登录",
      title_processing: "正在登录",
      status_wait: "请稍候，通常只需要一小会儿。",
      status_success_redirect: "登录成功，正在跳转…",
      status_failed_retry: "登录失败，请重试。",
      status_request_failed: "请求失败，请稍后重试。",
    },
    "zh-TW": {
      page_title: "{provider} 登入",
      title_processing: "正在登入",
      status_wait: "請稍候，通常只需要一小會兒。",
      status_success_redirect: "登入成功，正在跳轉…",
      status_failed_retry: "登入失敗，請重試。",
      status_request_failed: "請求失敗，請稍後重試。",
    },
  };

  function normalizeLang(raw) {
    if (!raw) return "en";
    var s = String(raw).trim();
    if (!s) return "en";
    // i18nextLng can be like "en-US" or "zh"
    var lower = s.toLowerCase();
    if (lower === "zh" || lower === "zh-cn" || lower.indexOf("zh-hans") === 0) return "zh-CN";
    if (lower === "zh-tw" || lower.indexOf("zh-hant") === 0 || lower.indexOf("zh-hk") === 0) return "zh-TW";
    if (lower.indexOf("en") === 0) return "en";
    return MESSAGES[s] ? s : "en";
  }

  function detectLang() {
    try {
      var qp = new URLSearchParams(window.location.search);
      var qLang = qp.get("lang");
      if (qLang) return normalizeLang(qLang);
    } catch (_) {}

    try {
      var stored = localStorage.getItem("i18nextLng") || localStorage.getItem("lang");
      if (stored) return normalizeLang(stored);
    } catch (_) {}

    return normalizeLang(navigator.language || "en");
  }

  function fmt(str, vars) {
    var out = String(str);
    if (!vars) return out;
    Object.keys(vars).forEach(function (k) {
      out = out.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
    });
    return out;
  }

  function createT(lang, vars) {
    var dict = MESSAGES[lang] || MESSAGES.en;
    return function t(key) {
      var raw = dict[key] || MESSAGES.en[key] || key;
      return fmt(raw, vars);
    };
  }

  function setText(el, text) {
    if (!el) return;
    el.textContent = text;
  }

  function init(opts) {
    var provider = (opts && opts.provider) ? String(opts.provider) : "OAuth";
    var lang = normalizeLang((opts && opts.lang) || detectLang());
    var vars = { provider: provider };
    var t = createT(lang, vars);

    try {
      document.documentElement.lang = lang === "zh-CN" ? "zh-CN" : (lang === "zh-TW" ? "zh-TW" : "en");
    } catch (_) {}

    try {
      document.title = t("page_title");
    } catch (_) {}

    // Auto-fill any nodes with data-i18n key
    try {
      var nodes = document.querySelectorAll("[data-i18n]");
      nodes.forEach(function (node) {
        var key = node.getAttribute("data-i18n");
        if (key) setText(node, t(key));
      });
    } catch (_) {}

    return { lang: lang, t: t };
  }

  window.OAuthCallbackI18n = { init: init };
})();
