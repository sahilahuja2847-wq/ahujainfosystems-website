AHUJA INFOSYSTEMS WEBSITE v4.2 (18 Dec 2026)
NEW: /ai-solutions/ (8 AI apps, each with its own page + WhatsApp trial form), /attendance/ (Staff Attendance App),
/marketing-kit/ (sales kits for NightWatch AI, Attendance App, AI apps: messages, captions, reel scripts, A4 flyer, QR).
GitHub-ready: README.md, DEPLOY-HOSTINGER.md, .github/workflows/deploy.yml. Root .htaccess now hides README/DEPLOY/.git files.
Upload exactly as before (public_html, keep .htaccess files, purge cache).

AHUJA INFOSYSTEMS WEBSITE v4.1 — "J.A.R.V.I.S." EDITION (07 Dec 2026)
v4.1: deals page shows no store photos (Amazon rules) — category tiles, 4★+ only; About page has a Portfolio section linking /portfolio/raj-mahal/.
NEW in v4.0:
- Whole site re-themed: obsidian #030712, arc cyan #00F0FF, amber #FF9900, HUD scanlines and corner brackets (assets/style.css, fx.js).
- /deals/ rebuilt as Mega Deals: "Today's 10 fresh" + filterable grid of all live deals (store, category, search, sort).
  Data comes live from Drive file "deals-live.json" (written by backend/affiliate_engine.py every morning) through the
  Apps Script action "deals" → paste _setup/Website-addon-paste-at-bottom-of-Code.gs (v5.3) and redeploy (New version).
  Fallback file: /assets/deals.json (empty until the engine runs).
- New page /autoreel-studio/ (AutoReel & Social AI Studio, white-label partner mode). Added to sitemap.xml + llms.txt.
- /ai-tools/ now opens with an "All our AI tools" hub; "AI Hub" link added to the menu on every page.

AHUJA INFOSYSTEMS WEBSITE v3.4 — ONE ZIP, EVERYTHING INCLUDED (04 Dec 2026)
NEW in v3.4: /wifi-solutions/, /industrial-network-solutions/, /hostel-college-wifi/ (TP-Link Omada, smart switches, PA, AI network planner), menu "Networking" now opens /wifi-solutions/.

UPLOAD: upload everything in this zip to public_html (replace the old site), keep the .htaccess files, clear Hostinger cache.
No PHP, database or API keys are needed on the website.

PAGES: /shop/ (cart + Razorpay), /shop/p/<product>/ (77 product pages), /quote-tool/, /nightwatch/ + /nightwatch/demo/,
/blog/ (5 articles + new articles published automatically 3 times a week), banners on every page.

FOR SAHIL — folder /_setup/ (blocked from public):
- Website-addon-paste-at-bottom-of-Code.gs → paste at the bottom of Code.gs ("Ahuja Leads" Apps Script), remove any older
  NightWatch/Website add-on first, then Deploy → Manage deployments → Edit → New version → Deploy.
  Powers: NightWatch AI chat + leads, shop orders + Razorpay links, blog articles from Drive, remote site settings.
- Drive files used live (quote tool folder): site-config.json, shop-catalog.json, nightwatch-brain.md, folder "Ahuja Blog Posts".

TEST AFTER UPLOAD: 1) /shop/ → add to cart → checkout → row in "Shop Orders" + Razorpay opens.
2) /nightwatch/ → fill form → ask assistant → row in "NightWatch Leads".  3) /blog/ shows articles.
