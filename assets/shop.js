/* Ahuja Infosystems — cart, Razorpay checkout, live deals and remote site config.
   Works on every page. Talks only to Ahuja's own Google Apps Script (same as the quote tool). */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbzomxgjr9Tj5J8AAo2hURJBYnqTki9I2lNboL8bhfSd5Lm9APwIbt-MltEUlccOEJD8/exec";
  var WA = "917010000793";
  var KEY = "ahuja_cart_v1", CFGKEY = "ahuja_site_cfg_v1";
  var CAT = null, CFG = null, catP = null;
  var inr = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ls = { get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
             set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  function post(body) { return fetch(API, { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.ok ? r.json() : null; }); }

  /* ---------- catalogue ---------- */
  function catalog() {
    if (!catP) catP = fetch("/assets/catalog.json").then(function (r) { return r.json(); }).then(function (c) {
      CAT = c; CAT.by = {}; c.products.forEach(function (p) { CAT.by[p.id] = p; });
      applyPrices(); return CAT;
    });
    return catP;
  }
  function applyPrices() {
    if (!CAT || !CFG) return;
    var o = CFG.prices || {};
    Object.keys(o).forEach(function (id) { if (CAT.by[id] && +o[id] > 0) CAT.by[id].price = +o[id]; });
    (CFG.hide || []).forEach(function (id) { if (CAT.by[id]) CAT.by[id].hidden = true; });
  }

  /* ---------- cart state ---------- */
  var cart = ls.get(KEY, {});
  function save() { ls.set(KEY, cart); badge(); if (drawer.classList.contains("on")) drawCart(); }
  function count() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0); }
  function add(id, q) {
    catalog().then(function () {
      var p = CAT.by[id]; if (!p || p.hidden) return;
      cart[id] = Math.max(p.minQty || 1, (cart[id] || 0) + (q || 1)); save(); toast(p.name + " added to cart"); bump();
    });
  }

  /* ---------- header button + drawer ---------- */
  var hd = document.querySelector(".hd .in");
  var cbtn = document.createElement("button");
  cbtn.className = "cartbtn"; cbtn.type = "button"; cbtn.setAttribute("aria-label", "Open cart");
  cbtn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L22 7H6"/></svg><b>0</b>';
  if (hd) { var mnu = hd.querySelector(".mnu"); hd.insertBefore(cbtn, mnu || null); }
  var drawer = document.createElement("aside");
  drawer.className = "cdrawer"; drawer.setAttribute("aria-label", "Cart");
  drawer.innerHTML = '<div class="cdh"><b>Your cart</b><button type="button" class="cx" aria-label="Close cart">✕</button></div><div class="cdl"></div><div class="cdf"></div>';
  var shade = document.createElement("div"); shade.className = "cshade";
  document.body.appendChild(shade); document.body.appendChild(drawer);
  function open() { drawCart(); drawer.classList.add("on"); shade.classList.add("on"); }
  function close() { drawer.classList.remove("on"); shade.classList.remove("on"); }
  cbtn.addEventListener("click", open); shade.addEventListener("click", close); drawer.querySelector(".cx").addEventListener("click", close);
  function badge() { var n = count(); cbtn.querySelector("b").textContent = n; cbtn.classList.toggle("has", n > 0); }
  function bump() { cbtn.classList.remove("bump"); void cbtn.offsetWidth; cbtn.classList.add("bump"); }
  function lines() { return Object.keys(cart).filter(function (id) { return CAT.by[id] && !CAT.by[id].hidden; }).map(function (id) { return { p: CAT.by[id], q: cart[id] }; }); }
  function total() { return lines().reduce(function (a, l) { return a + l.p.price * l.q; }, 0); }
  function drawCart() {
    catalog().then(function () {
      var L = lines(), list = drawer.querySelector(".cdl"), foot = drawer.querySelector(".cdf");
      if (!L.length) { list.innerHTML = '<p class="cempty">Your cart is empty.<br><a href="/shop/">Browse products →</a></p>'; foot.innerHTML = ""; return; }
      list.innerHTML = L.map(function (l) {
        return '<div class="cl"><img src="' + esc(l.p.img) + '" alt="" width="64" height="64" loading="lazy"><div><b>' + esc(l.p.name) + '</b><small>' + inr(l.p.price) + (l.p.minQty > 1 ? " · min " + l.p.minQty : "") + '</small>' +
          '<div class="qty"><button type="button" data-q="-1" data-id="' + esc(l.p.id) + '" aria-label="Less">−</button><span>' + l.q + '</span><button type="button" data-q="1" data-id="' + esc(l.p.id) + '" aria-label="More">+</button>' +
          '<button type="button" class="rm" data-rm="' + esc(l.p.id) + '">Remove</button></div></div><strong>' + inr(l.p.price * l.q) + '</strong></div>';
      }).join("");
      foot.innerHTML = '<div class="ctot"><span>Total (incl. GST)</span><b>' + inr(total()) + '</b></div><p class="cnote">' + esc(CAT.note) + '</p>' +
        '<button type="button" class="btn" style="width:100%" data-checkout>Checkout & pay online</button>' +
        '<a class="btn wa" style="width:100%;margin-top:8px" target="_blank" rel="noopener" href="' + waLink() + '">Order on WhatsApp</a>';
    });
  }
  drawer.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.dataset.q) { var id = t.dataset.id, p = CAT.by[id], n = (cart[id] || 0) + (+t.dataset.q); if (n < (p.minQty || 1)) delete cart[id]; else cart[id] = n; save(); }
    if (t.dataset.rm) { delete cart[t.dataset.rm]; save(); }
    if (t.hasAttribute("data-checkout")) checkout();
  });
  function waLink(extra) {
    var t = "Hi Ahuja Infosystems, I want to order:\n" + (CAT ? lines().map(function (l) { return "• " + l.q + " × " + l.p.name + " = " + inr(l.p.price * l.q); }).join("\n") + "\nTotal " + inr(total()) : "") + (extra || "");
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t);
  }

  /* ---------- checkout ---------- */
  var modal = document.createElement("div"); modal.className = "cmodal";
  modal.innerHTML = '<form class="cbox2" novalidate><div class="cdh"><b>Checkout</b><button type="button" class="cx" aria-label="Close">✕</button></div>' +
    '<label>Full name *<input name="name" required maxlength="60" autocomplete="name"></label>' +
    '<label>Mobile (WhatsApp) *<input name="phone" required inputmode="tel" pattern="[0-9+ ]{10,15}" maxlength="15" autocomplete="tel"></label>' +
    '<label>Email<input name="email" type="email" maxlength="80" autocomplete="email"></label>' +
    '<label>Delivery address *<textarea name="address" required maxlength="300" rows="2" autocomplete="street-address"></textarea></label>' +
    '<div class="c2"><label>City *<input name="city" required maxlength="40" autocomplete="address-level2"></label><label>PIN code *<input name="pin" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="postal-code"></label></div>' +
    '<label>GSTIN (for business invoice)<input name="gst" maxlength="15" style="text-transform:uppercase"></label>' +
    '<label>Note<input name="note" maxlength="200" placeholder="Installation needed? Preferred delivery time?"></label>' +
    '<div class="ctot"><span>Pay now</span><b data-sum></b></div><p class="cnote">Prepaid orders only. Secure payment by Razorpay (UPI, cards, net-banking). Delivery / installation charges, if any, are confirmed on WhatsApp before dispatch.</p>' +
    '<button class="btn" style="width:100%" data-pay>Pay securely with Razorpay</button><p class="cmsg" role="status"></p></form>';
  document.body.appendChild(modal);
  var form = modal.querySelector("form");
  modal.querySelector(".cx").addEventListener("click", function () { modal.classList.remove("on"); });
  function checkout() {
    if (!lines().length) return;
    var saved = ls.get("ahuja_buyer", {}); Object.keys(saved).forEach(function (k) { if (form[k]) form[k].value = saved[k]; });
    form.querySelector("[data-sum]").textContent = inr(total()); form.querySelector(".cmsg").textContent = "";
    close(); modal.classList.add("on"); setTimeout(function () { form.name.focus(); }, 60);
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var c = {}; ["name", "phone", "email", "address", "city", "pin", "gst", "note"].forEach(function (k) { c[k] = form[k].value.trim(); });
    ls.set("ahuja_buyer", { name: c.name, phone: c.phone, email: c.email, address: c.address, city: c.city, pin: c.pin, gst: c.gst });
    var b = form.querySelector("[data-pay]"), msg = form.querySelector(".cmsg");
    b.disabled = true; b.textContent = "Creating secure payment link…"; msg.textContent = "";
    var items = lines().map(function (l) { return { id: l.p.id, qty: l.q }; });
    Promise.race([post({ action: "shop_order", items: items, customer: c, page: location.pathname }), new Promise(function (r) { setTimeout(function () { r(null); }, 25000); })])
      .then(function (j) {
        if (j && j.ok && j.url) { msg.textContent = "Order " + j.orderNo + " saved. Opening Razorpay…"; cart = {}; save(); location.href = j.url; return; }
        var no = j && j.orderNo ? "\nOrder no. " + j.orderNo : "";
        msg.innerHTML = 'Online payment is not available right now. <a target="_blank" rel="noopener" href="' + waLink(no + "\nName: " + c.name + "\nCity: " + c.city + " " + c.pin) + '">Send this order on WhatsApp →</a>';
      })
      .catch(function () { msg.innerHTML = 'Could not reach the payment server. <a target="_blank" rel="noopener" href="' + waLink() + '">Order on WhatsApp →</a>'; })
      .then(function () { b.disabled = false; b.textContent = "Pay securely with Razorpay"; });
  });

  /* ---------- toast ---------- */
  var tst = document.createElement("div"); tst.className = "ctoast"; tst.setAttribute("role", "status"); document.body.appendChild(tst);
  var tt; function toast(t) { tst.innerHTML = esc(t) + ' <button type="button">View cart</button>'; tst.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { tst.classList.remove("on"); }, 3200); }
  tst.addEventListener("click", function (e) { if (e.target.tagName === "BUTTON") { tst.classList.remove("on"); open(); } });

  /* ---------- add-to-cart everywhere ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-add]"); if (!a) return;
    e.preventDefault(); add(a.getAttribute("data-add"), +(a.getAttribute("data-qty") || 1));
  });
  var rows = document.querySelectorAll(".pt tbody tr");
  if (rows.length) catalog().then(function () {
    var byName = {}; CAT.products.forEach(function (p) { byName[p.name.toLowerCase()] = p; });
    rows.forEach(function (tr) {
      var b = tr.querySelector("td b"), pc = tr.querySelector("td.p"); if (!b || !pc) return;
      var p = byName[b.textContent.trim().toLowerCase()]; if (!p || p.hidden) return;
      pc.textContent = inr(p.price);
      b.innerHTML = '<a class="plink" href="/shop/p/' + p.id + '/">' + esc(p.name) + '</a>';
      var btn = document.createElement("button"); btn.type = "button"; btn.className = "addc"; btn.setAttribute("data-add", p.id);
      btn.setAttribute("aria-label", "Add " + p.name + " to cart"); btn.textContent = "+ Cart"; pc.appendChild(btn);
    });
  });

  /* ---------- shop page ---------- */
  var shop = document.getElementById("shop");
  if (shop) catalog().then(function () {
    var grid = shop.querySelector(".sgrid"), q = shop.querySelector("input[type=search]"), chips = shop.querySelector(".schips");
    chips.innerHTML = '<button type="button" data-c="">All</button>' + CAT.categories.map(function (c) { return '<button type="button" data-c="' + c.key + '">' + esc(c.name) + ' <small>' + c.count + '</small></button>'; }).join("");
    function draw() {
      var c = location.hash.slice(1), t = (q.value || "").toLowerCase();
      chips.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.c === c); });
      var L = CAT.products.filter(function (p) { return !p.hidden && (!c || p.cat === c) && (!t || (p.name + " " + p.model + " " + p.note + " " + p.catName).toLowerCase().indexOf(t) >= 0); });
      grid.innerHTML = L.length ? L.map(card).join("") : '<p class="cempty">No products match. <a href="https://wa.me/' + WA + '">Ask us on WhatsApp →</a></p>';
      shop.querySelector("[data-n]").textContent = L.length + " products";
    }
    chips.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; history.replaceState(null, "", b.dataset.c ? "#" + b.dataset.c : location.pathname); draw(); });
    q.addEventListener("input", draw); window.addEventListener("hashchange", draw); draw();
  });
  function card(p) {
    return '<article class="pcard3"><a class="pim" href="/shop/p/' + p.id + '/"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" width="400" height="300"></a>' +
      '<div class="pbd"><small>' + esc(p.catName) + '</small><a href="/shop/p/' + p.id + '/"><h3>' + esc(p.name) + '</h3></a>' + (p.note ? '<p>' + esc(p.note) + '</p>' : '') +
      '<div class="prow"><b>' + inr(p.price) + '</b><button type="button" class="btn sm" data-add="' + p.id + '" data-qty="' + (p.minQty || 1) + '">Add to cart</button></div></div></article>';
  }

  /* ---------- live deals from the quote tool's master rates ---------- */
  var ld = document.getElementById("livedeals");
  if (ld) Promise.all([catalog(), fetch(API + "?rates=1").then(function (r) { return r.json(); }).catch(function () { return null; })]).then(function (res) {
    var R = res[1], M = {  // catalogue id -> master-rate path (same rates the quote tool uses)
      "cp-plus-2mp-ip-dome-camera-indoor": "RB.cp.ip_2mp_dome", "cp-plus-2mp-ip-bullet-camera-outdoor": "RB.cp.ip_2mp_bullet",
      "cp-plus-4mp-ip-dome-camera-indoor": "RB.cp.ip_4mp_dome", "cp-plus-4mp-ip-bullet-camera-outdoor": "RB.cp.ip_4mp_bullet",
      "eyra-2mp-smartduo-ip-dome-camera": "RB.eyra.ip_2mp_dome", "eyra-2mp-smartduo-ip-bullet-camera": "RB.eyra.ip_2mp_bullet",
      "cp-plus-8-channel-nvr": "RB.cp.nvr_8", "cp-plus-4-channel-nvr": "RB.cp.nvr_4", "tp-link-eap610-wifi-6-ceiling-access-point": "RNET.eap610"
    };
    var pick = (CFG && CFG.deals && CFG.deals.length ? CFG.deals : Object.keys(M)).filter(function (id) { return CAT.by[id] && !CAT.by[id].hidden; }).slice(0, 8);
    var upd = R && R.updated ? R.updated : CAT.updated;
    ld.querySelector(".dgrid").innerHTML = pick.map(function (id) {
      var p = CAT.by[id], base = p.price;
      if (R && M[id]) { var v = M[id].split(".").reduce(function (o, k) { return o && o[k]; }, R); if (+v > 0) base = Math.round(v * (M[id].indexOf("RNET") === 0 ? 1 : 1.05)); }
      if (!(CFG && CFG.prices && CFG.prices[id])) p.price = base;
      var deal = Math.round(base * 0.94);
      return '<article class="deal3"><span class="dtag">6% OFF in quote tool</span><a href="/shop/p/' + p.id + '/"><img src="' + esc(p.img) + '" alt="" loading="lazy" width="320" height="220"><h3>' + esc(p.name) + '</h3></a>' +
        '<div class="dpr"><s>' + inr(base) + '</s><b>' + inr(deal) + '</b></div><div class="dact"><a class="btn sm" href="/quote/">Get this price</a><button type="button" class="btn ghost sm" data-add="' + p.id + '" data-qty="' + (p.minQty || 1) + '">+ Cart</button></div></article>';
    }).join("");
    var u = ld.querySelector("[data-upd]"); if (u) u.textContent = "Rates synced with the quote tool · " + upd;
  });

  /* ---------- remote site config (edited by Claude in Google Drive: site-config.json) ---------- */
  function applyCfg(c) {
    if (!c) return; CFG = c; applyPrices();
    if (c.topbar && c.topbar.text) { var tb = document.querySelector(".topbar .in"); if (tb) { tb.children[0].textContent = c.topbar.text; var a = tb.querySelector("a"); if (a && c.topbar.link) { a.href = c.topbar.link; a.textContent = c.topbar.label || a.textContent; } } }
    if (c.banners && c.banners.length) document.querySelectorAll("[data-banners]").forEach(function (el) {
      el.innerHTML = c.banners.slice(0, 6).map(function (b) {
        var href = /^(https:\/\/|\/)/.test(b.link || "") ? b.link : "/";
        return '<a class="bnr" href="' + esc(href) + '"' + (/^https:/.test(href) ? ' rel="noopener" target="_blank"' : "") + ' style="--img:url(' + esc(/^\/assets\//.test(b.img || "") ? b.img : "/assets/photo/ai-3d-sm.webp") + ')"><span class="bk">' + esc(b.kicker || "") + '</span><b>' + esc(b.title || "") + '</b><span>' + esc(b.text || "") + '</span><em>' + esc(b.cta || "Open →") + '</em></a>';
      }).join("");
    });
    if (c.adsense && /^ca-pub-\d{10,20}$/.test(c.adsense.client || "")) ads(c.adsense);
    if (c.notice) { var n = document.querySelector(".snotice") || document.createElement("div"); n.className = "snotice"; n.textContent = c.notice; var main = document.querySelector("main"); if (main && !n.parentNode) main.insertBefore(n, main.firstChild); }
  }
  /* Google AdSense: only on blog pages (slots with class "adslot"); switched on from site-config.json */
  var adsOn = false;
  function ads(a) {
    var fill = function () {
      document.querySelectorAll(".adslot:not(.on)").forEach(function (el) {
        el.classList.add("on");
        el.innerHTML = '<ins class="adsbygoogle" style="display:block" data-ad-client="' + a.client + '"' + (/^\d+$/.test(a.slot || "") ? ' data-ad-slot="' + a.slot + '"' : "") + ' data-ad-format="auto" data-full-width-responsive="true"></ins>';
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
      });
    };
    if (!document.querySelector(".adslot")) return;
    if (!adsOn) { adsOn = true; var sc = document.createElement("script"); sc.async = true; sc.crossOrigin = "anonymous"; sc.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + a.client; document.head.appendChild(sc); window.addEventListener("ahuja:ads", fill); }
    fill();
  }
  var cached = ls.get(CFGKEY, null);
  if (cached && cached.t && Date.now() - cached.t < 30 * 60 * 1000) applyCfg(cached.c);
  else post({ action: "site_cfg" }).then(function (j) { if (j && j.ok && j.cfg) { ls.set(CFGKEY, { t: Date.now(), c: j.cfg }); applyCfg(j.cfg); } }).catch(function () {});
  badge();
})();
