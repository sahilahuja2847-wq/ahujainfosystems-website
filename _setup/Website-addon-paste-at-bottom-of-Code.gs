/* ===== WEBSITE add-on (v5.3): NightWatch AI demo + online shop (Razorpay) + remote site config + Mega Deals =====
   v5.3 (07 Dec 2026): new action "deals" serves Drive file "deals-live.json" (written every morning by
   backend/affiliate_engine.py on Sahil's laptop into the synced Drive folder) to the website's /deals/ page.
   Also action "ais": today's lead counts for the AIS / J.A.R.V.I.S. desktop HUD. Needs Script property AIS_KEY
   (Project Settings → Script properties → Add: AIS_KEY = any long secret, same value in the HUD's settings.env).
   Also actions "rm_ask" / "rm_lead" for the RAJ MAHAL banquet concept site: AI wedding concierge (Drive file
   "rajmahal-brain.md", same GEMINI_KEY) and package-estimate enquiries into the tab "Raj Mahal Leads".
   Paste at the BOTTOM of Code.gs in the "Ahuja Leads" Apps Script, then:
   Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.
   (Same URL keeps working — the website and quote tool need no change.)

   Uses the SAME Gemini key you already set for Riya (Script property GEMINI_KEY).
   The assistant's knowledge lives in Google Drive file "nightwatch-brain.md" —
   replace that file to change what the assistant says (no redeploy needed).
   Leads go to a new tab "NightWatch Leads" in this sheet.
   Shop orders go to a new tab "Shop Orders"; payment links use your existing makePayLink() (Razorpay add-on v4.2).
   Prices are re-checked on the server from Drive file "shop-catalog.json" (+ overrides in "site-config.json").
   "site-config.json" in Drive controls the website's top bar, banners, notice, featured deals and price overrides —
   Claude can edit that file from chat and the website updates within 30 minutes. No redeploy needed for any Drive file. */

const NW_TAB = 'NightWatch Leads';
const NW_HEAD = ['First seen', 'Last seen', 'Product', 'Company', 'Name', 'Mobile', 'City', 'Sites', 'Cameras', 'Asked the AI for', 'Session', 'Status'];
const NW_MAX_PER_HOUR = 40;      // AI messages per visitor per hour
const NW_MAX_ALL_HOUR = 600;     // AI messages per hour for the whole website

function doPost(e) {
  let d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) {}
  let out;
  try {
    if (d.action === 'nw_ask') out = nwAsk_(d);
    else if (d.action === 'nw_lead') out = nwLead_(d);
    else if (d.action === 'shop_order') out = shopOrder_(d);
    else if (d.action === 'site_cfg') out = { ok: true, cfg: siteCfg_() };
    else if (d.action === 'blog_list') out = { ok: true, posts: blogList_() };
    else if (d.action === 'blog_get') out = { ok: true, post: blogGet_(d.slug) };
    else if (d.action === 'deals') out = { ok: true, data: dealsLive_() };
    else if (d.action === 'ais') out = aisSummary_(d);
    else if (d.action === 'rm_ask') out = nwAsk_(d, rmBrain_());
    else if (d.action === 'rm_lead') out = rmLead_(d);
    else out = { ok: false, err: 'unknown_action' };
  } catch (err) { out = { ok: false, err: String(err).slice(0, 200) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function nwBrain_() {
  const f = newestFile_('nightwatch-brain.md');
  return f ? f.getBlob().getDataAsString('UTF-8') : 'You are the NightWatch AI assistant of Ahuja Infosystems. Reply ONLY as JSON {"reply":"...","feasibility":"info","actions":[]}.';
}

function nwLimit_(sid) {
  const c = CacheService.getScriptCache(), h = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMddHH');
  const k1 = 'nw_' + String(sid || 'x').slice(0, 40) + h, k2 = 'nw_all' + h;
  const a = +(c.get(k1) || 0), b = +(c.get(k2) || 0);
  if (a >= NW_MAX_PER_HOUR || b >= NW_MAX_ALL_HOUR) return false;
  c.put(k1, String(a + 1), 3700); c.put(k2, String(b + 1), 3700);
  return true;
}

function nwAsk_(d, brain) {
  const key = String(PropertiesService.getScriptProperties().getProperty('GEMINI_KEY') || '').trim();
  if (!key) return { ok: false, err: 'no_key' };
  if (!nwLimit_(d.sid)) return { ok: false, err: 'busy' };
  const sys = (brain || nwBrain_()) + '\n\n## Context\n' + String(d.context || '').slice(0, 1500);
  const contents = [];
  (d.history || []).slice(-12).forEach(function (h) {
    const t = String((h && h.content) || '').slice(0, 2000);
    if (!t) return;
    const role = h.role === 'assistant' ? 'model' : 'user';
    if (contents.length && contents[contents.length - 1].role === role) contents[contents.length - 1].parts[0].text += '\n' + t;
    else contents.push({ role: role, parts: [{ text: t }] });
  });
  if (!contents.length || contents[0].role !== 'user') return { ok: false, err: 'bad_history' };
  const models = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];
  const configs = [
    { temperature: 0.3, maxOutputTokens: 2048, responseMimeType: 'application/json', thinkingConfig: { thinkingBudget: 0 } },
    { temperature: 0.3, maxOutputTokens: 4096, responseMimeType: 'application/json' }
  ];
  let last = '';
  for (let i = 0; i < models.length; i++) {
    for (let c = 0; c < configs.length; c++) {
      try {
        const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[i] + ':generateContent', {
          method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': key },
          payload: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: contents, generationConfig: configs[c] }) });
        if (r.getResponseCode() !== 200) { last = models[i] + ' ' + r.getResponseCode(); continue; }
        const j = JSON.parse(r.getContentText()), cand = j.candidates && j.candidates[0];
        const t = cand && cand.content && cand.content.parts ? cand.content.parts.filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('') : '';
        if (t.trim()) return { ok: true, text: t.trim(), model: models[i] };
        last = models[i] + ' empty';
      } catch (e) { last = String(e).slice(0, 150); }
    }
  }
  return { ok: false, err: 'ai_failed', detail: last };
}

