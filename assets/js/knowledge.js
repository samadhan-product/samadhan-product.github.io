/* Knowledge layer: search (Ctrl/Cmd+K), curriculum navigation, reading state,
   bookmarks, completion and the blog hub library. Progressive enhancement over
   the static pages; everything here is optional for reading. */
(function () {
  "use strict";
  if (window.__knowledge) return;
  window.__knowledge = true;

  var DATA_URL = "/assets/data/knowledge.json";
  var SEARCH_URL = "/assets/data/search-index.json";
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
  function loadData() {
    return dataP || (dataP = fetch(DATA_URL).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(index).catch(function (e) { dataP = null; throw e; }));
  }
  function loadSearch() {
    return searchP || (searchP = Promise.all([loadData(), fetch(SEARCH_URL).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })]).then(function (res) {
      res[0].items.forEach(function (i) { i.sections = res[1][i.id] || []; });
      return res[0];
    }).catch(function (e) { searchP = null; throw e; }));
  }

  function index(d) {
    d.byId = {}; d.byUrl = {};
    d.items.forEach(function (i) { d.byId[i.id] = i; d.byUrl[i.url] = i; });
    d.modules = {};
    d.series.forEach(function (s) { s.modules.forEach(function (m) { m.series = s; d.modules[m.id] = m; }); });
    d.chapters = d.items.filter(function (i) { return i.type === "chapter"; });
    return d;
  }

  /* ---------- reading state ---------- */
  function reads() { return store.get("reads"); }
  function done() { return store.get("done"); }
  function saved() { return store.get("saved"); }
  function isDone(id) { return !!done()[id]; }

  function progressOf(ids) {
    var d = done(), n = ids.filter(function (id) { return d[id]; }).length;
    return { done: n, total: ids.length, pct: ids.length ? Math.round((n / ids.length) * 100) : 0 };
  }
  function seriesChapters(D, s) {
    return s.modules.reduce(function (a, m) { return a.concat(m.chapters); }, []);
  }
  function chapterLabel(D, c) {
    var m = D.modules[c.module];
    return "Module " + m.number + " · Chapter " + c.number;
  }
  function lastRead(D, ids) {
    var r = reads(), best = null;
    (ids || Object.keys(r)).forEach(function (id) {
      if (r[id] && D.byId[id] && (!best || r[id].at > r[best].at)) best = id;
    });
    return best;
  }
  function resumeUrl(D, id) {
    var r = reads()[id], c = D.byId[id];
    return c.url + (r && r.section && !isDone(id) ? "#" + r.section : "");
  }
  // Next unfinished chapter after the most recent one, for "Continue learning".
  function nextUp(D, ids) {
    var last = lastRead(D, ids);
    if (!last) return null;
    if (!isDone(last)) return last;
    var i = ids.indexOf(last);
    for (var j = 1; j <= ids.length; j++) { var id = ids[(i + j) % ids.length]; if (!isDone(id)) return id; }
    return last;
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
      var title = norm(it.title), meta = norm([it.summary, (it.topics || []).join(" "), it.module && D.modules[it.module].title].join(" "));
      var score = 0, hit = null, all = true;
      if (title === qn) score += 200; else if (title.indexOf(qn) > -1) score += 80;
      toks.forEach(function (t) {
        var alt = SYNONYMS[t], got = 0;
        [t, alt].forEach(function (w) {
          if (!w) return;
          if (title.indexOf(w) > -1) got += 20;
          if (meta.indexOf(w) > -1) got += 6;
          (it.sections || []).forEach(function (s) {
            var st = norm(s.title), h = norm(s.headings), x = norm(s.text), g = 0;
            if (st.indexOf(w) > -1) g += 8;
            if (h.indexOf(w) > -1) g += 3;
            if (x.indexOf(w) > -1) g += 1;
            if (g) { got += g; if (!hit || g > hit.g) hit = { s: s, g: g, w: w }; }
          });
        });
        if (!got) all = false;
        score += got;
      });
      // A whole-phrase hit in a section heading is the strongest signal for multi-word queries.
      if (toks.length > 1) (it.sections || []).forEach(function (s) {
        var st = norm(s.title), x = norm(s.text), g = st.indexOf(qn) > -1 ? 60 : x.indexOf(qn) > -1 ? 12 : 0;
        if (!g) return;
        score += g;
        if (!hit || g + 10 > hit.g) hit = { s: s, g: g + 10, w: toks[0] };
      });
      if (all && score) out.push({ item: it, score: score + (it.type === "chapter" ? 1 : 0), section: hit && hit.g >= 3 ? hit.s : null, word: hit && hit.w, excerptFrom: hit && hit.s });
    });
    return out.sort(function (a, b) { return b.score - a.score; });
  }

  function excerpt(r, q) {
    var src = r.excerptFrom ? r.excerptFrom.text : r.item.summary || "";
    var i = norm(src).indexOf(r.word || tokens(q)[0] || "");
    var start = Math.max(0, i - 60), s = (start ? "…" : "") + src.slice(start, start + 170) + (src.length > start + 170 ? "…" : "");
    var safe = esc(s);
    tokens(q).forEach(function (t) {
      if (t.length < 3) return;
      safe = safe.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>");
    });
    return safe;
  }
  function resultHref(r) { return r.item.url + (r.section && r.item.type === "chapter" ? "#" + r.section.id : ""); }
  function typeLabel(D, it) {
    if (it.type === "chapter") return chapterLabel(D, it);
    if (it.type === "module") return "Module " + it.number + " · AI Learning";
    return "Learning series";
  }

  var dlg, input, list, status, active = -1, results = [], opener;
  function openSearch(prefill) {
    if (!dlg) buildSearch();
    opener = document.activeElement;
    if (!dlg.open) dlg.showModal();
    if (prefill != null) input.value = prefill;
    input.focus();
    input.select();
    runSearch();
  }
  function buildSearch() {
    dlg = el(
      '<dialog class="k-search" aria-label="Search the blog">' +
      '<form method="dialog" class="k-search-form" role="search">' +
      '<label class="k-sr" for="k-q">Search articles, chapters and modules</label>' +
      '<input id="k-q" type="search" autocomplete="off" spellcheck="false" placeholder="Search chapters, modules, concepts…" role="combobox" aria-expanded="false" aria-controls="k-results" aria-autocomplete="list" />' +
      '<button type="button" class="k-search-clear" aria-label="Clear search">Clear</button>' +
      '<button type="button" class="k-search-close" aria-label="Close search">Esc</button>' +
      "</form>" +
      '<p class="k-search-status" aria-live="polite"></p>' +
      '<ul id="k-results" class="k-results" role="listbox" aria-label="Search results"></ul>' +
      '<p class="k-search-foot"><kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <a href="/blog/">Browse everything</a></p>' +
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
        if (!results.length) return;
        setActive((active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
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
      status.textContent = "Type to search every published chapter, module and section.";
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
        : "No published content matches “" + q + "”. Try a broader term, or browse the full library.";
      list.innerHTML = results.map(function (r, i) {
        return '<li id="k-opt-' + i + '" role="option" aria-selected="false"><a href="' + esc(resultHref(r)) + '">' +
          '<span class="k-res-type">' + esc(typeLabel(D, r.item)) + "</span>" +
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
    b.addEventListener("click", function () { openSearch(); });
    meta.insertBefore(b, meta.firstChild);
  }

  /* ---------- curriculum tree (sidebar + drawer share this) ---------- */
  function expandedSet() { try { return JSON.parse(sessionStorage.getItem("k:open") || "null"); } catch (e) { return null; } }
  function saveExpanded(set) { try { sessionStorage.setItem("k:open", JSON.stringify(set)); } catch (e) { /* optional */ } }

  function curriculum(D, s, current, uid) {
    var all = seriesChapters(D, s), p = progressOf(all), open = expandedSet() || [];
    var curModule = current && current.module;
    var html = '<div class="k-curr-head"><a class="k-curr-series" href="' + s.url + '">' + esc(s.title) + "</a>" +
      '<p class="k-curr-progress"><span>' + p.done + " of " + p.total + " chapters complete</span>" +
      '<span class="k-bar-track" aria-hidden="true"><span style="width:' + p.pct + '%"></span></span></p></div><ol class="k-curr-list">';
    s.modules.forEach(function (m) {
      if (m.status !== "published") {
        html += '<li class="k-mod is-planned"><span class="k-mod-row"><span class="k-mod-num">' + m.number + '</span><span class="k-mod-title">' + esc(m.title) + '</span><span class="k-tag">Planned</span></span></li>';
        return;
      }
      var mp = progressOf(m.chapters), isOpen = m.id === curModule || open.indexOf(m.id) > -1, id = uid + "-" + m.id;
      html += '<li class="k-mod' + (m.id === curModule ? " is-current" : "") + '"><button type="button" class="k-mod-row" aria-expanded="' + isOpen + '" aria-controls="' + id + '" data-mod="' + m.id + '">' +
        '<span class="k-mod-num">' + m.number + '</span><span class="k-mod-title">' + esc(m.title) + '</span><span class="k-mod-count" aria-label="' + mp.done + " of " + mp.total + ' complete">' + mp.done + "/" + mp.total + "</span>" +
        '<span class="k-chev" aria-hidden="true"></span></button><ol id="' + id + '" class="k-ch-list"' + (isOpen ? "" : " hidden") + ">" +
        '<li><a class="k-ch k-ch-overview" href="' + m.url + '"' + (path === m.url ? ' aria-current="page"' : "") + ">Module overview</a></li>";
      m.chapters.forEach(function (cid) {
        var c = D.byId[cid], cur = current && current.id === cid, d = isDone(cid);
        html += '<li><a class="k-ch' + (d ? " is-done" : "") + '" href="' + c.url + '"' + (cur ? ' aria-current="page"' : "") + ">" +
          '<span class="k-ch-mark" aria-hidden="true">' + (d ? "✓" : c.number) + "</span>" +
          '<span class="k-ch-title">' + esc(c.title) + (d ? '<span class="k-sr"> (completed)</span>' : "") + "</span></a></li>";
      });
      html += "</ol></li>";
    });
    return html + "</ol>";
  }
  function wireTree(root) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-mod]");
      if (!b) return;
      var open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      document.getElementById(b.getAttribute("aria-controls")).hidden = !open;
      var set = expandedSet() || [];
      set = set.filter(function (x) { return x !== b.dataset.mod; });
      if (open) set.push(b.dataset.mod);
      saveExpanded(set);
    });
  }
  function centerActive(scroller) {
    var a = scroller.querySelector('[aria-current="page"]');
    if (!a) return;
    var off = a.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    scroller.scrollTop += off - scroller.clientHeight / 2 + a.offsetHeight / 2;
  }

  /* ---------- drawers (mobile curriculum + on this page) ---------- */
  function drawer(title, body) {
    var d = el('<dialog class="k-drawer" aria-label="' + esc(title) + '"><div class="k-drawer-head"><p class="k-drawer-title">' + esc(title) + '</p><button type="button" class="k-drawer-close" aria-label="Close ' + esc(title) + '">Close</button></div><div class="k-drawer-body"></div></dialog>');
    d.querySelector(".k-drawer-body").appendChild(body);
    d.querySelector(".k-drawer-close").addEventListener("click", function () { d.close(); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    document.body.appendChild(d);
    return d;
  }
  function openDrawer(d, btn) {
    d.showModal();
    btn.setAttribute("aria-expanded", "true");
    centerActive(d.querySelector(".k-drawer-body"));
    d.addEventListener("close", function f() { btn.setAttribute("aria-expanded", "false"); btn.focus(); d.removeEventListener("close", f); });
  }

  /* ---------- chapter page ---------- */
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

  function actionButtons() {
    return el('<div class="k-actions" role="group" aria-label="Chapter actions">' +
      '<button type="button" class="k-act k-save" aria-pressed="false"></button>' +
      '<button type="button" class="k-act k-done" aria-pressed="false"></button></div>');
  }
  function syncActions(c) {
    var s = !!saved()[c.id], d = isDone(c.id);
    document.querySelectorAll(".k-save").forEach(function (b) {
      b.setAttribute("aria-pressed", String(s));
      b.innerHTML = '<span aria-hidden="true">' + (s ? "★" : "☆") + "</span> " + (s ? "Saved" : "Save for later");
    });
    document.querySelectorAll(".k-done").forEach(function (b) {
      b.setAttribute("aria-pressed", String(d));
      b.innerHTML = '<span aria-hidden="true">' + (d ? "✓" : "○") + "</span> " + (d ? "Completed" : "Mark as complete");
    });
  }

  function initChapter(D, c) {
    var s = D.series[0], article = document.querySelector(".cg-article-content");
    if (!article) return;
    document.body.classList.add("k-chapter");
    navHeight();
    addEventListener("resize", navHeight, { passive: true });

    // Curriculum in the sticky sidebar, above the existing "On this page" TOC.
    var aside = document.querySelector(".cg-article-sidebar");
    var side = el('<nav class="k-curr" aria-label="Course curriculum"></nav>');
    side.innerHTML = curriculum(D, s, c, "side");
    wireTree(side);
    aside.insertBefore(side, aside.firstChild);
    var hide = el('<button type="button" class="k-side-toggle" aria-pressed="false">Hide sidebar</button>');
    aside.insertBefore(hide, side);
    var show = el('<button type="button" class="k-side-show">Show sidebar</button>');
    document.querySelector(".cg-article-shell").insertBefore(show, document.querySelector(".cg-article-grid"));
    function setWide(on) {
      document.body.classList.toggle("k-wide", on);
      var prefs = store.get("prefs"); prefs.wide = on; store.set("prefs", prefs);
    }
    if (store.get("prefs").wide) document.body.classList.add("k-wide");
    hide.addEventListener("click", function () { setWide(true); show.focus(); });
    show.addEventListener("click", function () { setWide(false); hide.focus(); });
    requestAnimationFrame(function () { centerActive(side.querySelector(".k-curr-list")); });

    // Mobile: compact bar with two drawers instead of a 24-item list above the article.
    var currBody = el('<nav class="k-curr" aria-label="Course curriculum"></nav>');
    currBody.innerHTML = curriculum(D, s, c, "drawer");
    wireTree(currBody);
    var tocSrc = document.querySelector(".cg-toc-list");
    var tocBody = el('<nav aria-label="On this page"></nav>');
    if (tocSrc) tocBody.appendChild(tocSrc.cloneNode(true));
    var dc = drawer("Curriculum", currBody), dt = drawer("On this page", tocBody);
    var bar = el('<div class="k-mbar"><button type="button" class="k-mbar-btn" aria-haspopup="dialog" aria-expanded="false">☰ Curriculum</button>' +
      '<button type="button" class="k-mbar-btn" aria-haspopup="dialog" aria-expanded="false">On this page</button></div>');
    var bb = bar.querySelectorAll("button");
    bb[0].addEventListener("click", function () { openDrawer(dc, bb[0]); });
    bb[1].addEventListener("click", function () { openDrawer(dt, bb[1]); });
    tocBody.addEventListener("click", function (e) {
      var a = e.target.closest("a[href^='#']");
      if (!a) return;
      e.preventDefault();
      dt.close();
      history.pushState(null, "", a.getAttribute("href"));
      scrollToHash();
    });
    currBody.addEventListener("click", function (e) { if (e.target.closest("a")) dc.close(); });
    var shell = document.querySelector(".cg-article-shell");
    shell.parentNode.insertBefore(bar, shell);

    // Save / complete, at the top and at the end of the chapter.
    var meta = document.querySelector(".cg-article-meta") || document.querySelector(".cg-article-hero h1");
    meta.parentNode.insertBefore(actionButtons(), meta.nextSibling);
    var next = document.getElementById("next");
    var endActions = actionButtons();
    endActions.classList.add("k-actions-end");
    if (next) next.insertBefore(endActions, next.querySelector("h2").nextSibling);
    else article.appendChild(endActions);
    syncActions(c);
    document.addEventListener("click", function (e) {
      var b = e.target.closest(".k-save, .k-done");
      if (!b) return;
      var key = b.classList.contains("k-save") ? "saved" : "done", map = store.get(key);
      if (map[c.id]) delete map[c.id]; else map[c.id] = Date.now();
      store.set(key, map);
      syncActions(c);
      if (key === "done") {
        [side, currBody].forEach(function (n) { n.innerHTML = curriculum(D, s, c, n === side ? "side" : "drawer"); });
        announce(map[c.id] ? "Chapter marked as complete." : "Chapter marked as not complete.");
      } else announce(map[c.id] ? "Saved for later." : "Removed from saved.");
    });

    related(D, c, next || article);
    trackReading(c, article);
  }

  function related(D, c, host) {
    var pool = D.chapters.filter(function (x) { return x.id !== c.id; }).map(function (x) {
      var shared = x.topics.filter(function (t) { return c.topics.indexOf(t) > -1; });
      return { x: x, shared: shared, dist: Math.abs(D.chapters.indexOf(x) - D.chapters.indexOf(c)) };
    }).filter(function (r) { return r.shared.length; }).sort(function (a, b) {
      return b.shared.length - a.shared.length || a.dist - b.dist;
    }).slice(0, 3);
    if (!pool.length) return;
    host.appendChild(el('<div class="k-related"><h3>Related chapters</h3><ul>' + pool.map(function (r) {
      return '<li><a href="' + r.x.url + '"><span class="k-res-type">' + esc(chapterLabel(D, r.x)) + '</span><span class="k-res-title">' + esc(r.x.title) +
        '</span><span class="k-res-sec">Shared topics: ' + esc(r.shared.join(", ")) + "</span></a></li>";
    }).join("") + "</ul></div>"));
  }

  // Saves the section being read (stable id, not pixels) and article-relative progress.
  function trackReading(c, article) {
    var secs = [].slice.call(article.querySelectorAll(":scope > section[id]"));
    var t = 0;
    function save() {
      var mark = innerHeight * 0.3, current = null;
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= mark) current = s.id; });
      var r = article.getBoundingClientRect();
      var pct = Math.max(0, Math.min(100, Math.round(((mark - r.top) / r.height) * 100)));
      var all = reads(), prev = all[c.id] || {};
      all[c.id] = { at: Date.now(), section: current || prev.section || null, pct: Math.max(pct, prev.pct || 0), last: pct };
      store.set("reads", all);
    }
    save();
    addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(save, 400); }, { passive: true });
    addEventListener("pagehide", save);
  }

  /* ---------- series + module overview pages ---------- */
  function initSeries(D, s) {
    var all = seriesChapters(D, s), p = progressOf(all), up = nextUp(D, all);
    var btn = document.querySelector(".cg-hero-actions .cg-btn.primary");
    if (btn && up) {
      var c = D.byId[up];
      btn.href = resumeUrl(D, up);
      btn.textContent = p.done === p.total ? "Revisit: " + chapterLabel(D, c) : "Continue learning";
      btn.setAttribute("aria-label", (p.done === p.total ? "Revisit " : "Continue learning: ") + c.title);
    }
    var hero = document.querySelector(".cg-hero-actions");
    if (hero && (up || p.done)) {
      hero.parentNode.insertBefore(el('<p class="k-progress-line">' + (p.done === p.total ? "✓ Series complete · " : "") + p.done + " of " + p.total +
        " published chapters complete" + (up && p.done !== p.total ? " · Next: <a href=\"" + resumeUrl(D, up) + "\">" + esc(D.byId[up].title) + "</a>" : "") + "</p>"), hero);
    }
    s.modules.forEach(function (m) {
      if (m.status !== "published") return;
      var mp = progressOf(m.chapters);
      document.querySelectorAll('a.cg-card[href="' + m.url + '"]').forEach(function (a) {
        if (a.querySelector(".k-card-progress")) return;
        a.appendChild(el('<span class="k-card-progress">' + mp.done + " of " + mp.total + " chapters complete</span>"));
      });
    });
  }
  function initModule(D, m) {
    var mp = progressOf(m.chapters), up = nextUp(D, m.chapters);
    var btn = document.querySelector(".cg-hero-actions .cg-btn.primary");
    if (btn && up) {
      btn.href = resumeUrl(D, up);
      btn.textContent = mp.done === mp.total ? "Review from Chapter 01" : "Continue module · Chapter " + D.byId[up].number;
      if (mp.done === mp.total) btn.href = D.byId[m.chapters[0]].url;
    }
    var hero = document.querySelector(".cg-hero-actions");
    if (hero) hero.parentNode.insertBefore(el('<p class="k-progress-line">' + (mp.done === mp.total ? "✓ Module complete · " : "") + mp.done + " of " + mp.total + " chapters complete</p>"), hero);
    var r = reads();
    m.chapters.forEach(function (cid) {
      var c = D.byId[cid], st = isDone(cid) ? "✓ Completed" : r[cid] ? "In progress" : "";
      if (!st) return;
      document.querySelectorAll('a.cg-card[href="' + c.url + '"]').forEach(function (a) {
        a.appendChild(el('<span class="k-card-progress">' + st + "</span>"));
      });
    });
  }

  /* ---------- blog hub: continue, library (filters in URL), saved, history ---------- */
  function card(D, it, extra) {
    var st = it.type === "chapter" ? (isDone(it.id) ? '<span class="k-tag is-done">✓ Completed</span>' : "") : "";
    return '<li class="k-card"><a href="' + it.url + '"><span class="k-res-type">' + esc(typeLabel(D, it)) + "</span>" +
      '<span class="k-card-title">' + esc(it.title) + "</span>" +
      (it.summary ? '<span class="k-card-sum">' + esc(it.summary) + "</span>" : "") +
      '<span class="k-card-meta">' + (it.readTime ? esc(it.readTime) + " read" : "") + st + (extra || "") + "</span></a></li>";
  }

  function initHub() {
    var lib = document.getElementById("library");
    if (!lib) return;
    var form = document.querySelector(".k-hub-search"), q = form && form.querySelector("input");
    var types = lib.querySelector(".k-types"), topics = lib.querySelector(".k-topics"), out = lib.querySelector(".k-list");
    var count = lib.querySelector(".k-count"), activeF = lib.querySelector(".k-active"), sort = lib.querySelector(".k-sort");

    function state() {
      var u = new URLSearchParams(location.search);
      return { q: u.get("q") || "", type: u.get("type") || "all", topics: u.getAll("topic"), sort: u.get("sort") || "" };
    }
    function push(st, replace) {
      var u = new URLSearchParams();
      if (st.q) u.set("q", st.q);
      if (st.type !== "all") u.set("type", st.type);
      st.topics.forEach(function (t) { u.append("topic", t); });
      if (st.sort) u.set("sort", st.sort);
      var url = location.pathname + (u.toString() ? "?" + u : "") + "#library";
      history[replace ? "replaceState" : "pushState"]({ k: 1 }, "", url);
      render();
    }

    out.innerHTML = '<li class="k-empty">Loading the library…</li>';
    loadSearch().then(function (D) {
      var TYPES = [["all", "All content"], ["chapter", "Chapters"], ["module", "Modules"], ["series", "Learning series"]].filter(function (t) {
        return t[0] === "all" || D.items.some(function (i) { return i.type === t[0]; });
      });
      var allTopics = [];
      D.items.forEach(function (i) { (i.topics || []).forEach(function (t) { if (allTopics.indexOf(t) < 0) allTopics.push(t); }); });
      allTopics.sort();

      lib.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-type], button[data-topic], button[data-clear]");
        if (!b) return;
        var st = state();
        if (b.dataset.type) st.type = b.dataset.type;
        if (b.dataset.topic) {
          var i = st.topics.indexOf(b.dataset.topic);
          if (i > -1) st.topics.splice(i, 1); else st.topics.push(b.dataset.topic);
        }
        if (b.dataset.clear === "all") { st = { q: "", type: "all", topics: [], sort: "" }; if (q) q.value = ""; }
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
        types.innerHTML = TYPES.map(function (t) {
          return '<button type="button" class="k-chip" data-type="' + t[0] + '" aria-pressed="' + (st.type === t[0]) + '">' + t[1] + "</button>";
        }).join("");
        topics.innerHTML = allTopics.map(function (t) {
          return '<button type="button" class="k-chip" data-topic="' + esc(t) + '" aria-pressed="' + (st.topics.indexOf(t) > -1) + '">' + esc(t) + "</button>";
        }).join("");
        sort.value = st.q && !st.sort ? "relevance" : st.sort || "newest";
        sort.querySelector('[value="relevance"]').disabled = !st.q;

        var rows = st.q ? search(D, st.q) : D.items.map(function (i) { return { item: i, score: 0 }; });
        rows = rows.filter(function (r) {
          return (st.type === "all" || r.item.type === st.type) &&
            st.topics.every(function (t) { return (r.item.topics || []).indexOf(t) > -1; });
        });
        var order = D.items.map(function (i) { return i.id; });
        var mode = sort.value;
        if (mode === "newest") rows.sort(function (a, b) { return (b.item.type === "chapter") - (a.item.type === "chapter") || order.indexOf(b.item.id) - order.indexOf(a.item.id); });
        if (mode === "order") rows.sort(function (a, b) { return order.indexOf(a.item.id) - order.indexOf(b.item.id); });

        var chips = (st.q ? ['<button type="button" class="k-chip is-on" data-clear="q" aria-label="Remove search ' + esc(st.q) + '">“' + esc(st.q) + '” ✕</button>'] : [])
          .concat(st.type !== "all" ? ['<button type="button" class="k-chip is-on" data-type="all" aria-label="Remove type filter">' + esc(TYPES.filter(function (t) { return t[0] === st.type; })[0][1]) + " ✕</button>"] : [])
          .concat(st.topics.map(function (t) { return '<button type="button" class="k-chip is-on" data-topic="' + esc(t) + '" aria-label="Remove topic ' + esc(t) + '">' + esc(t) + " ✕</button>"; }));
        activeF.innerHTML = chips.length ? chips.join("") + '<button type="button" class="k-link-btn" data-clear="all">Clear all</button>' : "";
        count.textContent = rows.length + " result" + (rows.length === 1 ? "" : "s");
        out.innerHTML = rows.length ? rows.map(function (r) {
          var it = r.item, href = st.q ? resultHref(r) : it.url;
          return card(D, it).replace('href="' + it.url + '"', 'href="' + esc(href) + '"').replace('<span class="k-card-meta">', (st.q && r.section ? '<span class="k-res-sec">§ ' + esc(r.section.title) + "</span>" : "") + '<span class="k-card-meta">');
        }).join("") : '<li class="k-empty">Nothing matches these filters. <button type="button" class="k-link-btn" data-clear="all">Reset filters</button> or try another search.</li>';
        restoreScroll();
      };
      render();
      renderPersonal(D);
    }, function () {
      out.innerHTML = '<li class="k-empty">The library could not load. <a href="/blog/ai-learning/">Browse AI Learning</a> or <button type="button" class="k-link-btn">retry</button>.</li>';
      out.querySelector("button").addEventListener("click", function () { initHub(); });
    });
  }
  var render = function () {};

  // Listing height depends on fetched data, so the browser can't restore scroll on Back by itself.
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
    var r = reads(), sv = saved();
    var s = D.series[0], up = nextUp(D, seriesChapters(D, s));
    if (cont) {
      if (up) {
        var c = D.byId[up], rr = r[up] || {}, sec = (c.toc || []).filter(function (t) { return t[0] === rr.section; })[0];
        cont.hidden = false;
        cont.querySelector(".k-continue").innerHTML = '<a class="k-continue-card" href="' + esc(resumeUrl(D, up)) + '">' +
          '<span class="k-res-type">' + esc(chapterLabel(D, c)) + "</span>" +
          '<span class="k-card-title">' + esc(c.title) + "</span>" +
          '<span class="k-card-sum">' + (isDone(up) ? "Completed · revisit" : (sec ? "Resume at: " + esc(sec[1]) + " · " : "") + (rr.pct || 0) + "% read") + "</span>" +
          '<span class="k-bar-track" aria-hidden="true"><span style="width:' + (isDone(up) ? 100 : rr.pct || 0) + '%"></span></span>' +
          '<span class="cg-read-link">Continue reading →</span></a>';
      } else cont.hidden = true;
    }
    if (!mine) return;
    var note = store.ok ? "Saved on this device only. Nothing is sent anywhere." : "This browser is blocking storage, so saved items and history last only until you leave the page.";
    var savedRows = Object.keys(sv).filter(function (id) { return D.byId[id]; }).sort(function (a, b) { return sv[b] - sv[a]; });
    var hist = Object.keys(r).filter(function (id) { return D.byId[id]; }).sort(function (a, b) { return r[b].at - r[a].at; });
    var date = function (t) { return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" }); };
    mine.querySelector(".k-personal").innerHTML =
      '<p class="k-note">' + note + "</p>" +
      '<div class="k-personal-grid"><div><h3>Saved <span class="k-count-pill">' + savedRows.length + "</span></h3>" +
      (savedRows.length ? '<ul class="k-mini">' + savedRows.map(function (id) {
        var it = D.byId[id];
        return '<li><a href="' + it.url + '"><span class="k-res-type">' + esc(typeLabel(D, it)) + " · saved " + date(sv[id]) + "</span>" + esc(it.title) + '</a><button type="button" class="k-link-btn" data-unsave="' + id + '" aria-label="Remove ' + esc(it.title) + ' from saved">Remove</button></li>';
      }).join("") + "</ul>" : '<p class="k-empty">Nothing saved yet. Use “Save for later” on any chapter.</p>') +
      '</div><div><h3>Reading history <span class="k-count-pill">' + hist.length + "</span></h3>" +
      (hist.length ? '<ul class="k-mini">' + hist.map(function (id) {
        var it = D.byId[id];
        return '<li><a href="' + esc(resumeUrl(D, id)) + '"><span class="k-res-type">' + esc(typeLabel(D, it)) + " · " + date(r[id].at) + " · " + (isDone(id) ? "✓ completed" : (r[id].pct || 0) + "% read") + "</span>" + esc(it.title) +
          '</a><button type="button" class="k-link-btn" data-forget="' + id + '" aria-label="Remove ' + esc(it.title) + ' from history">Remove</button></li>';
      }).join("") + '</ul><button type="button" class="k-link-btn" data-forget="*">Clear reading history</button>' : '<p class="k-empty">Chapters you open will appear here so you can pick up where you left off.</p>') +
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
    var crumbs = document.querySelector(".cg-breadcrumbs .current");
    if (crumbs) crumbs.setAttribute("aria-current", "page");
    if (location.hash) {
      // Fonts and late layout shift the page after the browser's own anchor jump.
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(scrollToHash); });
    }
    initHub();
    if (path.indexOf("/blog/ai-learning/") !== 0) return;
    loadData().then(function (D) {
      var it = D.byUrl[path];
      if (!it) return;
      if (it.type === "chapter") initChapter(D, it);
      else if (it.type === "module") initModule(D, D.modules[it.module]);
      else if (it.type === "series") initSeries(D, D.series[0]);
      if (location.hash) requestAnimationFrame(scrollToHash);
    }, function () { /* static page stays fully usable */ });
  }
  window.__knowledgeApi = { search: function (q) { return loadSearch().then(function (D) { return search(D, q); }); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
