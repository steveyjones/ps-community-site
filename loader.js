/*
  Positive Signs Community – page loader.

  Paste this into a GoHighLevel "Custom Code" element:

    <div id="psc-root" data-page="home"></div>
    <script src="https://steveyjones.github.io/ps-community-site/loader.js" defer></script>

  It loads the shared header, the page named in data-page (from /pages) and the
  shared footer from this repo, so every push to GitHub updates the live page
  with no edits in GHL.
*/
(function () {
  "use strict";

  var script = document.currentScript ||
    document.querySelector('script[src*="ps-community-site"][src$="loader.js"]');
  var BASE = script ? script.src.replace(/loader\.js(\?.*)?$/, "") : "./";

  var root = document.getElementById("psc-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "psc-root";
    document.body.appendChild(root);
  }
  if (root.getAttribute("data-psc-loaded")) return;

  // Let the site run edge to edge: clear padding and width limits on the
  // GHL section/row/column wrappers around the code element.
  (function freeWrappers(el) {
    for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      p.style.setProperty("padding", "0", "important");
      p.style.setProperty("margin-left", "0", "important");
      p.style.setProperty("margin-right", "0", "important");
      p.style.setProperty("max-width", "none", "important");
      p.style.setProperty("width", "100%", "important");
      p.style.setProperty("border", "0", "important");
    }
  })(root);
  root.setAttribute("data-psc-loaded", "1");

  var page = (root.getAttribute("data-page") || "home").replace(/[^a-z0-9-]/gi, "");

  function addHead(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    document.head.appendChild(el);
    return el;
  }

  // Fonts and styles
  addHead("link", { rel: "preconnect", href: "https://fonts.googleapis.com" });
  addHead("link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" });
  addHead("link", { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" });
  addHead("link", { rel: "stylesheet", href: BASE + "site.css" });

  function get(path) {
    // no-cache = revalidate with GitHub every load, so pushes show up quickly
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
    root.innerHTML =
      '<div class="psc">' + parts[0] +
      '<main id="psc-main" tabindex="-1">' + parts[1] + "</main>" +
      parts[2] + "</div>";
    enhance(root);
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }).catch(function (err) {
    root.innerHTML = '<p style="padding:2rem;font-family:sans-serif">Sorry, this page could not load. Please refresh, or call 020 8064 0192.</p>';
    if (window.console) console.error("[psc]", err);
  });

  function enhance(scope) {
    // On the page itself, "/#section" links become in-page "#section" links
    var isHome = page === "home";
    scope.querySelectorAll('a[href^="/#"]').forEach(function (a) {
      if (isHome) a.setAttribute("href", a.getAttribute("href").slice(1));
    });

    // Mark the current page in the nav
    var current = scope.querySelector('.psc-nav a[data-nav="' + page + '"]');
    if (current) current.setAttribute("aria-current", "page");

    // Mobile menu
    var btn = scope.querySelector(".psc-menu-btn");
    var nav = scope.querySelector(".psc-nav");
    if (btn && nav) {
      var setOpen = function (open) {
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        nav.classList.toggle("is-open", open);
      };
      btn.addEventListener("click", function () {
        setOpen(btn.getAttribute("aria-expanded") !== "true");
      });
      nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) setOpen(false);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          btn.focus();
        }
      });
    }

    // Skip link focuses main content
    var skip = scope.querySelector(".psc-skip");
    if (skip) skip.addEventListener("click", function (e) {
      e.preventDefault();
      var main = document.getElementById("psc-main");
      if (main) { main.focus(); main.scrollIntoView(); }
    });

    // BSL video slots: set data-psc-video="YouTubeID" in a page to show the video
    scope.querySelectorAll("[data-psc-video]").forEach(function (slot) {
      var id = (slot.getAttribute("data-psc-video") || "").replace(/[^a-zA-Z0-9_-]/g, "");
      if (!id) return;
      var title = slot.getAttribute("data-psc-video-title") || "BSL video";
      slot.classList.add("has-video");
      slot.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
        '?rel=0&cc_load_policy=1" title="' + title.replace(/"/g, "&quot;") +
        '" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      var cap = slot.parentNode.querySelector("figcaption");
      if (cap) cap.remove();
    });

    // Footer year
    scope.querySelectorAll("[data-psc-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }
})();