function nwLead_(d) {
  const info = d.info || {};
  const clean = function (s, n) { return String(s == null ? '' : s).replace(/[<>]/g, '').slice(0, n || 80); };
  const phone = clean(info.phone, 16);
  if (!phone) return { ok: false, err: 'no_phone' };
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(NW_TAB);
    if (!sh) {
      sh = ss.insertSheet(NW_TAB, 0);
      sh.getRange(1, 1, 1, NW_HEAD.length).setValues([NW_HEAD]).setFontWeight('bold').setBackground(NAVY).setFontColor('#ffffff');
      sh.setFrozenRows(1); sh.setColumnWidth(10, 420);
    }
    const now = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MM-yyyy HH:mm');
    const sid = clean(d.sid, 40);
    const notes = (d.notes || []).map(function (x) { return clean(x, 200); }).join(' · ');
    const product = ({ hostel: 'Hostel', warehouse: 'Warehouse', industry: 'Industry' })[d.edition] || clean(d.edition, 20);
    const last = sh.getLastRow();
    let row = 0;
    if (last > 1) {
      const sids = sh.getRange(2, 11, last - 1, 1).getValues();
      for (let i = 0; i < sids.length; i++) if (sids[i][0] === sid) { row = i + 2; break; }
    }
    const vals = [now, product, clean(info.company), clean(info.name, 40), "'" + phone, clean(info.city, 40), clean(info.sites, 10), clean(info.cams, 16), notes, sid];
    if (row) sh.getRange(row, 2, 1, vals.length).setValues([vals]);
    else { sh.insertRowAfter(1); sh.getRange(2, 1, 1, NW_HEAD.length).setValues([[now].concat(vals).concat(['New'])]); }
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/* Run once from the editor to check the AI works: */
function testNightWatch() {
  Logger.log(JSON.stringify(nwAsk_({ sid: 'test', context: 'Visitor: Test, company "Demo Logistics", city Sonipat. Edition: Warehouse.',
    history: [{ role: 'user', content: 'Can you count boxes loaded in each truck?' }] })));
}


/* ---------- remote site config ---------- */
function siteCfg_() {
  const c = CacheService.getScriptCache(), hit = c.get('site_cfg');
  if (hit) return JSON.parse(hit);
  const f = newestFile_('site-config.json');
  let cfg = {};
  try { cfg = f ? JSON.parse(f.getBlob().getDataAsString('UTF-8')) : {}; } catch (e) { cfg = {}; }
  c.put('site_cfg', JSON.stringify(cfg), 300);
  return cfg;
}

/* ---------- online shop ---------- */
function shopCatalog_() {
  const f = newestFile_('shop-catalog.json');
  const cat = f ? JSON.parse(f.getBlob().getDataAsString('UTF-8')) : {};
  const cfg = siteCfg_(), o = cfg.prices || {};
  Object.keys(o).forEach(function (id) { if (cat[id] && +o[id] > 0) cat[id].price = +o[id]; });
  (cfg.hide || []).forEach(function (id) { delete cat[id]; });
  return cat;
}
function shopOrder_(d) {
  const cat = shopCatalog_(), c = d.customer || {};
  const clean = function (s, n) { return String(s == null ? '' : s).replace(/[<>]/g, '').trim().slice(0, n || 80); };
  const phone = clean(c.phone, 16).replace(/\D/g, '').slice(-10);
  if (phone.length !== 10) return { ok: false, err: 'bad_phone' };
  const lines = [];
  let total = 0;
  (d.items || []).slice(0, 60).forEach(function (it) {
    const p = cat[it && it.id]; if (!p) return;
    const q = Math.max(p.minQty || 1, Math.min(500, Math.floor(+it.qty || 0)));
    if (!q) return;
    lines.push(q + ' x ' + p.name + ' @ ' + p.price);
    total += q * p.price;
  });
  if (!lines.length || total < 1) return { ok: false, err: 'empty' };
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  let no;
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName('Shop Orders');
    const HEAD = ['Date & time', 'Order No', 'Name', 'Mobile', 'Email', 'Address', 'City', 'PIN', 'GSTIN', 'Items', 'Total (Rs)', 'Payment link', 'Status', 'Note'];
    if (!sh) { sh = ss.insertSheet('Shop Orders', 0); sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground(NAVY).setFontColor('#ffffff'); sh.setFrozenRows(1); sh.setColumnWidth(10, 420); }
    const props = PropertiesService.getScriptProperties();
    const n = (+props.getProperty('SHOP_SEQ') || 1000) + 1; props.setProperty('SHOP_SEQ', String(n));
    no = 'AI-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd') + '-' + n;
    sh.insertRowAfter(1);
    sh.getRange(2, 1, 1, HEAD.length).setValues([[new Date(), no, clean(c.name, 60), "'" + phone, clean(c.email), clean(c.address, 300), clean(c.city, 40), "'" + clean(c.pin, 6),
      clean(c.gst, 15).toUpperCase(), lines.join('\n'), total, '', 'Payment pending', clean(c.note, 200)]]);
    sh.getRange(2, 1).setNumberFormat('dd mmm, h:mm am/pm'); sh.getRange(2, 11).setNumberFormat('₹#,##0');
  } finally { lock.releaseLock(); }
  let url = null;
  try {
    if (typeof makePayLink === 'function') {
      const r = makePayLink({ no: no, amt: total, name: clean(c.name, 60), phone: phone, kind: 'Online order', total: total, area: clean(c.city, 40) });
      if (r && r.ok) url = r.url;
    }
  } catch (e) {}
  if (url) {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Shop Orders');
    const f = sh.createTextFinder(no).matchEntireCell(true).findNext();
    if (f) sh.getRange(f.getRow(), 12).setValue(url);
  }
  return { ok: true, orderNo: no, total: total, url: url };
}


