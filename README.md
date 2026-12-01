<p align="center">
  <img src="public/icons/icon.svg" alt="NextPay logo" width="96" height="96">
</p>

<h1 align="center">NextPay</h1>

<p align="center"><strong>How much can I safely spend before my next payday?</strong></p>

NextPay is a personal cash-flow app built around paydays instead of calendar months. Every figure is scoped to the pay cycle you're looking at, so a tight week shows up before it arrives, not after.

It's a single-person tool you host yourself. You enter your own pay schedule, bills, income and spending. Everything is stored in one SQLite file on your server: no bank connections, no sync service, nothing sent anywhere else.

<p align="center">
  <img src="docs/screenshots/home.png" alt="Home: safe to spend this cycle, status and daily budget" width="260">
  <img src="docs/screenshots/cycles.png" alt="Cycles: the next six paydays at a glance" width="260">
  <img src="docs/screenshots/calendar.png" alt="Calendar: paydays and bills by date" width="260">
</p>

## How it works

- **A cycle runs from one payday to the day before the next.** Weekly, every two weeks or monthly, anchored to a payday you pick.
- **Bills are set aside ahead of time.** Each paycheck puts away an even share of every upcoming bill, so each bill is fully covered on its due date. Big bills are spread over the paydays before them (a yearly bill over about a year of paychecks) instead of landing on one cycle.
- **Spending money restarts each payday.** Apart from what's saved for bills, a surplus or shortfall never carries into the next cycle.
- **Safe to spend** is what's left of the cycle's income after its bill set-asides. It comes with a daily budget and a plain status: *healthy*, *tight* (below your floor) or *deficit*.
- **Every number is traceable.** Tap a total to see the items that make it up.

You choose one of two tracking modes in onboarding, and can switch any time in Settings:

| Mode | Safe to spend | What you log |
|---|---|---|
| **Simple** (default) | cycle income − cycle set-asides − unexpected expenses | Only the big surprises, like a car repair. Bills log themselves. |
| **Ledger** | your balance + income still expected − bills still unpaid − money saved for later bills | Every purchase and deposit, starting from your real bank balance. |

## Features

- **Home:** the safe-to-spend number, days left, daily budget, a low-balance banner when you dip below your floor, and stacked cards for bills, income and spending. The Bills sheet lists what's due this cycle and what each bill takes from this paycheck. Step back and forth between cycles.
- **Cycles:** the next six paydays side by side, with how much each sets aside, the bills it pays, what stays saved for later bills, and the tight ones called out.
- **Calendar:** month and week views of every payday and bill, with paid bills marked off.
- **Recurring:** bills and extra income on a schedule (a weekday every 1 to 4 weeks, a day of the month, or every N days). Auto-pay bills mark themselves paid on their due date.
- **Settings:** pay profile, tracking mode, floor and warning, sign out, and your data: download a backup, restore one, load sample data, or start clean.
- **Installs on your phone** as a full-screen app (PWA), with an offline page instead of stale numbers when the server can't be reached.
- **Accessible:** keyboard shortcuts (`1` to `5` switch tabs, `?` opens help, `Esc` closes sheets), visible focus, status never shown by color alone, and reduced motion respected.

## Tech stack

Next.js 16 (App Router, React 19, TypeScript), SQLite with `better-sqlite3` and Drizzle ORM, Zod, Tailwind CSS 4, Motion, argon2 password hashing, a hand-written service worker, Vitest and Playwright, Biome, pnpm. It ships as one Docker image.

More detail: [PRD.md](PRD.md) is the product spec, [CLAUDE.md](CLAUDE.md) explains how the code is organised, and [docs/design/mockup.html](docs/design/mockup.html) is the approved design.

## Run it locally

You need Node 22 and pnpm 10 (`corepack enable` sets up the version pinned in `package.json`).

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

The first visit opens onboarding: choose a password, then set up your pay. To try it with made-up numbers, run `pnpm db:seed` before onboarding, or use **Settings → Reload sample data** afterwards.

The database is created at `./data/nextpay.db` and migrations run on start.

