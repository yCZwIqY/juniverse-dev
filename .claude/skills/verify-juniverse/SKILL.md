---
name: verify-juniverse
description: Drive the Juniverse Dev user site (apps/front, Next.js 15) the way a visitor does and capture proof — dev server behind a read-only API proxy, Playwright MCP for the browser, screenshots and proxy logs as evidence. Use when a change to apps/front, libs/components, or libs/apis needs proof it works in the real app, not just a green build.
---

# Verify Juniverse Dev (front)

The user-facing surface is `apps/front`, a Next.js 15 App Router site (posts, projects, about-me).
`apps/admin` is the second surface and `apps/back` (NestJS) is the API. This skill drives **front**;
see "Other surfaces" for why the other two are not driven here.

## Read this before you launch anything

This repo's local env files point at **production**:

- `apps/front/.env.local` sets `NEXT_API_URL=https://api.juniverse-dev.com`. All front data fetching
  goes through `libs/apis/src/http/env.ts` (`API_BASE_URL = process.env.NEXT_API_URL`), server side.
- Every page load fires `POST /api/traffic/visit` (`apps/front/app/_components/TrafficTracker.tsx`,
  mounted in the root layout) and every post detail fires `POST /api/posts/:id/views`
  (`apps/front/app/(main)/posts/[id]/page.tsx` → `increaseView`).

So a naive `pnpm dev:front` + a few page loads writes rows into the production database.
`scripts/up.sh` exists to prevent exactly that: it starts a read-only proxy and points the dev
server at it. **Never drive the front with `NEXT_API_URL` on the real API.**

Separate hazard, not used by this skill: `apps/back/.env` points `DATABASE_HOST` at the deployed
server, not at localhost, while `apps/back/src/app.module.ts` sets `synchronize: !isProd`. So
`pnpm dev:back` without `NODE_ENV=production` aims a TypeORM schema sync at the deployed database.
Measured on 2026-12-15: that database's port is not reachable from outside the instance, so the
connection fails instead. The guard is the cloud firewall, not anything in this repo. Point the
backend at a local database before starting it rather than relying on that.

## Launch

From the repo root (Git Bash):

```bash
bash .claude/skills/verify-juniverse/scripts/up.sh
```

It starts, in order:

1. `scripts/readonly-proxy.mjs` on `127.0.0.1:3999` — forwards GET/HEAD/OPTIONS to
   `https://api.juniverse-dev.com`, blocks and logs every write, answers writes with
   `{"blocked": true, ...}` so the page does not crash.
2. `next dev --turbopack` for `apps/front` on `127.0.0.1:3100`, with
   `NEXT_API_URL`/`NEXT_PUBLIC_API_URL` overridden to the proxy. Shell env wins over `.env.local`
   in Next, so the override holds.

Ports 3100/3999 are deliberately off the defaults so the user's own `pnpm dev:front` on :3000 keeps
running. `up.sh` refuses to start if either port is already taken. Override with `FRONT_PORT=` /
`PROXY_PORT=`.

Ready means `GET /posts` returns 200 — a data-backed page rendered — not that the port answers.
`up.sh` waits for that (first Turbopack compile takes ~30-60s) and fails loudly otherwise.
PIDs land in `.tmp/verify/{front,proxy}.pid`, logs in `.tmp/verify/{front.out,proxy.out,proxy.log}`.

## Doctor

```bash
bash .claude/skills/verify-juniverse/scripts/doctor.sh
```

Exits non-zero if anything is off. It checks the proxy answers and names the real API as upstream,
that `/posts` returns 200, who owns port 3100, and — the check that matters — that
`.tmp/verify/proxy.log` contains `GET /api/` lines. **No proxy GET lines means the front is talking
to production directly. Stop and fix `NEXT_API_URL` before driving anything.**

Run it first whenever a drive behaves oddly, and after any restart.

## Drive

Use the **Playwright MCP** tools (`mcp__playwright__browser_*`) against `http://127.0.0.1:3100`.

1. `browser_navigate` to the route.
2. `browser_snapshot` — the accessibility tree is the handle source. Prefer the stable handles this
   app already exposes: nav links `Posts` / `Projects`, `navigation "주 내비게이션"`,
   `textbox "포스트 검색"`, `navigation "pagination"` with `button "다음 페이지"` /
   `button "이전 페이지"`, article links whose href is `/posts/<id>`, heading text. No coordinates,
   no tab order.
