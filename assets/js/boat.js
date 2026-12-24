/**
 * Persistent footer strip: a hand-drawn waterline with a paper boat drifting across.
 * Shared by the React homepage and every static page; styles in assets/css/sketch.css (.sk-boat).
 */
(function () {
  "use strict";

  function mount() {
    if (document.querySelector(".sk-boat")) return;
    var el = document.createElement("div");
    el.className = "sk-boat";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<div class="sk-water sk-water--back"></div>' +
      '<div class="sk-water"></div>' +
      '<div class="sk-boat-track"><div class="sk-boat-bob">' +
      '<svg viewBox="0 0 64 40" width="52" height="33" focusable="false">' +
      '<path class="sk-boat-paper" d="M17 21.5C21 15 26 9 31 3C34.5 9 38.5 15 43 21.5Z"/>' +
      '<path class="sk-boat-paper" d="M3 21C20 22.5 44 21 61 21.5C57 27 53 32 49 36C38 37.5 26 37 15 36C11 31 7 26 3 21Z"/>' +
      '<path class="sk-boat-fold" d="M31 3.5C30.4 10 30.6 16 31.2 21"/>' +
      '<path class="sk-boat-fold" d="M15 28.5C26 29.5 38 29.2 51 28.5"/>' +
      "</svg></div></div>";
    document.body.appendChild(el);
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
