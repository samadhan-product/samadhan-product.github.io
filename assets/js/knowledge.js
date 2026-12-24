/* Blog layer: search (Ctrl/Cmd+K), tags, save for later, reading history,
   continue reading and the blog hub library. Progressive enhancement over the
   static pages; every post stays fully readable without it. */
(function () {
  "use strict";
  if (window.__knowledge) return;
  window.__knowledge = true;

  var DATA_URL = "/assets/data/knowledge.json";
  var SEARCH_URL = "/assets/data/search-index.json";
  var FINISHED = 90; // % read after which "continue" suggests the next post in the series
  var path = location.pathname.replace(/index\.html$/, "");

  /* ---------- storage: device-local, survives corrupt or blocked storage ---------- */
  var store = (function () {
    var mem = {}, ok = true;
    try { localStorage.setItem("k:t", "1"); localStorage.removeItem("k:t"); } catch (e) { ok = false; }
    return {
      ok: ok,
      get: function (k) {
        try {
          var v = JSON.parse(ok ? localStorage.getItem("k:" + k) : mem[k]);
          return v && typeof v === "object" ? v : {};
        } catch (e) { return {}; }
      },
      set: function (k, v) {
        var s = JSON.stringify(v);
        if (ok) { try { localStorage.setItem("k:" + k, s); return; } catch (e) { /* quota: fall through */ } }
        mem[k] = s;
      },
    };
  })();
  function reads() { return store.get("reads"); }
  function saved() { return store.get("saved"); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function announce(msg) {
    var live = document.getElementById("k-live");
    if (!live) { live = el('<p id="k-live" class="k-sr" aria-live="polite"></p>'); document.body.appendChild(live); }
    live.textContent = "";
    setTimeout(function () { live.textContent = msg; }, 30);
  }

  var dataP, searchP;
  function getJson(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadData() {
    return dataP || (dataP = getJson(DATA_URL).then(index).catch(function (e) { dataP = null; throw e; }));
  }
  function loadSearch() {
    return searchP || (searchP = Promise.all([loadData(), getJson(SEARCH_URL)]).then(function (res) {
      res[0].items.forEach(function (i) { i.sections = res[1][i.id] || []; });
      return res[0];
    }).catch(function (e) { searchP = null; throw e; }));
  }
  function index(d) {
    d.byId = {}; d.byUrl = {};
    d.items.forEach(function (i) { d.byId[i.id] = i; d.byUrl[i.url] = i; });
    d.posts = d.items.filter(function (i) { return i.type === "post"; });
    return d;
  }

  function label(it) { return it.type === "post" ? "AI Learning · Part " + it.part : "Series"; }
  function resumeUrl(D, id) {
    var r = reads()[id];
    return D.byId[id].url + (r && r.section && (r.pct || 0) < FINISHED ? "#" + r.section : "");
  }
  // Most recent post; once it's essentially finished, the next one in the series.
  function continuePick(D) {
    var r = reads(), last = null;
    Object.keys(r).forEach(function (id) { if (D.byId[id] && D.byId[id].type === "post" && (!last || r[id].at > r[last].at)) last = id; });
    if (!last) return null;
    if ((r[last].pct || 0) < FINISHED) return { id: last, next: false };
    var i = D.posts.indexOf(D.byId[last]);
    return D.posts[i + 1] ? { id: D.posts[i + 1].id, next: true, after: last } : null;
  }

  /* ---------- search ---------- */
  var SYNONYMS = {
    rag: "retrieval", retrieval: "rag", llm: "language model", llms: "language model",
    rlhf: "human feedback", cot: "chain of thought", eval: "evaluation", evals: "evaluation",
    cost: "pricing", pricing: "cost", gpt: "openai", claude: "anthropic", gemini: "google",
  };
  function norm(s) { return String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, ""); }
  function tokens(q) { return norm(q).split(/[^a-z0-9]+/).filter(function (t) { return t.length > 1 || /\d/.test(t); }); }

  function search(D, q) {
    var qn = norm(q).trim(), toks = tokens(q);
    if (!toks.length) return [];
    var out = [];
    D.items.forEach(function (it) {
      var title = norm(it.title), meta = norm(it.summary + " " + (it.tags || []).join(" "));
      var score = 0, hit = null, all = true;
      if (title === qn) score += 200; else if (title.indexOf(qn) > -1) score += 80;
      toks.forEach(function (t) {
        var got = 0;
        [t, SYNONYMS[t]].forEach(function (w) {
          if (!w) return;
          if (title.indexOf(w) > -1) got += 20;
          if (meta.indexOf(w) > -1) got += 6;
          (it.sections || []).forEach(function (s) {
            var g = (norm(s.title).indexOf(w) > -1 ? 8 : 0) + (norm(s.headings).indexOf(w) > -1 ? 3 : 0) + (norm(s.text).indexOf(w) > -1 ? 1 : 0);
            if (g) { got += g; if (!hit || g > hit.g) hit = { s: s, g: g, w: w }; }
          });
        });
        if (!got) all = false;
        score += got;
      });
      // A whole-phrase hit in a section heading is the strongest signal for multi-word queries.
      if (toks.length > 1) (it.sections || []).forEach(function (s) {
        var g = norm(s.title).indexOf(qn) > -1 ? 60 : norm(s.text).indexOf(qn) > -1 ? 12 : 0;
        if (!g) return;
        score += g;
        if (!hit || g + 10 > hit.g) hit = { s: s, g: g + 10, w: toks[0] };
      });
      if (all && score) out.push({ item: it, score: score, section: hit && hit.g >= 3 ? hit.s : null, from: hit && hit.s, word: hit && hit.w });
    });
    return out.sort(function (a, b) { return b.score - a.score; });
  }
  function excerpt(r, q) {
    var src = r.from ? r.from.text : r.item.summary || "";
    var i = norm(src).indexOf(r.word || tokens(q)[0] || "");
    var start = Math.max(0, i - 60);
    var safe = esc((start ? "…" : "") + src.slice(start, start + 170) + (src.length > start + 170 ? "…" : ""));
    tokens(q).forEach(function (t) {
      if (t.length > 2) safe = safe.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>");
    });
    return safe;
  }
  function resultHref(r) { return r.item.url + (r.section ? "#" + r.section.id : ""); }

  var dlg, input, list, status, active = -1, results = [], opener;
  function openSearch() {
    if (!dlg) buildSearch();
    opener = document.activeElement;
    if (!dlg.open) dlg.showModal();
    input.focus();
    input.select();
    runSearch();
  }
  function buildSearch() {
    dlg = el(
      '<dialog class="k-search" aria-label="Search the blog">' +
      '<form method="dialog" class="k-search-form" role="search">' +
      '<label class="k-sr" for="k-q">Search posts</label>' +
      '<input id="k-q" type="search" autocomplete="off" spellcheck="false" placeholder="Search posts, topics, concepts…" role="combobox" aria-expanded="false" aria-controls="k-results" aria-autocomplete="list" />' +
      '<button type="button" class="k-search-clear" aria-label="Clear search">Clear</button>' +
      '<button type="button" class="k-search-close" aria-label="Close search">Esc</button>' +
      "</form>" +
      '<p class="k-search-status" aria-live="polite"></p>' +
      '<ul id="k-results" class="k-results" role="listbox" aria-label="Search results"></ul>' +
      '<p class="k-search-foot"><kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <a href="/blog/#library">All posts</a></p>' +
      "</dialog>"
    );
    document.body.appendChild(dlg);
    input = dlg.querySelector("input");
    list = dlg.querySelector(".k-results");
    status = dlg.querySelector(".k-search-status");
    var t;
    input.addEventListener("input", function () { clearTimeout(t); t = setTimeout(runSearch, 90); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (results.length) setActive((active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        var a = list.querySelectorAll("a")[active];
        if (a) a.click();
        else if (input.value.trim()) location.href = "/blog/?q=" + encodeURIComponent(input.value.trim()) + "#library";
      }
    });
    dlg.querySelector(".k-search-clear").addEventListener("click", function () { input.value = ""; runSearch(); input.focus(); });
    dlg.querySelector(".k-search-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { if (opener && opener.focus) opener.focus(); });
    list.addEventListener("click", function (e) { if (e.target.closest("a")) dlg.close(); });
  }
  function setActive(i) {
    var opts = list.querySelectorAll('[role="option"]');
    opts.forEach(function (o, j) { o.setAttribute("aria-selected", String(j === i)); });
    active = i;
    if (opts[i]) { input.setAttribute("aria-activedescendant", opts[i].id); opts[i].scrollIntoView({ block: "nearest" }); }
  }
  function runSearch() {
    var q = input.value.trim();
    active = -1;
    input.removeAttribute("aria-activedescendant");
    if (!q) {
      results = [];
      list.innerHTML = "";
      status.textContent = "Type to search every published post and section.";
      input.setAttribute("aria-expanded", "false");
      return;
    }
    status.textContent = "Searching…";
    loadSearch().then(function (D) {
      if (input.value.trim() !== q) return;
      results = search(D, q).slice(0, 8);
      input.setAttribute("aria-expanded", String(results.length > 0));
      status.textContent = results.length
        ? results.length + (results.length === 8 ? "+" : "") + " result" + (results.length === 1 ? "" : "s")
        : "No published post matches “" + q + "”. Try a broader term, or browse all posts.";
      list.innerHTML = results.map(function (r, i) {
        return '<li id="k-opt-' + i + '" role="option" aria-selected="false"><a href="' + esc(resultHref(r)) + '">' +
          '<span class="k-res-type">' + esc(label(r.item)) + "</span>" +
          '<span class="k-res-title">' + esc(r.item.title) + "</span>" +
          (r.section ? '<span class="k-res-sec">§ ' + esc(r.section.title) + "</span>" : "") +
          '<span class="k-res-ex">' + excerpt(r, q) + "</span></a></li>";
      }).join("");
      if (results.length) setActive(0);
    }, function () {
      status.innerHTML = 'Search is unavailable right now. <button type="button" class="k-link-btn">Retry</button>';
      status.querySelector("button").addEventListener("click", runSearch);
    });
  }
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      openSearch();
    }
  });
  function addNavSearch() {
    var meta = document.querySelector(".site-nav-meta");
    if (!meta || meta.querySelector(".k-nav-search")) return;
    var mac = /Mac|iPhone|iPad/.test(navigator.platform);
    var b = el('<button type="button" class="k-nav-search" aria-label="Search the blog (' + (mac ? "Command" : "Control") + ' K)" aria-keyshortcuts="' + (mac ? "Meta+K" : "Control+K") + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<span class="k-nav-search-key" aria-hidden="true">' + (mac ? "⌘" : "Ctrl") + " K</span></button>");
    b.addEventListener("click", openSearch);
    meta.insertBefore(b, meta.firstChild);
  }

  /* ---------- post page ---------- */
  function scrollToHash() {
    if (!location.hash) return;
    var t;
    try { t = document.querySelector(decodeURIComponent(location.hash)); } catch (e) { return; }
    if (t) t.scrollIntoView({ block: "start", behavior: "instant" });
  }
  function navHeight() {
    var n = document.querySelector(".site-nav");
    document.documentElement.style.setProperty("--k-nav-h", (n ? n.offsetHeight : 64) + "px");
  }

  function syncSave(id) {
    var on = !!saved()[id];
    document.querySelectorAll(".k-save").forEach(function (b) {
      b.setAttribute("aria-pressed", String(on));
      b.innerHTML = '<span aria-hidden="true">' + (on ? "★" : "☆") + "</span> " + (on ? "Saved" : "Save for later");
    });
  }

  function initPost(D, post) {
    var article = document.querySelector(".cg-article-content");
    if (!article) return;
    document.body.classList.add("k-post");
    navHeight();
    addEventListener("resize", navHeight, { passive: true });

    // Mobile: one "On this page" control instead of the full list above the article.
    var tocSrc = document.querySelector(".cg-toc-list");
    if (tocSrc) {
      var body = el('<nav aria-label="On this page"></nav>');
      body.appendChild(tocSrc.cloneNode(true));
      var d = el('<dialog class="k-drawer" aria-label="On this page"><div class="k-drawer-head"><p class="k-drawer-title">On this page</p><button type="button" class="k-drawer-close" aria-label="Close On this page">Close</button></div><div class="k-drawer-body"></div></dialog>');
      d.querySelector(".k-drawer-body").appendChild(body);
      document.body.appendChild(d);
      var bar = el('<div class="k-mbar"><button type="button" class="k-mbar-btn" aria-haspopup="dialog" aria-expanded="false">On this page</button></div>');
      var btn = bar.querySelector("button");
      btn.addEventListener("click", function () { d.showModal(); btn.setAttribute("aria-expanded", "true"); });
      d.addEventListener("close", function () { btn.setAttribute("aria-expanded", "false"); btn.focus(); });
      d.querySelector(".k-drawer-close").addEventListener("click", function () { d.close(); });
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
      body.addEventListener("click", function (e) {
        var a = e.target.closest("a[href^='#']");
        if (!a) return;
        e.preventDefault();
        d.close();
        history.pushState(null, "", a.getAttribute("href"));
        scrollToHash();
      });
      var shell = document.querySelector(".cg-article-shell");
      shell.parentNode.insertBefore(bar, shell);
    }

    var anchor = document.querySelector(".k-tags") || document.querySelector(".cg-article-meta");
    anchor.parentNode.insertBefore(el('<div class="k-actions"><button type="button" class="k-act k-save" aria-pressed="false"></button></div>'), anchor.nextSibling);
    var next = document.getElementById("next");
    if (next) next.insertBefore(el('<div class="k-actions k-actions-end"><button type="button" class="k-act k-save" aria-pressed="false"></button></div>'), next.querySelector("h2").nextSibling);
    syncSave(post.id);
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".k-save")) return;
      var map = saved();
      if (map[post.id]) delete map[post.id]; else map[post.id] = Date.now();
      store.set("saved", map);
      syncSave(post.id);
      announce(map[post.id] ? "Saved for later." : "Removed from saved.");
    });

    related(D, post, next || article);
    trackReading(post, article);
  }

  function related(D, post, host) {
    var pool = D.posts.filter(function (x) { return x !== post; }).map(function (x) {
      var shared = x.tags.filter(function (t) { return post.tags.indexOf(t) > -1; });
      return { x: x, shared: shared, dist: Math.abs(x.part - post.part) };
    }).filter(function (r) { return r.shared.length; }).sort(function (a, b) {
      return b.shared.length - a.shared.length || a.dist - b.dist;
    }).slice(0, 3);
    if (!pool.length) return;
    host.appendChild(el('<div class="k-related"><h3>Related posts</h3><ul>' + pool.map(function (r) {
      return '<li><a href="' + r.x.url + '"><span class="k-res-title">' + esc(r.x.title) +
        '</span><span class="k-res-sec">Also tagged: ' + esc(r.shared.join(", ")) + "</span></a></li>";
    }).join("") + "</ul></div>"));
  }

  // Saves the section being read (stable id, not pixels) and article-relative progress.
  function trackReading(post, article) {
    var secs = [].slice.call(article.querySelectorAll(":scope > section[id]"));
    var t = 0;
    function save() {
      var mark = innerHeight * 0.3, current = null;
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= mark) current = s.id; });
      var r = article.getBoundingClientRect();
      var pct = Math.max(0, Math.min(100, Math.round(((mark - r.top) / r.height) * 100)));
      var all = reads(), prev = all[post.id] || {};
      all[post.id] = { at: Date.now(), section: current || prev.section || null, pct: Math.max(pct, prev.pct || 0) };
      store.set("reads", all);
    }
    save();
    addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(save, 400); }, { passive: true });
    addEventListener("pagehide", save);
  }

  function initSeries(D) {
    var pick = continuePick(D), btn = document.querySelector(".cg-hero-actions .cg-btn.primary");
    if (!btn || !pick) return;
    var p = D.byId[pick.id];
    btn.href = resumeUrl(D, pick.id);
    btn.textContent = pick.next ? "Next: Part " + p.part : "Continue Part " + p.part;
    btn.setAttribute("aria-label", (pick.next ? "Read next: " : "Continue reading: ") + p.title);
  }

  /* ---------- blog hub: continue, all posts (tags in URL), saved, history ---------- */
  function initHub() {
    var lib = document.getElementById("library");
    if (!lib) return;
    var form = document.querySelector(".k-hub-search"), q = form && form.querySelector("input");
    var tagsEl = lib.querySelector(".k-topics"), out = lib.querySelector(".k-list");
    var count = lib.querySelector(".k-count"), activeF = lib.querySelector(".k-active"), sort = lib.querySelector(".k-sort");

    function state() {
      var u = new URLSearchParams(location.search);
      return { q: u.get("q") || "", tags: u.getAll("topic"), sort: u.get("sort") || "" };
    }
    function push(st, replace) {
      var u = new URLSearchParams();
      if (st.q) u.set("q", st.q);
      st.tags.forEach(function (t) { u.append("topic", t); });
      if (st.sort) u.set("sort", st.sort);
      history[replace ? "replaceState" : "pushState"]({ k: 1 }, "", location.pathname + (u.toString() ? "?" + u : "") + "#library");
      render();
    }

    out.innerHTML = '<li class="k-empty">Loading posts…</li>';
    loadSearch().then(function (D) {
      var allTags = [];
      D.posts.forEach(function (p) { p.tags.forEach(function (t) { if (allTags.indexOf(t) < 0) allTags.push(t); }); });
      allTags.sort();

      lib.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-tag], button[data-clear]");
        if (!b) return;
        var st = state();
        if (b.dataset.tag) {
          var i = st.tags.indexOf(b.dataset.tag);
          if (i > -1) st.tags.splice(i, 1); else st.tags.push(b.dataset.tag);
        }
        if (b.dataset.clear === "all") { st = { q: "", tags: [], sort: "" }; if (q) q.value = ""; }
        if (b.dataset.clear === "q") { st.q = ""; if (q) q.value = ""; }
        push(st);
      });
      sort.addEventListener("change", function () { var st = state(); st.sort = sort.value === "newest" ? "" : sort.value; push(st); });
      if (form) {
        var t;
        q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { var st = state(); st.q = q.value.trim(); push(st, true); }, 200); });
        form.addEventListener("submit", function (e) { e.preventDefault(); var st = state(); st.q = q.value.trim(); push(st); });
      }
      addEventListener("popstate", function () { if (q) q.value = state().q; render(); });

      render = function () {
        var st = state();
        if (q && document.activeElement !== q) q.value = st.q;
        tagsEl.innerHTML = allTags.map(function (t) {
          var n = D.posts.filter(function (p) { return p.tags.indexOf(t) > -1; }).length;
          return '<button type="button" class="k-chip" data-tag="' + esc(t) + '" aria-pressed="' + (st.tags.indexOf(t) > -1) + '">' + esc(t) + ' <span class="k-chip-n">' + n + "</span></button>";
        }).join("");
        sort.value = st.q && !st.sort ? "relevance" : st.sort || "newest";
        sort.querySelector('[value="relevance"]').disabled = !st.q;

        var rows = (st.q ? search(D, st.q) : D.posts.map(function (p) { return { item: p }; })).filter(function (r) {
          return r.item.type === "post" && st.tags.every(function (t) { return r.item.tags.indexOf(t) > -1; });
        });
        if (sort.value === "newest") rows.sort(function (a, b) { return b.item.part - a.item.part; });
        if (sort.value === "order") rows.sort(function (a, b) { return a.item.part - b.item.part; });

        var chips = (st.q ? ['<button type="button" class="k-chip is-on" data-clear="q" aria-label="Remove search ' + esc(st.q) + '">“' + esc(st.q) + '” ✕</button>'] : [])
          .concat(st.tags.map(function (t) { return '<button type="button" class="k-chip is-on" data-tag="' + esc(t) + '" aria-label="Remove tag ' + esc(t) + '">' + esc(t) + " ✕</button>"; }));
        activeF.innerHTML = chips.length ? chips.join("") + '<button type="button" class="k-link-btn" data-clear="all">Clear all</button>' : "";
        count.textContent = rows.length + " post" + (rows.length === 1 ? "" : "s");
        out.innerHTML = rows.length ? rows.map(function (r) {
          var p = r.item, rd = reads()[p.id];
          return '<li class="k-card"><a href="' + esc(st.q ? resultHref(r) : p.url) + '">' +
            '<span class="k-res-type">' + esc(label(p)) + "</span>" +
            '<span class="k-card-title">' + esc(p.title) + "</span>" +
            (st.q && r.section ? '<span class="k-res-sec">§ ' + esc(r.section.title) + "</span>" : "") +
            '<span class="k-card-sum">' + esc(p.summary) + "</span>" +
            '<span class="k-card-meta">' + esc(p.readTime) + " read" + (rd ? '<span class="k-tag">' + (rd.pct >= FINISHED ? "Read" : rd.pct + "% read") + "</span>" : "") + "</span>" +
            '<span class="k-card-tags">' + p.tags.map(esc).join(" · ") + "</span></a></li>";
        }).join("") : '<li class="k-empty">No posts match these filters. <button type="button" class="k-link-btn" data-clear="all">Reset filters</button> or try another search.</li>';
        restoreScroll();
      };
      render();
      renderPersonal(D);
    }, function () {
      out.innerHTML = '<li class="k-empty">Posts could not load. <a href="/blog/ai-learning/">See AI Learning</a> or <button type="button" class="k-link-btn">retry</button>.</li>';
      out.querySelector("button").addEventListener("click", initHub);
    });
  }
  var render = function () {};

  // The list's height depends on fetched data, so the browser can't restore scroll on Back by itself.
  var restored = false;
  function restoreScroll() {
    if (restored) return;
    restored = true;
    var y = history.state && history.state.y;
    if (y) scrollTo(0, y);
  }
  if ("scrollRestoration" in history && document.getElementById("library")) {
    history.scrollRestoration = "manual";
    addEventListener("pagehide", function () { history.replaceState(Object.assign({}, history.state, { y: scrollY }), ""); });
  }

  function renderPersonal(D) {
    var cont = document.getElementById("continue"), mine = document.getElementById("saved");
    var r = reads(), sv = saved(), pick = continuePick(D);
    if (cont) {
      cont.hidden = !pick;
      if (pick) {
        var p = D.byId[pick.id], rr = r[pick.id] || {}, sec = (p.toc || []).filter(function (t) { return t[0] === rr.section; })[0];
        var sub = pick.next ? "Next after “" + D.byId[pick.after].title + "”" : (sec ? "Resume at: " + sec[1] + " · " : "") + (rr.pct || 0) + "% read";
        cont.querySelector(".k-continue").innerHTML = '<a class="k-continue-card" href="' + esc(resumeUrl(D, pick.id)) + '">' +
          '<span class="k-res-type">' + esc(label(p)) + "</span>" +
          '<span class="k-card-title">' + esc(p.title) + "</span>" +
          '<span class="k-card-sum">' + esc(sub) + "</span>" +
          (pick.next ? "" : '<span class="k-bar-track" aria-hidden="true"><span style="width:' + (rr.pct || 0) + '%"></span></span>') +
          '<span class="cg-read-link">' + (pick.next ? "Start reading →" : "Continue reading →") + "</span></a>";
      }
    }
    if (!mine) return;
    var note = store.ok ? "Saved on this device only. Nothing is sent anywhere." : "This browser is blocking storage, so saved posts and history last only until you leave the page.";
    var savedRows = Object.keys(sv).filter(function (id) { return D.byId[id]; }).sort(function (a, b) { return sv[b] - sv[a]; });
    var hist = Object.keys(r).filter(function (id) { return D.byId[id]; }).sort(function (a, b) { return r[b].at - r[a].at; });
    var date = function (t) { return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" }); };
    mine.querySelector(".k-personal").innerHTML =
      '<p class="k-note">' + note + "</p>" +
      '<div class="k-personal-grid"><div><h3>Saved <span class="k-count-pill">' + savedRows.length + "</span></h3>" +
      (savedRows.length ? '<ul class="k-mini">' + savedRows.map(function (id) {
        var it = D.byId[id];
        return '<li><a href="' + it.url + '"><span class="k-res-type">Saved ' + date(sv[id]) + "</span>" + esc(it.title) + '</a><button type="button" class="k-link-btn" data-unsave="' + id + '" aria-label="Remove ' + esc(it.title) + ' from saved">Remove</button></li>';
      }).join("") + "</ul>" : '<p class="k-empty">Nothing saved yet. Use “Save for later” on any post.</p>') +
      '</div><div><h3>Reading history <span class="k-count-pill">' + hist.length + "</span></h3>" +
      (hist.length ? '<ul class="k-mini">' + hist.map(function (id) {
        var it = D.byId[id], pct = r[id].pct || 0;
        return '<li><a href="' + esc(resumeUrl(D, id)) + '"><span class="k-res-type">' + date(r[id].at) + " · " + (pct >= FINISHED ? "read" : pct + "% read") + "</span>" + esc(it.title) +
          '</a><button type="button" class="k-link-btn" data-forget="' + id + '" aria-label="Remove ' + esc(it.title) + ' from history">Remove</button></li>';
      }).join("") + '</ul><button type="button" class="k-link-btn" data-forget="*">Clear reading history</button>' : '<p class="k-empty">Posts you open will appear here so you can pick up where you left off.</p>') +
      "</div></div>";
    if (!mine.dataset.wired) {
      mine.dataset.wired = "1";
      mine.addEventListener("click", function (e) {
        var b = e.target.closest("[data-unsave], [data-forget]");
        if (!b) return;
        if (b.dataset.unsave) { var m = saved(); delete m[b.dataset.unsave]; store.set("saved", m); announce("Removed from saved."); }
        if (b.dataset.forget) { var h = reads(); if (b.dataset.forget === "*") h = {}; else delete h[b.dataset.forget]; store.set("reads", h); announce("Reading history updated."); }
        renderPersonal(D);
      });
    }
  }

  /* ---------- boot ---------- */
  function boot() {
    addNavSearch();
    var crumb = document.querySelector(".cg-breadcrumbs .current");
    if (crumb) crumb.setAttribute("aria-current", "page");
    if (location.hash) {
      // Fonts and late layout shift the page after the browser's own anchor jump.
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(scrollToHash); });
    }
    initHub();
    if (path.indexOf("/blog/ai-learning/") !== 0) return;
    loadData().then(function (D) {
      var it = D.byUrl[path];
      if (!it) return;
      if (it.type === "post") initPost(D, it);
      else initSeries(D);
      if (location.hash) requestAnimationFrame(scrollToHash);
    }, function () { /* static page stays fully usable */ });
  }
  window.__knowledgeApi = { search: function (q) { return loadSearch().then(function (D) { return search(D, q); }); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