| Command | What it does |
|---|---|
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm test` | Unit and integration tests (Vitest) |
| `pnpm e2e` | End-to-end tests (Playwright, iPhone viewport, port 3100) |
| `pnpm typecheck` | TypeScript check |
| `pnpm check` / `pnpm fix` | Lint and format with Biome |
| `pnpm db:generate` | Create a migration after a schema change |
| `pnpm db:seed` | Load the sample data into `DATABASE_PATH` |

## Self-hosting

NextPay is meant to run on a home server, NAS or small VPS, and be opened from your phone and computer. It's one container with one persistent folder (`/data`, holding the SQLite file).

### Configuration

| Variable | Default | What it does |
|---|---|---|
| `TZ` | `America/Toronto` | Your time zone. It decides what "today" is, so paydays and due dates roll over at your midnight. |
| `TRUST_PROXY` | `false` | Set to `true` when NextPay sits behind a reverse proxy (Coolify, Caddy, Traefik, Nginx). Login rate limiting (5 tries per 15 minutes) then counts each visitor separately, using the address your proxy adds to `X-Forwarded-For`. |
| `SETUP_CODE` | empty | Recommended on a fresh deploy. The first-run password screen asks for this code, so nobody who finds the URL before you can claim the app. You can remove it once your password is set. |
| `DATABASE_PATH` | `/data/nextpay.db` | Where the SQLite file lives inside the container. You shouldn't need to change it. |

There's no secret key to generate. Session tokens are random and only their hash is stored. See [.env.example](.env.example).

### Option A: Coolify

1. In Coolify, **New Resource → Private Repository (with GitHub App)**, pick `MyNextPay`, branch `main`, and set **Build Pack** to **Dockerfile**.
2. **General:** set **Ports Exposes** to `3000` and your **Domain**, for example `https://nextpay.example.com`. Coolify's proxy gets the HTTPS certificate.
3. **Persistent Storage → Add → Volume Mount:** name `nextpay-data`, destination path `/data`. Without this, every redeploy starts from an empty database.
4. **Environment Variables:** `TZ` (your time zone), `TRUST_PROXY=true`, and `SETUP_CODE` set to a long random string (`openssl rand -hex 16`).
5. **Deploy.** Coolify uses the image's built-in health check (`/api/health`). When it shows healthy, open your domain, enter the setup code, and choose your password.
6. Optional: turn on **Auto Deploy** so every merge to `main` redeploys. Migrations run automatically on start.

### Option B: Docker Compose

```bash
git clone https://github.com/HomieEddy/MyNextPay.git nextpay
cd nextpay
SETUP_CODE=$(openssl rand -hex 16) && echo "Setup code: $SETUP_CODE"
SETUP_CODE=$SETUP_CODE docker compose up -d --build
```

Data lives in the `nextpay-data` Docker volume. The container runs as a non-root user with uid/gid 1001; if you swap the volume for a bind mount such as `./data:/data`, run `sudo chown -R 1001:1001 data` first.

Check it's up with `curl http://localhost:3000/api/health`.

### Keeping it private

NextPay has its own password, argon2 hashing, 30-day sessions and a login rate limit, so it is built to face the internet. If you only use it from your own devices, the safest setup is to not expose it publicly at all: reach it through Tailscale (`tailscale serve --bg 3000` gives you `https://<machine>.<tailnet>.ts.net`) or a VPN to your home network. If you do give it a public domain, set `SETUP_CODE` before the first deploy and pick a long password.

HTTPS isn't optional either way. The session cookie is marked `Secure`, so browsers won't keep you signed in over plain `http://` (except on `localhost`), and phones only offer to install the app over HTTPS.

### Install it on your phone

- **iPhone (Safari):** open your HTTPS address, tap Share, then **Add to Home Screen**.
- **Android (Chrome):** open your HTTPS address, then tap **Install app** in the menu.

It opens full screen, like a native app. Your data stays on the server, so phone and computer always show the same numbers.

### Forgot your password

Open a shell in the container (Coolify: the app's **Terminal** tab; Compose: `docker compose exec nextpay sh`) and run:

```bash
node scripts/reset-password.mjs
```

It asks for a new password and signs out every device. Your money data isn't touched.

### Your data and backups

Everything lives in `/data` (`nextpay.db`, plus the `-wal` and `-shm` files SQLite uses while running). Redeploying or updating the container doesn't touch it.

To back up, use **Settings → Download a backup** to get one JSON file with everything. **Settings → Restore from a backup** replaces all current data with that file. Do this now and then, and before updates: Coolify's scheduled backups cover its database services, not an app's volume.

### Updating

Coolify redeploys on push (or press **Redeploy**). With Compose:

```bash
git pull
docker compose up -d --build
```

Database migrations run automatically when the new container starts. Download a backup first, just in case.

