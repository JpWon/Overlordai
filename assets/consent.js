/* Owner opt-out for Vercel Web Analytics (JP 2026-10-24): visit any page with
 * ?me=1 once and this browser's visits stop being counted (localStorage
 * "overlord-me"); ?me=0 turns counting back on. It must run before
 * /_vercel/insights/script.js, which is why it sits at the top of this file:
 * consent.js loads synchronously in <head> ahead of that tag on every page. The
 * pages keep their own `window.va = window.va || ...` line; this queue is the same.
 */
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
(function () {
  var me = false;
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('me') === '1') localStorage.setItem('overlord-me', '1');
    if (q.get('me') === '0') localStorage.removeItem('overlord-me');
    me = localStorage.getItem('overlord-me') === '1';
  } catch (e) {}
  if (me) window.va('beforeSend', function () { return null; });
})();

/* Cookie consent (2026-10-16).
 *
 * The site's cookie-setting tags - Google Ads (gtag.js), the Google Tag Manager
 * container that carries Google Analytics, and the Reddit Ads pixel - no longer
 * load from the page. Each page keeps its own queued calls (gtag(...), rdt(...));
 * this file loads the scripts once consent allows, and they replay the queue.
 * (Rewardful was removed on 2026-11-26: Creem runs the partner program now.)
 *
 *   EU / EEA / UK / Switzerland (by the browser's time zone): nothing loads until
 *     the visitor presses Accept on the banner.
 *   Everyone else: loads as before, unless the visitor chose Reject under
 *     "Cookie settings" or the browser sends Global Privacy Control.
 *
 * Vercel Web Analytics sets no cookies and is not gated. The choice is kept in
 * localStorage ("ovr-consent-v1": "granted" | "denied").
 */
