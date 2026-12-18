/* Ahuja Infosystems v4.0 — Mega Deals page. Data: Apps Script action "deals" (Drive file deals-live.json, written by
   backend/affiliate_engine.py every morning) → fallback /assets/deals.json shipped with the site. */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbzomxgjr9Tj5J8AAo2hURJBYnqTki9I2lNboL8bhfSd5Lm9APwIbt-MltEUlccOEJD8/exec";
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var inr = function (n) { return n ? "₹" + Math.round(+n).toLocaleString("en-IN") : ""; };
  var safeUrl = function (u) { u = String(u || ""); return /^https:\/\//i.test(u) ? u : ""; };
  var ALL = [], state = { q: "", store: "", cat: "", sort: "new" };

  function load() {
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem("ahuja_deals_v4") || "null"); } catch (e) {}
    if (cached && Date.now() - cached.t < 30 * 60 * 1000 && cached.d && cached.d.deals && cached.d.deals.length) return Promise.resolve(cached.d);
    return fetch(API, { method: "POST", body: JSON.stringify({ action: "deals" }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.ok && j.data && j.data.deals && j.data.deals.length) { try { localStorage.setItem("ahuja_deals_v4", JSON.stringify({ t: Date.now(), d: j.data })); } catch (e) {} return j.data; } throw 0; })
      .catch(function () { return fetch("/assets/deals.json").then(function (r) { return r.json(); }); });
  }

  function off(d) { return d.mrp > d.price && d.price > 0 ? Math.round((1 - d.price / d.mrp) * 100) : (+d.off || 0); }
  function when(iso) { if (!iso) return ""; var t = new Date(iso); return isNaN(t) ? "" : "Checked " + t.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }

  /* No store product photos (Amazon Associates rules): every deal shows a category tile; real photos are on the store page. */
  var ICON = { "Gaming": "🎮", "For women": "💇‍♀️", "40+ & elders": "💆", "Home & kitchen": "🍳", "Gadgets": "🎧" };
  function card(d, fresh) {
    var link = safeUrl(d.link), o = off(d);
    if (!link) return "";
    var stars = d.rating ? '<small class="rt">★ ' + esc(d.rating) + (d.ratings ? " · " + Number(d.ratings).toLocaleString("en-IN") + " ratings" : "") + "</small>" : "";
    return '<article class="mdeal">' +
      '<a class="im tile" href="' + esc(link) + '" rel="sponsored nofollow noopener" target="_blank" aria-label="' + esc(d.title) + '"><span class="ico">' + (ICON[d.cat] || "🛍️") + "</span>" +
      (d.brand ? '<span class="br">' + esc(d.brand) + "</span>" : "") + "</a>" +
      (o >= 5 ? '<span class="off">' + o + '% OFF</span>' : "") + '<span class="st">' + esc(d.store || "Store") + "</span>" + (fresh ? '<span class="nw">NEW TODAY</span>' : "") +
      '<div class="bd"><h3>' + esc(d.title) + "</h3>" + stars + '<div class="pr"><b>' + inr(d.price) + "</b>" + (d.mrp > d.price ? "<s>" + inr(d.mrp) + "</s>" : "") + "</div>" +
      "<small>" + esc(when(d.checked || d.added)) + "</small>" +
      '<a class="btn sm" href="' + esc(link) + '" rel="sponsored nofollow noopener" target="_blank">Buy on ' + esc(d.store || "store") + " →</a></div></article>";
  }

  function render() {
    var q = state.q.toLowerCase(), L = ALL.filter(function (d) {
      return (!state.store || d.store === state.store) && (!state.cat || d.cat === state.cat) && (!q || (d.title + " " + d.cat).toLowerCase().indexOf(q) >= 0);
    });
    var S = { new: function (a, b) { return String(b.added).localeCompare(String(a.added)); }, off: function (a, b) { return off(b) - off(a); },
      low: function (a, b) { return a.price - b.price; }, high: function (a, b) { return b.price - a.price; } };
    L.sort(S[state.sort] || S.new);
    $("[data-all]").innerHTML = L.length ? L.map(function (d) { return card(d, d.fresh); }).join("") : '<div class="dempty">No deals match. Try another store or search.</div>';
    $("[data-count]").textContent = L.length + " of " + ALL.length + " deals";
  }

  function init(data) {
    ALL = (data && data.deals || []).filter(function (d) { return d && d.title && safeUrl(d.link) && +d.price > 0; });
    var upd = $("[data-dupd]");
    if (!ALL.length) {
      upd.textContent = "Today's deals are being checked — please come back in a few minutes, or browse the categories below.";
      $("[data-fresh]").innerHTML = '<div class="dempty">The deal scanner runs every morning at 5:30 AM. Follow <a href="https://www.instagram.com/ahujainfosystems2847/" rel="noopener">@ahujainfosystems2847</a> for the 3 PM deal reel.</div>';
      $("[data-all]").innerHTML = ""; $("[data-count]").textContent = "";
      return;
    }
    var fresh = ALL.filter(function (d) { return d.fresh; }).slice(0, 10);
    upd.textContent = ALL.length + " live deals · last scan " + (data.updated ? new Date(data.updated).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "today");
    $("[data-fresh]").innerHTML = fresh.length ? fresh.map(function (d) { return card(d, true); }).join("") : '<div class="dempty">Fresh picks arrive at 5:30 AM.</div>';
    var cats = {}; ALL.forEach(function (d) { if (d.cat) cats[d.cat] = 1; });
    $("[data-cat]").insertAdjacentHTML("beforeend", Object.keys(cats).sort().map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + "</option>"; }).join(""));
    render();
  }

  if (!$("[data-all]")) return;
  $("[data-q]").addEventListener("input", function (e) { state.q = e.target.value; render(); });
  $("[data-cat]").addEventListener("change", function (e) { state.cat = e.target.value; render(); });
  $("[data-sort]").addEventListener("change", function (e) { state.sort = e.target.value; render(); });
  $("[data-store]").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    [].forEach.call(this.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b); });
    state.store = b.getAttribute("data-v"); render();
  });
  load().then(init).catch(function () { init(null); });
})();
