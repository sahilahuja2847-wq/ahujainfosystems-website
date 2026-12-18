/* Ahuja blog: lists built-in articles + new ones published automatically to Google Drive (via Ahuja's Apps Script). */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbzomxgjr9Tj5J8AAo2hURJBYnqTki9I2lNboL8bhfSd5Lm9APwIbt-MltEUlccOEJD8/exec";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function post(b) { return fetch(API, { method: "POST", body: JSON.stringify(b) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  var img = function (c) { return /^[a-z0-9-]+$/.test(c || "") ? "/assets/photo/" + c + "-sm.webp" : (/^https:\/\/images\.unsplash\.com\//.test(c || "") ? c : "/assets/photo/cctv-dark-sm.webp"); };
  var big = function (c) { return /^[a-z0-9-]+$/.test(c || "") ? "/assets/photo/" + c + ".webp" : (/^https:\/\/images\.unsplash\.com\//.test(c || "") ? c : "/assets/photo/cctv-dark.webp"); };
  function link(p) { return p.drive ? "/blog/p/" + encodeURIComponent(p.slug) + "/" : "/blog/" + p.slug + "/"; }
  function card(p) {
    return '<a class="bcard" href="' + link(p) + '"><span class="bim" style="--img:url(' + esc(img(p.cover)) + ')"></span><span class="bbd"><small>' + esc(p.cat || "Guides") + " · " + esc(p.date || "") +
      '</small><b>' + esc(p.title) + '</b><span>' + esc(p.desc || "") + '</span></span></a>';
  }
  var feed = document.getElementById("blogfeed");
  var all = Promise.all([fetch("/assets/blog-index.json").then(function (r) { return r.json(); }).catch(function () { return []; }),
                         fetch("/api/blog.php?list=1").then(function (r) { return r.json(); }).catch(function () { return null; })]).then(function (r) {
    var st = r[0] || [], dr = (r[1] && r[1].ok && r[1].posts) || [];
    var have = {}; st.forEach(function (p) { have[p.slug] = 1; });
    dr = dr.filter(function (p) { return p.slug && !have[p.slug]; }).map(function (p) { p.drive = true; return p; });
    return dr.concat(st).sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
  });
  if (feed) all.then(function (L) {
    var skip = feed.getAttribute("data-skip") || new URLSearchParams(location.search).get("s"), lim = +(feed.getAttribute("data-limit") || 0);
    L = L.filter(function (p) { return p.slug !== skip; }); if (lim) L = L.slice(0, lim);
    if (L.length) feed.innerHTML = L.map(card).join("");
  });
  /* article published from Drive */
  var art = document.getElementById("blogpost");
  if (art) {
    var slug = new URLSearchParams(location.search).get("s") || "";
    post({ action: "blog_get", slug: slug }).then(function (j) {
      var p = j && j.ok && j.post;
      if (!p) { art.querySelector("[data-k]").textContent = "Article not found"; art.querySelector("[data-b]").innerHTML = '<p><a href="/blog/">See all articles →</a></p>'; return; }
      document.title = p.title + " | Ahuja Infosystems";
      var m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute("content", p.desc || "");
      art.querySelector("[data-k]").textContent = (p.cat || "Guides") + " · " + (p.date || "");
      art.querySelector("[data-t]").textContent = p.title; art.querySelector("[data-d]").textContent = p.desc || "";
      art.querySelector("[data-c]").src = big(p.cover);
      art.querySelector("[data-b]").innerHTML = clean(p.html || "");
      var ld = document.createElement("script"); ld.type = "application/ld+json";
      ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.desc, datePublished: p.date, author: { "@type": "Organization", name: "Ahuja Infosystems" } });
      document.head.appendChild(ld);
      window.dispatchEvent(new Event("ahuja:ads"));
    });
  }
  /* allow only simple article markup from Drive */
  function clean(h) {
    var ok = { P: 1, H2: 1, H3: 1, UL: 1, OL: 1, LI: 1, B: 1, STRONG: 1, I: 1, EM: 1, A: 1, TABLE: 1, THEAD: 1, TBODY: 1, TR: 1, TH: 1, TD: 1, DIV: 1, SPAN: 1, BR: 1, BLOCKQUOTE: 1, SMALL: 1 };
    var d = new DOMParser().parseFromString("<div>" + h + "</div>", "text/html").body.firstChild;
    (function walk(n) {
      [].slice.call(n.children).forEach(function (c) {
        if (!ok[c.tagName]) { c.replaceWith(document.createTextNode(c.textContent)); return; }
        [].slice.call(c.attributes).forEach(function (a) {
          var keep = (a.name === "href" && c.tagName === "A" && /^(\/|https:\/\/)/.test(a.value)) || (a.name === "class" && /^(pt|p|adslot|meta|note)$/.test(a.value)) || (a.name === "data-ad");
          if (!keep) c.removeAttribute(a.name);
        });
        if (c.tagName === "A" && /^https:/.test(c.getAttribute("href") || "")) { c.setAttribute("rel", "noopener sponsored"); c.setAttribute("target", "_blank"); }
        walk(c);
      });
    })(d);
    return d.innerHTML;
  }
})();