/* ---------- blog: articles written automatically into Drive folder "Ahuja Blog Posts" (one .json per article) ---------- */
const BLOG_FOLDER_ID = '1u_aCDdDL2337Lktyv9-qC044jCh-1fzK';
function blogFiles_() {
  const out = [], it = DriveApp.getFolderById(BLOG_FOLDER_ID).getFiles();
  while (it.hasNext()) { const f = it.next(); if (!f.isTrashed() && /\.json$/i.test(f.getName())) out.push(f); }
  return out;
}
function blogList_() {
  const c = CacheService.getScriptCache(), hit = c.get('blog_list');
  if (hit) return JSON.parse(hit);
  const today = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
  const L = [];
  blogFiles_().forEach(function (f) {
    try { const p = JSON.parse(f.getBlob().getDataAsString('UTF-8'));
      if (p.slug && p.title && p.status !== 'draft' && (p.date || '') <= today) L.push({ slug: p.slug, title: p.title, desc: p.desc || '', date: p.date || '', cat: p.cat || 'Guides', cover: p.cover || '' });
    } catch (e) {}
  });
  L.sort(function (a, b) { return b.date.localeCompare(a.date); });
  c.put('blog_list', JSON.stringify(L.slice(0, 200)), 600);
  return L.slice(0, 200);
}
function blogGet_(slug) {
  slug = String(slug || '').replace(/[^a-z0-9-]/g, '').slice(0, 90);
  if (!slug) return null;
  const c = CacheService.getScriptCache(), hit = c.get('blog_' + slug);
  if (hit) return JSON.parse(hit);
  let post = null;
  blogFiles_().some(function (f) {
    try { const p = JSON.parse(f.getBlob().getDataAsString('UTF-8')); if (p.slug === slug && p.status !== 'draft') { post = p; return true; } } catch (e) {}
    return false;
  });
  if (post && JSON.stringify(post).length < 90000) c.put('blog_' + slug, JSON.stringify(post), 600);
  return post;
}


