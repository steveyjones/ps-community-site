/*
  Studio 1A Upminster – site loader.

  Paste this into ONE GoHighLevel "Custom Code" element (full-width section, no padding):

    <div id="s1a-root"></div>
    <script src="https://steveyjones.github.io/ps-community-site/studio1a/loader.js" defer></script>

  The whole site runs inside that element. Pages are addressed with the URL hash
  (#/pricing, #/book …) so one GHL page is enough. To pin a GHL page to one page
  instead, add data-page="pricing" to the div.

  Every push to GitHub updates the live site: files are revalidated on each load.
*/
(function () {
  "use strict";

  var script = document.currentScript ||
    document.querySelector('script[src*="studio1a"][src$="loader.js"]');
  var BASE = script ? script.src.replace(/loader\.js(\?.*)?$/, "") : "./";

  var PAGES = ["home", "studio", "podcast", "content", "pricing", "memberships", "book", "faqs", "contact", "privacy", "terms"];
  var TITLES = {
    home: "Studio 1A Upminster – podcast, video and content studio",
    studio: "Explore the studio – Studio 1A Upminster",
    podcast: "Podcast studio – Studio 1A Upminster",
    content: "Content creation – Studio 1A Upminster",
    pricing: "Pricing – Studio 1A Upminster",
    memberships: "Memberships – Studio 1A Upminster",
    book: "Book the studio – Studio 1A Upminster",
    faqs: "FAQs – Studio 1A Upminster",
    contact: "Contact – Studio 1A Upminster",
    privacy: "Privacy policy – Studio 1A Upminster",
    terms: "Terms of hire – Studio 1A Upminster"
  };

  var root = document.getElementById("s1a-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "s1a-root";
    document.body.appendChild(root);
  }
  if (root.getAttribute("data-s1a-loaded")) return;
  root.setAttribute("data-s1a-loaded", "1");
  var pinned = (root.getAttribute("data-page") || "").replace(/[^a-z0-9-]/gi, "");

  // Run edge to edge inside GHL: clear padding/width limits on wrapper elements.
  for (var p = root.parentElement; p && p !== document.body; p = p.parentElement) {
    p.style.setProperty("padding", "0", "important");
    p.style.setProperty("margin-left", "0", "important");
    p.style.setProperty("margin-right", "0", "important");
    p.style.setProperty("max-width", "none", "important");
    p.style.setProperty("width", "100%", "important");
    p.style.setProperty("border", "0", "important");
  }

  function addHead(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    document.head.appendChild(el);
    return el;
  }
  addHead("link", { rel: "preconnect", href: "https://fonts.googleapis.com" });
  addHead("link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" });
  addHead("link", { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" });
  addHead("link", { rel: "stylesheet", href: BASE + "site.css" });

  var cache = {};
  function get(path) {
    if (!cache[path]) {
      cache[path] = fetch(BASE + path, { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error(path + " " + r.status);
        return /\.json$/.test(path) ? r.json() : r.text();
      });
    }
    return cache[path];
  }

  function currentPage() {
    if (pinned) return pinned;
    var m = location.hash.match(/^#\/([a-z0-9-]+)/i);
    var name = m ? m[1].toLowerCase() : "home";
    return PAGES.indexOf(name) >= 0 ? name : "home";
  }

  var shell, main, firstRender = true;

  Promise.all([get("partials/header.html"), get("partials/footer.html"), get("booking.json")])
    .then(function (parts) {
      root.innerHTML = '<div class="s1a">' + parts[0] +
        '<main id="s1a-main" tabindex="-1"></main>' + parts[1] + "</div>";
      shell = root.firstChild;
      main = document.getElementById("s1a-main");
      window.S1A_CONFIG = parts[2];
      setupShell();
      render();
      window.addEventListener("hashchange", function (e) {
        // In-page anchors such as #faq-deposit are not routes
        if (/^#\//.test(location.hash) || location.hash === "") render();
      });
    })
    .catch(fail);

  function fail(err) {
    root.innerHTML = '<p style="padding:2rem;font-family:sans-serif">Sorry, this page could not load. Please refresh the page.</p>';
    if (window.console) console.error("[s1a]", err);
  }

  var renderSeq = 0;
  function render() {
    var page = currentPage();
    var seq = ++renderSeq;
    get("pages/" + page + ".html").then(function (html) {
      if (seq !== renderSeq) return; // a newer navigation has started
      main.innerHTML = html;
      document.title = TITLES[page] || TITLES.home;
      shell.setAttribute("data-page", page);
      shell.querySelectorAll(".s1a-nav a[data-nav]").forEach(function (a) {
        if (a.getAttribute("data-nav") === page) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
      enhance(main, page);
      if (!firstRender) {
        window.scrollTo(0, root.getBoundingClientRect().top + window.pageYOffset);
        main.focus({ preventScroll: true });
      }
      firstRender = false;
    }).catch(fail);
  }

  function setupShell() {
    var btn = shell.querySelector(".s1a-menu-btn");
    var nav = shell.querySelector(".s1a-nav");
    var setOpen = function (open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
    };
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setOpen(false); btn.focus(); }
    });
    var skip = shell.querySelector(".s1a-skip");
    skip.addEventListener("click", function (e) { e.preventDefault(); main.focus(); main.scrollIntoView(); });
    shell.querySelectorAll("[data-s1a-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  // ---------- helpers ----------
  function money(n) { return "£" + (n % 1 ? n.toFixed(2) : n); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function enhance(scope, page) {
    var cfg = window.S1A_CONFIG || {};
    // Prices from booking.json wherever data-s1a-price="optionId" appears
    scope.querySelectorAll("[data-s1a-price]").forEach(function (el) {
      var o = findOption(el.getAttribute("data-s1a-price"));
      if (o) el.textContent = money(o.price);
    });
    scope.querySelectorAll("[data-s1a-deposit]").forEach(function (el) { el.textContent = money(cfg.deposit || 0); });
    scope.querySelectorAll("[data-s1a-buffer]").forEach(function (el) { el.textContent = (cfg.bufferMinutes || 30) + " minutes"; });

    // FAQ accordions use <details>, nothing to do. Booking chooser:
    scope.querySelectorAll("[data-s1a-form]").forEach(function (slot) {
      if (cfg.enquiryWebhookUrl) {
        EnquiryForm(slot, cfg);
      } else if (cfg.enquiryFormUrl) {
        slot.innerHTML = '<div class="s1a-form"><iframe src="' + esc(cfg.enquiryFormUrl) + '" title="Send us a message" id="s1a-enquiry-form" data-form-id="' + esc(cfg.enquiryFormUrl.split("/").pop()) + '"></iframe></div>';
        loadEmbedScript();
      } else {
        slot.innerHTML = '<p class="s1a-muted">Email <a href="mailto:' + esc(cfg.email || "") + '">' + esc(cfg.email || "") + "</a>" +
          (cfg.phone ? ' or call <a href="tel:' + esc(cfg.phone.replace(/\s/g, "")) + '">' + esc(cfg.phone) + "</a>" : "") + ".</p>";
      }
    });

    var chooser = scope.querySelector("[data-s1a-chooser]");
    if (chooser) { if (cfg.rentalsUrl) Rentals(chooser, cfg); else Chooser(chooser, cfg); }

    // Quick "Book" links: #/book?type=podcast preselects a type
    scope.querySelectorAll("[data-s1a-video]").forEach(function (slot) {
      var id = (slot.getAttribute("data-s1a-video") || "").replace(/[^a-zA-Z0-9_-]/g, "");
      if (!id) return;
      slot.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
        '?rel=0&cc_load_policy=1" title="' + esc(slot.getAttribute("data-s1a-video-title") || "Video") +
        '" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    });
  }

  // ---------- native enquiry form ----------
  // Our own form, styled like the site. It posts to a GHL inbound webhook; the
  // GHL workflow on that webhook creates or updates the contact and emails the studio.
  function EnquiryForm(slot, cfg) {
    var started = Date.now();
    slot.innerHTML =
      '<form class="s1a-enq" novalidate>' +
      '<div class="s1a-enq__row">' +
      field("first_name", "First name", "text", "given-name", true) +
      field("last_name", "Last name", "text", "family-name", false) +
      "</div>" +
      field("email", "Email", "email", "email", true) +
      field("phone", "Phone <span class=\"s1a-enq__opt\">(optional)</span>", "tel", "tel", false) +
      '<div class="s1a-enq__field"><label for="s1a-enq-message">Your message <span aria-hidden="true">*</span></label>' +
      '<textarea id="s1a-enq-message" name="message" rows="5" required aria-required="true" aria-describedby="s1a-enq-message-hint"></textarea>' +
      '<p class="s1a-enq__hint" id="s1a-enq-message-hint">What would you like to book or ask? Dates, times and any access needs help us reply faster.</p>' +
      '<p class="s1a-enq__error" id="s1a-enq-message-err" hidden></p></div>' +
      '<div class="s1a-enq__trap" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<p class="s1a-enq__small">By sending this you agree to our <a href="#/terms">terms</a>. We use your details only to reply; see our <a href="#/privacy">privacy policy</a>.</p>' +
      '<button class="s1a-btn s1a-btn--primary s1a-btn--lg" type="submit">Send message</button>' +
      '<p class="s1a-enq__status" role="status" aria-live="polite"></p>' +
      "</form>";

    function field(name, label, type, ac, req) {
      return '<div class="s1a-enq__field"><label for="s1a-enq-' + name + '">' + label + (req ? ' <span aria-hidden="true">*</span>' : "") + "</label>" +
        '<input id="s1a-enq-' + name + '" name="' + name + '" type="' + type + '" autocomplete="' + ac + '"' +
        (req ? ' required aria-required="true"' : "") + ' aria-describedby="s1a-enq-' + name + '-err">' +
        '<p class="s1a-enq__error" id="s1a-enq-' + name + '-err" hidden></p></div>';
    }

    var form = slot.querySelector("form");
    var status = form.querySelector(".s1a-enq__status");
    var btn = form.querySelector("button");

    function setError(name, msg) {
      var input = form.elements[name];
      var err = form.querySelector("#s1a-enq-" + name + "-err");
      if (msg) { err.textContent = msg; err.hidden = false; input.setAttribute("aria-invalid", "true"); }
      else { err.hidden = true; input.removeAttribute("aria-invalid"); }
      if (name === "message") input.setAttribute("aria-describedby", msg ? "s1a-enq-message-err s1a-enq-message-hint" : "s1a-enq-message-hint");
      return !msg;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (n) { return (form.elements[n].value || "").trim(); };
      var ok = true, first = null;
      [["first_name", v("first_name") ? "" : "Please enter your first name."],
       ["email", /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email")) ? "" : "Please enter a valid email address."],
       ["message", v("message") ? "" : "Please write a short message."]].forEach(function (c) {
        if (!setError(c[0], c[1])) { ok = false; if (!first) first = c[0]; }
      });
      if (!ok) { form.elements[first].focus(); status.textContent = "Please check the highlighted fields."; return; }

      // Quiet spam checks: bots fill the hidden field or submit instantly
      if (v("website") || Date.now() - started < 3000) { done(); return; }

      btn.disabled = true; btn.textContent = "Sending…"; status.textContent = "";
      var body = new URLSearchParams({
        first_name: v("first_name"), last_name: v("last_name"), email: v("email"), phone: v("phone"),
        message: v("message"), source: "Studio 1A website", page: location.href
      });
      fetch(cfg.enquiryWebhookUrl, { method: "POST", body: body })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); done(); })
        .catch(function () {
          btn.disabled = false; btn.textContent = "Send message";
          status.textContent = "Sorry, that did not send. Please try again, or call us" + (cfg.phone ? " on " + cfg.phone : "") + ".";
        });
    });

    function done() {
      slot.innerHTML = '<div class="s1a-enq s1a-enq--done" tabindex="-1"><h3>Thanks, your message is on its way</h3>' +
        "<p>We usually reply within one working day.</p></div>";
      slot.firstChild.focus();
    }
  }

  function findOption(id) {
    var cfg = window.S1A_CONFIG || {}, found = null;
    (cfg.types || []).forEach(function (t) {
      (t.options || []).forEach(function (o) { if (o.id === id) found = o; });
    });
    return found;
  }

  // ---------- Rentals booking page ----------
  // One GHL Rentals listing handles dates, times, length, add-ons and the deposit.
  // #/book?type=podcast shows a short tip for that kind of booking above it.
  function Rentals(el, cfg) {
    var q = (location.hash.split("?")[1] || "").match(/type=([a-z0-9-]+)/i);
    var hint = q && cfg.rentalsHints ? cfg.rentalsHints[q[1]] : "";
    var links = (cfg.types || []).filter(function (t) { return t.kind === "link"; });
    var html = '<div class="s1a-rentwrap">' + (hint ? '<p class="s1a-rent__hint" role="note">' + esc(hint) + "</p>" : "") +
      '<div class="s1a-rent__intro">' +
      '<ol class="s1a-rent__how" aria-label="How booking works">' +
      "<li><strong>Pick your times.</strong> Only free times show, with " + esc((cfg.bufferMinutes || 30) + " minutes") + " kept clear between bookings.</li>" +
      "<li><strong>Add extras.</strong> A videographer or podcast set-up, if you want them.</li>" +
      "<li><strong>Confirm.</strong> You get an email straight away. The " + money(cfg.deposit || 0) + " security deposit is refunded after your session.</li>" +
      "</ol>" +
      "</div>" +
      '<div class="s1a-rent"><iframe src="' + esc(cfg.rentalsUrl) + '" title="Book Studio 1A: choose dates, times and extras" loading="eager"></iframe></div>' +
      "</div>" +
      '<p class="s1a-muted s1a-rent__alt">Booking form not showing? <a href="' + esc(cfg.rentalsUrl) + '" target="_blank" rel="noopener">Open it in a new tab</a>.</p>';
    if (links.length) {
      html += '<ul class="s1a-rent__links">';
      links.forEach(function (t) {
        html += '<li><a class="s1a-card s1a-card--link" href="' + esc(t.href) + '"><strong>' + esc(t.name) + "</strong><span>" + esc(t.lead) + "</span></a></li>";
      });
      html += "</ul>";
    }
    el.innerHTML = html;
    // GHL opens its booking sheet at the bottom of the frame. When someone taps into the frame
    // while part of it is off screen, line the frame up under the header so the sheet is in view.
    var frame = el.querySelector(".s1a-rent iframe");
    // On phones GHL pins its Book now bar to the bottom of the frame, so size the frame to end
    // at the bottom of the screen: the bar is then visible without scrolling.
    var phone = window.matchMedia("(max-width: 900px)");
    var lastW = 0;
    var fit = function () {
      if (!frame.isConnected) { window.removeEventListener("resize", fit); return; }
      if (window.innerWidth === lastW) return; // ignore iOS toolbar show/hide
      lastW = window.innerWidth;
      if (!phone.matches) { frame.style.height = ""; return; }
      var head = (shell.querySelector(".s1a-header") || {}).offsetHeight || 0;
      var top = frame.getBoundingClientRect().top + window.scrollY;
      var h = Math.min(window.innerHeight - top - 12, window.innerHeight - head - 12);
      frame.style.height = Math.max(440, h) + "px";
    };
    window.addEventListener("resize", fit);
    requestAnimationFrame(fit);
    var snap = function () {
      if (!frame.isConnected) { window.removeEventListener("blur", snap); return; }
      setTimeout(function () {
        if (document.activeElement !== frame) return;
        var r = frame.getBoundingClientRect();
        var head = (shell.querySelector(".s1a-header") || {}).offsetHeight || 0;
        if (r.top < head - 2 || r.bottom > window.innerHeight + 2) {
          window.scrollTo({ top: window.scrollY + r.top - head - 8, behavior: "smooth" });
        }
      }, 0);
    };
    window.addEventListener("blur", snap);
  }

  // ---------- booking chooser ----------
  // Step 1: what are you booking  →  Step 2: how long / which package
  // Step 3: date, time and payment inside the GHL calendar for that option.
  function Chooser(el, cfg) {
    var types = cfg.types || [];
    var state = { type: null, option: null, step: 1 };
    var q = (location.hash.split("?")[1] || "").match(/type=([a-z0-9-]+)/i);
    if (q) {
      var pre = types.filter(function (t) { return t.id === q[1]; })[0];
      if (pre) { state.type = pre; state.step = pre.options && pre.options.length === 1 ? 3 : 2; if (state.step === 3) state.option = pre.options[0]; }
    }

    var stepsEl = el.querySelector(".s1a-steps");
    var body = el.querySelector(".s1a-chooser__body");
    var summary = el.querySelector(".s1a-summary");
    var live = el.querySelector(".s1a-live");

    function go(step) {
      state.step = step;
      draw();
      var h = body.querySelector("h2");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      var top = el.getBoundingClientRect().top + window.pageYOffset - 100;
      if (Math.abs(window.pageYOffset - top) > 80) window.scrollTo({ top: top, behavior: "smooth" });
    }

    function drawSteps() {
      var labels = ["Choose your booking", "Length or package", "Date, time and payment"];
      stepsEl.innerHTML = labels.map(function (l, i) {
        var n = i + 1, cls = n < state.step ? "is-done" : n === state.step ? "is-current" : "";
        return '<li class="' + cls + '"' + (n === state.step ? ' aria-current="step"' : "") +
          '><span class="s1a-steps__n" aria-hidden="true">' + (n < state.step ? "✓" : n) + "</span>" +
          '<span class="s1a-steps__l"><span class="s1a-sr">Step ' + n + " of 3: </span>" + l + "</span></li>";
      }).join("");
    }

    function drawSummary() {
      if (!state.type) {
        summary.innerHTML = '<h3>Your booking</h3><p class="s1a-muted">Choose what you would like to book and we will show the price here.</p>' + assurance();
        return;
      }
      var o = state.option;
      var rows = '<div class="s1a-summary__row"><span>Booking</span><strong>' + esc(state.type.name) + "</strong></div>";
      if (o) {
        rows += '<div class="s1a-summary__row"><span>Option</span><strong>' + esc(o.label) + "</strong></div>";
        rows += '<div class="s1a-summary__row"><span>Studio time</span><strong>' + esc(o.duration) + "</strong></div>";
        rows += '<div class="s1a-summary__row"><span>Price</span><strong>' + money(o.price) + "</strong></div>";
        if (cfg.deposit) rows += '<div class="s1a-summary__row"><span>Refundable deposit</span><strong>' + money(cfg.deposit) + "</strong></div>";
        rows += '<div class="s1a-summary__row s1a-summary__total"><span>' + (cfg.paymentsOnline ? "Total today" : "Total") + "</span><strong>" + money(o.price + (cfg.deposit || 0)) + "</strong></div>";
      }
      summary.innerHTML = "<h3>Your booking</h3>" + rows + assurance();
    }

    function assurance() {
      return '<ul class="s1a-assure">' +
        "<li>Only free times are shown, so there is no double booking.</li>" +
        "<li>" + (cfg.bufferMinutes || 30) + " minutes is kept free between bookings for set-up and cleaning.</li>" +
        (cfg.deposit ? "<li>The " + money(cfg.deposit) + " deposit is refunded within " + (cfg.depositRefundDays || 3) + " working days of your session.</li>" : "") +
        (cfg.paymentsOnline ? "<li>Secure card payment by Stripe.</li>" : "<li>We will confirm your booking and send a secure payment link.</li>") + "</ul>";
    }

    function card(attrs, title, lead, meta, extraClass) {
      return '<li><button type="button" class="s1a-choice ' + (extraClass || "") + '" ' + attrs + ">" +
        '<span class="s1a-choice__title">' + title + "</span>" +
        (lead ? '<span class="s1a-choice__lead">' + lead + "</span>" : "") +
        (meta ? '<span class="s1a-choice__meta">' + meta + "</span>" : "") + "</button></li>";
    }

    function step1() {
      var html = '<h2>What would you like to book?</h2><p class="s1a-muted">Pick the one that fits best. You can add notes for us at the end.</p><ul class="s1a-choices">';
      types.forEach(function (t) {
        var from = t.options && t.options.length ? "From " + money(Math.min.apply(null, t.options.map(function (o) { return o.price; }))) : (t.metaText || "");
        html += card('data-type="' + t.id + '"' + (state.type && state.type.id === t.id ? ' aria-pressed="true"' : ""), esc(t.name), esc(t.lead), from, t.kind === "link" ? "s1a-choice--quiet" : "");
      });
      return html + "</ul>";
    }

    function step2() {
      var t = state.type;
      var html = '<button type="button" class="s1a-back" data-back="1">← Change booking type</button>' +
        "<h2>" + esc(t.question || "Choose an option") + "</h2>" +
        (t.help ? '<p class="s1a-muted">' + esc(t.help) + "</p>" : "") + '<ul class="s1a-choices s1a-choices--options">';
      t.options.forEach(function (o) {
        html += card('data-option="' + o.id + '"', esc(o.label), o.detail ? esc(o.detail) : "", money(o.price));
      });
      return html + "</ul>";
    }

    function step3() {
      var t = state.type, o = state.option;
      var back = t.options.length > 1 ? 2 : 1;
      var html = '<button type="button" class="s1a-back" data-back="' + back + '">← ' + (back === 2 ? "Change option" : "Change booking type") + "</button>" +
        "<h2>Pick a date and time</h2>" +
        '<p class="s1a-muted">' + esc(state.type.name) + ", " + esc(o.label.toLowerCase()) + (o.label === o.duration ? "" : " (" + esc(o.duration) + ")") + ". Times shown are the start time. Then add your details" + (cfg.paymentsOnline ? " and pay securely to confirm." : " to request it.") + "</p>";
      if (o.calendarUrl) {
        html += '<div class="s1a-cal"><iframe src="' + esc(o.calendarUrl) + '" title="Choose a date and time for ' + esc(o.label) +
          '" scrolling="no" id="s1a-cal-' + esc(o.id) + '"></iframe></div>';
      } else {
        html += '<div class="s1a-soon"><h3>Online booking opens very soon</h3>' +
          "<p>We are putting the finishing touches to live availability. Tell us when you would like to come in and we will hold the time for you.</p>" +
          '<p><a class="s1a-btn s1a-btn--primary" href="#/contact">Send us your preferred time</a></p></div>';
      }
      return html;
    }

    function draw() {
      drawSteps();
      body.innerHTML = state.step === 1 ? step1() : state.step === 2 ? step2() : step3();
      drawSummary();
      if (state.step === 3 && state.option && state.option.calendarUrl) loadEmbedScript();
      live.textContent = "Step " + state.step + " of 3";
    }

    body.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-back")) { var to = +b.getAttribute("data-back"); if (to === 1) { state.option = null; } go(to); return; }
      if (b.hasAttribute("data-type")) {
        var t = types.filter(function (x) { return x.id === b.getAttribute("data-type"); })[0];
        if (t.kind === "link") { location.hash = t.href; return; }
        state.type = t; state.option = null;
        if (t.options.length === 1) { state.option = t.options[0]; go(3); } else go(2);
        return;
      }
      if (b.hasAttribute("data-option")) {
        state.option = state.type.options.filter(function (o) { return o.id === b.getAttribute("data-option"); })[0];
        go(3);
      }
    });

    draw();
  }

  var embedLoaded = false;
  function loadEmbedScript() {
    // GHL's helper resizes the booking iframe to fit its content
    if (embedLoaded) return;
    embedLoaded = true;
    var cfg = window.S1A_CONFIG || {};
    var s = document.createElement("script");
    s.src = (cfg.ghlOrigin || "https://app.positivesigns.uk") + "/js/form_embed.js";
    s.async = true;
    document.body.appendChild(s);
  }
})();
