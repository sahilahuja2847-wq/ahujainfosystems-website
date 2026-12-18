# Putting the website on Hostinger

## First upload (zip, 5 minutes)
1. hPanel → Websites → ahujainfosystems.com → **File Manager** → open `public_html`.
2. Delete the old site files (keep nothing except folders Hostinger made, like `.well-known`).
3. Upload `ahujainfosystems-website-v4.2.zip` → right-click → **Extract** into `public_html`.
   Make sure `index.html` sits directly in `public_html`, not inside a sub-folder.
4. Hidden files must be there: `public_html/.htaccess` and `public_html/_setup/.htaccess`.
5. hPanel → **Cache Manager** → Purge all. Open https://ahujainfosystems.com/attendance/ to check.

## Easy updates with GitHub (one-time setup, then automatic)
Create a **private** repo on GitHub named `ahujainfosystems-website` (empty, no README), then push this folder to it
(Claude can do the push once the repo exists).

### Option A — Hostinger Git (simplest)
1. hPanel → Websites → **Advanced → Git**.
2. Repository: `https://github.com/<your-github-user>/ahujainfosystems-website.git`, Branch: `main`, Directory: leave **empty** (= public_html).
   For a private repo, Hostinger shows an SSH key: add it in GitHub → repo → Settings → **Deploy keys**, and use the SSH address
   `git@github.com:<your-github-user>/ahujainfosystems-website.git`.
   Hostinger needs `public_html` empty for the first Git deploy.
3. Click **Create**, then turn on **Auto Deployment** and copy the webhook URL into GitHub → repo → Settings → **Webhooks** → Add webhook (Content type: application/json, push event).
4. From now on every change pushed to `main` goes live in under a minute. Delete `.github/workflows/deploy.yml` if you use this option.

### Option B — GitHub Actions FTP (works on every Hostinger plan)
1. hPanel → Files → **FTP Accounts**: note hostname, username, set a password.
2. GitHub → repo → Settings → Secrets and variables → Actions → add `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`.
3. Every push to `main` runs `.github/workflows/deploy.yml` and uploads only changed files.

## After any update
Purge the Hostinger cache if a page still looks old.
