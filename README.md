# ahujainfosystems.com — website (v4.2, 18 Dec 2026)

Static website for Ahuja Infosystems, Sonipat. Plain HTML/CSS/JS, no build step, no database. Runs on Hostinger (Apache).

## What's in v4.2 (new)
| Page | What it is |
|---|---|
| `/ai-solutions/` | Hub of 8 WhatsApp AI apps with a free-trial form |
| `/ai-solutions/leadcatcher/` `paychase/` `reviewboost/` `quotegenie/` `dailybrief/` `contentpilot/` | One page per app: problem, features, steps, price, trial form |
| `/attendance/` | Staff Attendance App (bike-meter photo, location, hours, KMs, salary) |
| `/marketing-kit/` | Kits hub (noindex, for team and dealers) |
| `/marketing-kit/nightwatch/` `attendance/` `ai-solutions/` | Pitch, WhatsApp messages, captions, reel script, printable A4 flyer, square post, QR code, objection answers |
| `/nightwatch/marketing-kit/` `/attendance/marketing-kit/` `/ai-tools/marketing-kit/` | Short links that open the kits |

Also: AI Tools hub links the new pages, footer on every page links them, `sitemap.xml` and `llms.txt` updated. New files: `assets/kit.css`, `assets/kit.js`, `assets/kit/*.png` (QR codes).

Existing pages are unchanged: shop, quote, NightWatch + demo, blog, deals, price list, etc. (see `README-developer.txt`).

## Folders
- `/assets/` styles, scripts, photos
- `/_setup/` Apps Script add-on and Drive JSON files for Sahil. Blocked from the public by its own `.htaccess`.

## Deploy / update
See **DEPLOY-HOSTINGER.md**.
