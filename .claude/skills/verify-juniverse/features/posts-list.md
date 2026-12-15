# Posts list

A visitor browses every published post at `/posts`: ten per page with title, category, optional
subtitle and tags, a page total, pagination, a category tree sidebar, and a header search box that
filters the same list.

## Sub-features

- `list` — ten posts per page, newest first, each linking to `/posts/<id>`.
- `total` — `총 N개` above the list reflects the matching post count.
- `pagination` — numbered pages plus `이전 페이지` / `다음 페이지`; the first page disables `이전 페이지`.
- `categories` — `Categories` sidebar tree (Devops, Frontend, Backend, AI, Database, 강의, App…);
  parent rows have a `열기` toggle for children.
- `search` — header search box routes to `/posts?search=<term>&page=1`.
- `mobile-categories` — the category tree collapses into a drawer trigger below the lg breakpoint.

## How to get to it (user POV)

- Header nav `Posts` from any page.
- Footer nav `Posts`.
- `전체글 보기 →` on the home page.
- Direct URL `http://127.0.0.1:3100/posts`, with optional `?page=`, `?search=`, `?category=`.

## Driving it with Playwright MCP

Preconditions: baseline from `features/README.md`; `doctor.sh` exits 0.

- **Open the list** — `browser_navigate` `http://127.0.0.1:3100/posts`, then `browser_snapshot`.
  Expect page title `Juniverse Dev - Posts`, a `총 N개` count, and `article` entries whose links
  point at `/posts/<id>`. The proxy log gets
  `GET /api/posts?page=1&limit=10&menuId=0&q=&showAll=false` and `GET /api/menus?type=tree`.
- **Page forward** — `browser_click` on `button "다음 페이지"` inside `navigation "pagination"`.
  Expect the URL to carry `page=2` and the article titles to differ from page 1. Capture both
  snapshots; a screenshot of page 2 alone does not prove navigation.
- **Filter by category** — `browser_click` a category `button` in the sidebar, e.g. `"Frontend"`.
  Expect `총 N개` to drop and the proxy log to show a fresh `GET /api/posts?...menuId=<id>`.
- **Search** — `browser_type` a term into `textbox "포스트 검색"` and press `Enter`. Expect the URL
  `/posts?search=<term>&page=1` and a `GET /api/posts?...q=<term>` in the proxy log. An empty or
  whitespace-only term is ignored by design: the form does not navigate.
- **Evidence** — `01-posts-list.png` after Escape, the snapshot, and the proxy log slice showing the
  GETs for each step.

## Gotchas

- The list is live production content. Post IDs, counts, and category names change when the owner
  publishes; re-read the snapshot instead of hardcoding `/posts/34`.
- `revalidate = 60` on this route: a repeat load within a minute may be served from the Next cache
  and produce **no** proxy GET. An absent log line after a second load is not a failure — force the
  path with a changed query (`?page=1&search=`) when you need a fresh fetch.
- Category buttons are `button` elements, not links; matching on `link` roles will miss them.
- Below `lg` the sidebar is hidden and only the mobile drawer exists. Resize before claiming the
  category tree is missing.
- `page=1` with no `search`/`category` params is the same request as a bare `/posts`; a "filter
  cleared" claim needs the count, not just the URL.
