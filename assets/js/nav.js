/**
 * Site nav — IST clock, mobile menu, active link state.
 */
(function () {
  "use strict";

  var MENU_LINKS = [
    { href: "/#about", label: "About", nav: "about" },
    { href: "/#services", label: "Services", nav: "services" },
    { href: "/case-studies/", label: "Case Studies", nav: "case-studies" },
    { href: "/#experience", label: "Experience", nav: "experience" },
    { href: "/insights/", label: "Insights", nav: "insights" },
    { href: "/blog/", label: "Blog", nav: "blog" },
    { href: "/work-with-me/", label: "Work With Me", nav: "work-with-me" },
    { href: "/#contact", label: "Contact", nav: "contact" }
  ];

  function currentNavKey() {
    var page = document.body.getAttribute("data-page");
    if (page) return page;
    var path = window.location.pathname.replace(/\/$/, "") || "/";
    if (path === "/" || path === "/index.html") return "home";
    if (path.indexOf("/blog") === 0) return "blog";
    if (path.indexOf("/case-studies") === 0) return "case-studies";
    if (path.indexOf("/insights") === 0) return "insights";
    if (path.indexOf("/work-with-me") === 0) return "work-with-me";
    if (path.indexOf("/services") === 0) return "services";
    if (path.indexOf("/portfolio") === 0) return "portfolio";
    return "";
  }

  function markActive() {
    var key = currentNavKey();
    if (!key) return;
    document.querySelectorAll(".site-menu-link[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === key) {
        a.classList.add("is-active");
        a.setAttribute("aria-current", "page");
      }
    });
  }

  function startClock() {
    var nodes = document.querySelectorAll("[data-nav-clock]");
    if (!nodes.length) return;
    function tick() {
      var parts = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(new Date());
      nodes.forEach(function (el) {
        el.textContent = parts + " IST";
      });
    }
    tick();
    setInterval(tick, 1000);
  }

  function bindMobile() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var panel = document.querySelector("[data-nav-mobile]");
    if (!toggle || !panel) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      document.documentElement.classList.toggle("site-nav-open", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(panel.hidden);
    });

    panel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        setOpen(false);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    markActive();
    startClock();
    bindMobile();
  });
})();

/**
 * Sketchbook touches for static pages (styles live in assets/css/sketch.css):
 * the page's h1 gets its last word inked in yellow with a hand-drawn underline,
 * plus a small star; both draw in when the heading is on screen.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("sk-js");

  var HL = "stroke:rgb(var(--sk-hl-ink))";
  var STAR =
    '<svg class="sk-svg sk-draw sk-h1-star" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
    '<g class="sk-star" style="--d:.5s">' +
    '<defs><radialGradient id="sk-h1-glow"><stop offset="0" style="stop-color:rgb(var(--sk-hl));stop-opacity:.9"/>' +
    '<stop offset="1" style="stop-color:rgb(var(--sk-hl));stop-opacity:0"/></radialGradient></defs>' +
    '<circle class="sk-star-glow" cx="50" cy="50" r="46" style="fill:url(#sk-h1-glow)"/>' +
    '<circle class="sk-star-dot" cx="50" cy="50" r="5" style="fill:rgb(var(--sk-hl-ink))"/>' +
    '<path class="sk-star-body" stroke-width="5" style="' + HL + '" d="M50 12C52 38 60 47 88 50C60 53 52 62 50 90C48 62 40 53 12 50C40 47 48 38 50 12Z"/>' +
    '<g class="sk-star-rays" stroke-width="5" style="' + HL + '"><path d="M84 14L92 7"/><path d="M96 34L100 33"/><path d="M7 86L14 80"/></g>' +
    "</g></svg>";

  function markHeading(h1) {
    if (!h1 || h1.dataset.skMarked) return;
    h1.dataset.skMarked = "1";
    var last = h1.lastChild;
    while (last && last.nodeType === 3 && !last.textContent.trim()) last = last.previousSibling;
    if (last && last.nodeType === 3 && !h1.querySelector(".grad")) {
      var text = last.textContent.replace(/\s+$/, "");
      var cut = text.lastIndexOf(" ");
      if (cut > 0) {
        var word = document.createElement("span");
        word.className = "sk-h1-mark sk-under";
        word.textContent = text.slice(cut + 1);
        last.textContent = text.slice(0, cut + 1);
        h1.insertBefore(word, last.nextSibling);
      }
    }
    h1.insertAdjacentHTML("beforeend", STAR);
  }

  function observe() {
    var targets = document.querySelectorAll(".sk-under, .sk-draw");
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    targets.forEach(function (el) { io.observe(el); });
  }

  function addLinkedIn() {
    var meta = document.querySelector(".site-nav-meta");
    if (!meta || meta.querySelector(".site-linkedin")) return;
    var a = document.createElement("a");
    a.className = "site-linkedin";
    a.href = "https://www.linkedin.com/in/samadhan-mishra/";
    a.target = "_blank";
    a.rel = "noreferrer";
    a.setAttribute("aria-label", "LinkedIn profile");
    a.innerHTML =
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" transform="translate(1.5 0)" d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.4 8h4.2v14H.4V8zm7.1 0h4v1.9h.06c.56-1.06 1.93-2.18 3.97-2.18 4.25 0 5.04 2.8 5.04 6.44V22h-4.2v-6.9c0-1.65-.03-3.77-2.3-3.77-2.3 0-2.65 1.8-2.65 3.65V22H7.5V8z"/></svg>';
    meta.insertBefore(a, meta.firstChild);
  }

  function addScript(src) {
    if (document.querySelector('script[src="' + src + '"]')) return;
    var s = document.createElement("script");
    s.src = src;
    document.body.appendChild(s);
  }

  function addSkipLink() {
    var target = document.querySelector("main, .cg-article-shell, article");
    if (!target || document.querySelector(".k-skip")) return;
    if (!target.id) target.id = "main-content";
    target.setAttribute("tabindex", "-1");
    var a = document.createElement("a");
    a.className = "k-skip";
    a.href = "#" + target.id;
    a.textContent = "Skip to content";
    document.body.insertBefore(a, document.body.firstChild);
  }

  function init() {
    addSkipLink();
    addLinkedIn();
    addScript("/assets/js/boat.js");
    addScript("/assets/js/knowledge.js");
    markHeading(document.querySelector("main h1, .cg-main h1, h1:not(.site-nav h1)"));
    observe();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
