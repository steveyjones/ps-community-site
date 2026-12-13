/*
  PositiveSigns.ai – page loader.

  Paste this into a GoHighLevel "Custom Code" element:

    <div id="psai-root" data-page="home"></div>
    <script src="https://steveyjones.github.io/ps-community-site/ai/loader.js" defer></script>

  It loads the shared header, the page named in data-page (from ai/pages) and
  the shared footer, so every push to GitHub updates the page with no edits in GHL.
  Pages: home, solutions, products, compliance, faq, contact.
*/
(function () {
  "use strict";

  var script = document.currentScript ||
    document.querySelector('script[src$="ai/loader.js"]');
  var BASE = script ? script.src.replace(/loader\.js(\?.*)?$/, "") : "./";

  var root = document.getElementById("psai-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "psai-root";
    document.body.appendChild(root);
  }
  if (root.getAttribute("data-psai-loaded")) return;
  root.setAttribute("data-psai-loaded", "1");

  // Run edge to edge: clear padding and width limits on GHL's wrappers.
  for (var p = root.parentElement; p && p !== document.body; p = p.parentElement) {
    p.style.setProperty("padding", "0", "important");
    p.style.setProperty("margin-left", "0", "important");
    p.style.setProperty("margin-right", "0", "important");
    p.style.setProperty("max-width", "none", "important");
    p.style.setProperty("width", "100%", "important");
    p.style.setProperty("border", "0", "important");
  }

  var page = (root.getAttribute("data-page") ||
    new URLSearchParams(location.search).get("page") || "home").replace(/[^a-z0-9-]/gi, "");

  function addHead(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    document.head.appendChild(el);
  }
  addHead("link", { rel: "preconnect", href: "https://fonts.googleapis.com" });
  addHead("link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" });
  addHead("link", { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" });
  // Minute-stamped so style changes show within a minute, not after the 10-minute browser cache
  addHead("link", { rel: "stylesheet", href: BASE + "site.css?v=" + Math.floor(Date.now() / 60000) });

  function get(path) {
    return fetch(BASE + path, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.text();
    });
  }

  Promise.all([
    get("partials/header.html"),
    get("pages/" + page + ".html"),
    get("partials/footer.html")
  ]).then(function (parts) {
    var html = '<div class="psai">' + parts[0] +
      '<main id="psai-main" tabindex="-1">' + parts[1] + "</main>" + parts[2] + "</div>";
    root.innerHTML = html.replace(/\{\{BASE\}\}/g, BASE);
    enhance(root);
    if (location.hash) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) t.scrollIntoView();
    }
  }).catch(function (err) {
    root.innerHTML = '<p style="padding:2rem;font-family:sans-serif">Sorry, this page could not load. Please refresh the page.</p>';
    if (window.console) console.error("[psai]", err);
  });

  function enhance(scope) {
    // Local preview (index.html): turn site paths into ?page= links
    if (root.hasAttribute("data-preview")) {
      scope.querySelectorAll('a[href^="/"]').forEach(function (a) {
        var m = a.getAttribute("href").match(/^\/([a-z-]*)(#.*)?$/);
        if (m) a.setAttribute("href", "?page=" + (m[1] || "home") + (m[2] || ""));
      });
    }

    var current = scope.querySelector('.psai-nav a[data-nav="' + page + '"]');
    if (current) current.setAttribute("aria-current", "page");

    // Mobile menu
    var btn = scope.querySelector(".psai-menu-btn");
    var nav = scope.querySelector(".psai-nav");
    if (btn && nav) {
      var setOpen = function (open) {
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        nav.classList.toggle("is-open", open);
      };
      btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
      nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setOpen(false); btn.focus(); }
      });
    }

    // Skip link
    var skip = scope.querySelector(".psai-skip");
    if (skip) skip.addEventListener("click", function (e) {
      e.preventDefault();
      var main = document.getElementById("psai-main");
      if (main) { main.focus(); main.scrollIntoView(); }
    });

    // Tabs (feature filter on home/solutions). Real ARIA tabs with arrow keys.
    scope.querySelectorAll("[data-psai-tabs]").forEach(function (box) {
      var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
      var cards = box.querySelectorAll("[data-tags]");
      var panel = box.querySelector('[role="tabpanel"]');
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.tabIndex = on ? 0 : -1;
        });
        if (panel) panel.setAttribute("aria-labelledby", tab.id);
        var f = tab.getAttribute("data-filter");
        cards.forEach(function (c) {
          c.hidden = !(f === "all" || (" " + c.getAttribute("data-tags") + " ").indexOf(" " + f + " ") > -1);
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { select(t); });
        t.addEventListener("keydown", function (e) {
          var n = null;
          if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
          if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === "Home") n = tabs[0];
          if (e.key === "End") n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
    });

    // GHL form slot: set data-psai-form="FORM_ID" to embed a GoHighLevel form
    scope.querySelectorAll("[data-psai-form]").forEach(function (slot) {
      var id = (slot.getAttribute("data-psai-form") || "").replace(/[^a-zA-Z0-9]/g, "");
      if (!id) return;
      slot.classList.add("has-form");
      slot.innerHTML = '<iframe src="https://api.leadconnectorhq.com/widget/form/' + id +
        '" title="' + (slot.getAttribute("data-psai-form-title") || "Contact form") +
        '" style="width:100%;min-height:640px;border:0" loading="lazy"></iframe>';
      var s = document.createElement("script");
      s.src = "https://link.msgsndr.com/js/form_embed.js";
      document.body.appendChild(s);
    });

    scope.querySelectorAll("[data-psai-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }
})();
