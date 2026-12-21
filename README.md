# Riya Photo Studio — Landing Page + Admin Panel

**Next.js 16 · React 19 · TypeScript · Tailwind CSS 4**

A "Luxe Noir Rose" landing page: a dark page with a slowly moving rose-peach-lilac glow, twinkling sparkles, a script "R" monogram in a spinning gradient ring, a letter-spaced serif name, a rating line with customer photos, a 3D stack of 3 photos that fan out on load, a glowing gradient button plus glass buttons, glass album cards, services and a footer. It comes with a mobile-friendly admin panel built in React.

## Admin panel (`/admin`)

- **Live:** visitors online now, last 5 minutes, a 5-minute chart (1 h–24 h), clicks per button and album, and recent clicks. Refreshes every 5 s.
- **Stats:** today, 14-day chart, clicks per button and album, a day-wise table, and a reset button.
- **Buttons:** label, link, icon (visual picker) and look (Rose-peach glow, Lilac-rose or Glass). Buttons can be added, removed, reordered or hidden. "Jaldi link badlo" edits all links at once, and "Link test karo" opens a link to check it.
- **Logo & Photos:** full name, big name (RIYA), the line under it, monogram letter or a logo photo, the rating line (rating, text, up to 5 small customer photos), the 3 stacked photos and the label on the front photo.
- **Albums:** tapping anywhere on a card opens the link (clicks are counted). Each album has an optional badge, 3 photos, a description and a category (optional round stories that scroll to the album).
- **Text, Services, Footer, Rang (colours), Password.**

Saving puts link changes live within about 0.1 s.

## How it's built

| Part | How |
|---|---|
| Public page | React Server Component, pre-rendered as static HTML and rebuilt instantly on save (`revalidatePath`) |
| Admin | React client app (`src/components/admin`) + route handlers under `/api/admin/*` |
| Clicks | `/go/<id>` and `/album/<id>` count the click, then redirect to the latest link |
| Live | Page pings `/api/ping` every 25 s while visible; counted in memory, saved every minute |
| Data | `data/` folder: settings.json, stats.json, uniq.json (today's unique visitors, kept across restarts), live.json, auth.json, uploads/ (no database) |
| Counting | Limited per visitor session, so many people on one mobile IP are all counted, while one person reloading is not counted again and again |
| Photos | Uploads re-encoded to WebP with sharp; small copies at `/img/<w>/<file>` with srcset |
| Fonts & icons | Self-hosted (no Google/CDN requests) |

## Tested

Run behind nginx, the same setup as on the VPS (200 parallel users, 20 s each):

| Test | Requests/sec | Avg latency | Errors |
|---|---|---|---|
| Landing page | ~8,300 | 24 ms | 0 |
| Visit counter / live ping / button click | ~1,300–1,500 | ~140 ms | 0 |

1 lakh visitors/day is about 1–2 per second on average, so these numbers leave a very large margin.

Counting checks: 100 people on one IP → 100 visits / 100 unique; one person reloading 20 times → counted 5 times, 1 unique; 150 clicks from one IP → 150; bots not counted; after a restart the unique count stays the same.

Security checks that passed: script injection in every field, `javascript:` links, a fake (non-image) upload, path traversal, admin API calls without login or without the admin header, colour/style/icon injection, unknown extra fields (dropped), and password change logging out other devices.

## Deploy on the VPS (other sites keep running)

This app uses its own name (`riya-landing`), port (`3013`) and nginx file.

1. Point DNS **A** records for `@` and `www` to the VPS IP.
2. **Deploy key**, done once so updates never ask for a token:
   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/riya_deploy -N "" -C "riya-vps"
   cat ~/.ssh/riya_deploy.pub    # GitHub repo → Settings → Deploy keys → Add (read-only)
   cat >> ~/.ssh/config <<'EOC'

   Host github-riya
     HostName github.com
     User git
     IdentityFile ~/.ssh/riya_deploy
     IdentitiesOnly yes
   EOC
   ssh -o StrictHostKeyChecking=accept-new -T github-riya
   ```
3. Install (prints the admin password at the end):
   ```bash
   cd /var/www
   git clone git@github-riya:Pranjalhu/riya-photo-studio.git
   cd riya-photo-studio
   sudo bash deploy/setup.sh yourdomain.com
   ```

- **Update:** `cd /var/www/riya-photo-studio && bash deploy/update.sh`. It builds next to the live site, then swaps the new build in.
- **Backup:** copy the `data/` folder.
- **Forgot the password:** `rm data/auth.json && pm2 restart riya-landing`. The `ADMIN_PASSWORD` in `.env` then works again.
- **Load test on the VPS** (not counted in stats): `HOST_HEADER=yourdomain.com node loadtest/run.mjs http://127.0.0.1:80`

## Develop

```bash
npm ci
cp .env.example .env   # set ADMIN_PASSWORD
npm run dev            # http://localhost:3013
npm run typecheck
```