(function () {
  "use strict";
  var KEY = "ovr-consent-v1";
  var GTAG_ID = "AW-18496558698";
  /* Google Analytics (JP 2026-12-11) rides the Tag Manager container he set up in
   * the Google account: GTM-NXS8WSDW, whose published GA4 tag is G-6RL45BXVPH.
   * The container is fetched HERE and not with an inline
   * <script async src=".../gtm.js?id=GTM-NXS8WSDW"> in each page's <head>, for two
   * reasons: a visitor who has not agreed never downloads it (the same door the
   * Ads tag goes through, and the same promise the banner makes), and the loader
   * then exists in exactly one place instead of 57 copies. Do not paste a second
   * gtm.js tag into a page - the container must load once, from this line. A page
   * that does not load consent.js (confirm.html, lux.html) has no analytics. */
  var GTM_ID = "GTM-NXS8WSDW";
  var loaded = false;

  // Queues, so page code can call these before (or without) the real scripts.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (!window.rdt) {
    var p = window.rdt = function () { p.sendEvent ? p.sendEvent.apply(p, arguments) : p.callQueue.push(arguments); };
    p.callQueue = [];
  }

  function stored() {
    try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; }
  }
  function store(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* private window: the choice lasts this page */ }
  }

  var EU_ZONES = /^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$|Asia\/(Nicosia|Famagusta)$|Africa\/Ceuta$|Arctic\/Longyearbyen$)/;
  function inEurope() {
    try { return EU_ZONES.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); } catch (e) { return false; }
  }
  function gpc() { return navigator.globalPrivacyControl === true; }

  function addScript(src, attrs) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    for (var k in attrs) s.setAttribute(k, attrs[k]);
    (document.head || document.documentElement).appendChild(s);
  }
  function loadTrackers() {
    if (loaded) return;
    loaded = true;
    addScript("https://www.googletagmanager.com/gtag/js?id=" + GTAG_ID, {});
    // The Tag Manager container: Google Analytics (G-6RL45BXVPH inside it) and
    // anything else published there. It reads the dataLayer the pages already fill.
    addScript("https://www.googletagmanager.com/gtm.js?id=" + GTM_ID, {});
    addScript("https://www.redditstatic.com/ads/pixel.js", {});
  }

  // ---- the banner ----------------------------------------------------------
  var CSS = ".ovr-cc{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:640px;margin:0 auto;" +
    "background:#0f1117;color:#e9e9ef;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:16px 18px;" +
    "box-shadow:0 10px 40px rgba(0,0,0,.45);font:14px/1.55 'Space Grotesk',system-ui,-apple-system,Segoe UI,sans-serif}" +
    ".ovr-cc p{margin:0 0 12px}.ovr-cc a{color:#b9a8ff;text-decoration:underline}" +
    ".ovr-cc__row{display:flex;gap:10px;flex-wrap:wrap}" +
    ".ovr-cc button{flex:1 1 140px;min-height:40px;border-radius:8px;border:1px solid rgba(255,255,255,.3);" +
    "background:transparent;color:inherit;font:600 13px/1 inherit;letter-spacing:.04em;cursor:pointer}" +
    ".ovr-cc button:hover{border-color:#b9a8ff}.ovr-cc button:focus-visible{outline:2px solid #b9a8ff;outline-offset:2px}" +
    ".ovr-cc-link{background:none;border:0;padding:0;margin:0;color:var(--neutral-on-background-weak,rgba(233,233,239,.6));" +
    "font:inherit;letter-spacing:inherit;text-transform:inherit;line-height:inherit;cursor:pointer;text-decoration:none;" +
    "transition:color .35s ease;-webkit-appearance:none;appearance:none}" +
    ".ovr-cc-link:focus-visible{outline:2px solid var(--accent,#b9a8ff);outline-offset:2px;border-radius:2px}" +
    ".ovr-cc-link:hover{color:var(--accent,#b9a8ff)}";

  // The styles serve the banner AND the footer's "Cookie settings" link, which is
  // on every page whether or not the banner ever shows: inject them once, early.
  function addCss() {
    if (document.getElementById("ovr-cc-css")) return;
    var st = document.createElement("style"); st.id = "ovr-cc-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function showBanner() {
    if (document.getElementById("ovrCookieBanner")) return;
    addCss();
    var box = document.createElement("div");
    box.className = "ovr-cc"; box.id = "ovrCookieBanner";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-live", "polite"); box.setAttribute("aria-label", "Cookie choices");
    box.innerHTML = "<p>We'd like to use cookies to measure our ads (Google Ads, Reddit Ads) and to see which" +
      " visits lead to downloads and sign-ups (a random visit ID). The site works the same either way. <a href=\"privacy.html#s8\">Privacy Policy</a></p>" +
      "<div class=\"ovr-cc__row\"><button type=\"button\" data-c=\"denied\">Reject</button>" +
      "<button type=\"button\" data-c=\"granted\">Accept</button></div>";
    box.addEventListener("click", function (e) {
      var v = e.target && e.target.getAttribute && e.target.getAttribute("data-c");
      if (!v) return;
      store(v);
      box.remove();
      if (v === "granted") loadTrackers();
      else if (loaded) location.reload();   // scripts already running: a reload stops them
    });
    document.body.appendChild(box);
  }

  function addSettingsLink() {
    addCss();
    var rows = document.querySelectorAll(".site-footer .legal, .site-footer__links");
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].querySelector(".ovr-cc-link")) continue;
      var b = document.createElement("button");
      b.type = "button"; b.className = "ovr-cc-link"; b.textContent = "Cookie settings";
      b.addEventListener("click", showBanner);
      // Look exactly like the footer links beside it (each page styles its footer
      // a little differently): copy a sibling link's type, leave hover to the CSS.
      var twin = rows[i].querySelector("a");
      if (twin && window.getComputedStyle) {
        var cs = window.getComputedStyle(twin);
        ["fontFamily", "fontSize", "fontWeight", "letterSpacing", "textTransform", "lineHeight"].forEach(function (k) {
          b.style[k] = cs[k];
        });
        b.style.color = cs.color;
        b.addEventListener("mouseenter", function () { b.style.color = ""; });
        b.addEventListener("mouseleave", function () { b.style.color = cs.color; });
      }
      rows[i].appendChild(b);
    }
  }

  window.ovrCookieSettings = showBanner;
  // the funnel (assets/funnel.js) runs only where the trackers may load: the same consent decision
  window.ovrTrackingAllowed = function () { return loaded; };

  var choice = stored();
  var europe = inEurope();
  if (choice === "granted" || (!choice && !europe && !gpc())) loadTrackers();

  function onReady() {
    addSettingsLink();
    if (!choice && europe) showBanner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady);
  else onReady();
})();