3. `browser_click` / `browser_type` with the `ref` from that snapshot.
4. **Press Escape before any screenshot.** In dev, the Next.js error overlay covers the page and
   your "proof" ends up being a picture of the overlay. If the overlay comes back after Escape, the
   page has a real error — capture it as a finding instead of fighting it.
5. `browser_console_messages` with `level: "error"` after each route.

Per-feature recipes and what counts as a pass live in `features/`.

## Evidence

Write everything for one run into `.tmp/verify/runs/<date>-<slug>/` (gitignored, survives teardown):

- numbered screenshots, one per step that changed state (`01-posts-list.png`, `02-post-detail.png`)
- `console.log` — copy from `.playwright-mcp/console-*.log`
- `proxy.log` — copy of `.tmp/verify/proxy.log`, cropped to the run

Proof standards:

- Drive the real user path. Navigating straight to `/posts/33` is fine for a render check, but if the
  claim is "clicking a post from the list opens it", the click must be in the evidence.
- Capture the action and its result, not only the end screen.
- Check side effects, not just pixels. `proxy.log` is the side-effect ledger here: it shows which
  API calls the page actually made, in order, with status and size.
- The proxy answers writes with a synthetic success. **A write journey cannot be proven through the
  proxy** — the UI will look like it worked while nothing was persisted. Any journey that needs a
  real write (post a comment, admin CRUD) must run against a local back + local database, and until
  that exists the journey reports a failure with the reason. Do not weaken the journey to make it
  pass, and never report a blocked write as a working write.

## Cleanup

```bash
bash .claude/skills/verify-juniverse/scripts/down.sh
```

Kills the recorded PIDs and then whatever owns ports 3100/3999 — `pnpm`/`next` spawn children that
outlive the wrapper PID, so the port owner is the reliable handle. It never kills by process name,
so the user's own dev server on :3000 is untouched. Evidence under `.tmp/verify/runs/` is kept;
only pid files and live processes go away. Run it after a failed attempt too, otherwise the next
`up.sh` refuses the port.

Also close the browser with `mcp__playwright__browser_close` when the run is done.

## Helpers

| Script | Invocation | Notes |
| --- | --- | --- |
| `scripts/readonly-proxy.mjs` | `node .claude/skills/verify-juniverse/scripts/readonly-proxy.mjs` | Env: `PROXY_PORT`, `PROXY_UPSTREAM`, `PROXY_LOG`. Health: `curl -s localhost:3999/__proxy/health`. Started for you by `up.sh`. |
| `scripts/up.sh` | `bash .claude/skills/verify-juniverse/scripts/up.sh` | Env: `FRONT_PORT` (3100), `PROXY_PORT` (3999). |
| `scripts/doctor.sh` | `bash .claude/skills/verify-juniverse/scripts/doctor.sh` | Exit code is the verdict. |
| `scripts/down.sh` | `bash .claude/skills/verify-juniverse/scripts/down.sh` | Keeps evidence. |

## Other surfaces

- **admin** (`apps/admin`, port 3001 in its env): every route sits under `(protected)` with NextAuth
  Google sign-in plus an `ADMIN_EMAIL` check in `middleware.ts`. Driving it means a real Google OAuth
  flow, which this harness does not automate. Admin changes need manual verification, or a session
  cookie injected by hand.
- **back** (`apps/back`): see the hazard note at the top. Verifying it properly needs a local
  Postgres + Redis (`docker-compose.yml` has both, but no Docker CLI was available on this machine).
  Until that exists, backend changes are verified indirectly, through the front against a real API.
- Two instances side by side are fine as long as ports differ (`FRONT_PORT`/`PROXY_PORT`). The data
  is read-only and shared, so there is nothing to corrupt — but do not run two drives that both
  expect a specific scroll or navigation state.

## Keeping this honest

The feature map in `features/` is the maintained source of what the site does. A proof that drives
one convenient page is incomplete when the map lists others. When the app changes, run
`/pstack:maintain-verification-skill`.
