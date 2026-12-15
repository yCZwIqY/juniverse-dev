# Projects

A visitor sees the portfolio at `/projects`: a carousel of main projects on top, a `토이 프로젝트`
grid below, and a detail page per project at `/projects/<id>`.

## Sub-features

- `main-carousel` — non-toy projects (`isToy === false`) in a one-at-a-time carousel with
  `N번째 프로젝트 보기` dot buttons.
- `toy-grid` — toy projects (`isToy === true`) as a grid of cards, each linking to `/projects/<id>`.
- `detail` — `/projects/<id>` renders one project's page.
- `empty-toys` — the `토이 프로젝트` section is omitted entirely when no toy project exists.

## How to get to it (user POV)

- Header nav `Projects` from any page.
- Footer nav `Projects`.
- Direct URL `http://127.0.0.1:3100/projects`.
- A project card or carousel slide leads to `/projects/<id>`.

## Driving it with Playwright MCP

Preconditions: baseline from `features/README.md`.

- **Open the page** — `browser_navigate` `http://127.0.0.1:3100/projects`, then `browser_snapshot`.
  Expect page title `Juniverse Dev - Projects`, `heading "Projects"` at level 1, the eyebrow
  `Portfolio`, and `heading "토이 프로젝트"` at level 2. Proxy log gets `GET /api/projects...`.
- **Step the carousel** — `browser_click` `button "2번째 프로젝트 보기"` and expect the visible
  `article` link target to change. Capture a snapshot before and after; the dots alone prove nothing.
- **Open a project** — `browser_click` a card link (for example `link "Pomodoro Room"` →
  `/projects/5`) and expect the URL and a detail render.
- **Evidence** — screenshots of the list and the detail, both after Escape, plus the proxy log slice.

## Gotchas

- `revalidate = 3600` on this route. An hour of cache means a second run can render with **zero**
  API calls; an empty proxy log here is normal, not a failure. Restart the dev server when you need
  a guaranteed fetch.
- Main and toy projects come from the same `GET /api/projects` response and are split client-side by
  `isToy`. A project that moved between sections is a data change, not a UI bug.
- The carousel keeps off-screen slides in the accessibility tree as `aria-hidden` articles. Match on
  the visible `ref`s from a fresh snapshot, not on article count.
- Project thumbnails load from the S3 bucket directly, bypassing the proxy.