/* ---------- v5.3 Mega Deals: Drive file "deals-live.json" (70+ deals, 10 fresh daily) ---------- */
function dealsLive_() {
  const c = CacheService.getScriptCache(), hit = c.get('deals_live');
  if (hit) return JSON.parse(hit);
  const f = newestFile_('deals-live.json');
  let d = { updated: '', deals: [] };
  try { d = f ? JSON.parse(f.getBlob().getDataAsString('UTF-8')) : d; } catch (e) {}
  const ok = function (u) { return /^https:\/\//i.test(String(u || '')); };
  d.deals = (d.deals || []).filter(function (x) { return x && x.title && ok(x.link) && +x.price > 0; }).slice(0, 120)
    .map(function (x) { return { id: x.id, title: String(x.title).slice(0, 140), store: x.store, cat: x.cat, price: +x.price, mrp: +x.mrp || 0,
      img: ok(x.img) ? x.img : '', link: x.link, added: x.added, checked: x.checked, fresh: !!x.fresh }; });
  const s = JSON.stringify(d);
  if (s.length < 95000) c.put('deals_live', s, 900);
  return d;
}


/* ---------- v5.3 AIS desktop HUD: today's leads summary (protected by Script property AIS_KEY) ---------- */
function aisSummary_(d) {
  const key = PropertiesService.getScriptProperties().getProperty('AIS_KEY');
  if (!key || String(d.key || '') !== key) return { ok: false, err: 'bad_key' };
  const tz = 'Asia/Kolkata', today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const out = { ok: true, today: today, tabs: [], latest: [] };
  SpreadsheetApp.getActiveSpreadsheet().getSheets().forEach(function (sh) {
    const n = sh.getLastRow();
    if (n < 2) return;
    const rows = sh.getRange(Math.max(2, n - 199), 1, Math.min(200, n - 1), Math.min(6, sh.getLastColumn())).getValues();
    let c = 0;
    rows.forEach(function (r) {
      const t = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'yyyy-MM-dd') : String(r[0]).slice(0, 10);
      if (t === today) { c++; out.latest.push({ tab: sh.getName(), cells: r.slice(1, 5).map(function (x) { return String(x).slice(0, 40); }) }); }
    });
    out.tabs.push({ tab: sh.getName(), today: c, total: n - 1 });
  });
  out.latest = out.latest.slice(-6);
  return out;
}


/* ---------- v5.3 RAJ MAHAL banquet concept site: AI concierge + estimate enquiries ---------- */
function rmBrain_() {
  const f = newestFile_('rajmahal-brain.md');
  return f ? f.getBlob().getDataAsString('UTF-8') : 'You are the wedding concierge of RAJ MAHAL. Reply ONLY as JSON {"reply":"..."}.';
}
function rmLead_(d) {
  const clean = function (s, n) { return String(s == null ? '' : s).replace(/[<>=+@]/g, ' ').trim().slice(0, n || 80); };
  const phone = clean(d.phone, 16).replace(/[^0-9 ]/g, '');
  if (phone.replace(/\D/g, '').length < 10) return { ok: false, err: 'no_phone' };
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName('Raj Mahal Leads');
    if (!sh) { sh = ss.insertSheet('Raj Mahal Leads'); sh.appendRow(['Time', 'Name', 'Mobile', 'Event date', 'Event', 'Guests', 'Venue', 'Menu', 'Decor', 'Add-ons', 'Estimate (₹)', 'Message']); sh.setFrozenRows(1); }
    sh.appendRow([new Date(), clean(d.name, 60), phone, clean(d.date, 20), clean(d.event, 30), Math.min(+d.guests || 0, 10000), clean(d.venue, 40),
      clean(d.menu, 30), clean(d.decor, 30), clean(d.addons, 120), Math.min(+d.estimate || 0, 100000000), clean(d.msg, 300)]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
