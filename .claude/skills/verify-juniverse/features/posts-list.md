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
- `search` — header search box routes to `/posts?search=<term>&page=1`. Keyword only. It matches the
  title and the body, never a tag, and it drops any active tag.
- `tag-filter` — a tag chip routes to `/posts?tag=<tag>`. Exact tag match only. The chips sit on
  each list row (up to three) and on the post detail page (up to five). Both are real links, so
  middle-click and open-in-new-tab work.
- `filter-line` — one line under the heading names the active filter, and `필터 해제` clears it while
  keeping the category. A tag reads `#<tag> 태그가 붙은 글`, a keyword reads `"<term>" 검색 결과`.
- `mobile-categories` — the category tree collapses into a drawer trigger below the lg breakpoint.

## How to get to it (user POV)

- Header nav `Posts` from any page.
- Footer nav `Posts`.
- `전체글 보기 →` on the home page.
- A tag chip on any post detail page.
- Direct URL `http://127.0.0.1:3100/posts`, with optional `?page=`, `?search=`, `?tag=`, `?category=`.

## Driving it with Playwright MCP

Preconditions: baseline from `features/README.md`; `doctor.sh` exits 0.

- **Open the list** — `browser_navigate` `http://127.0.0.1:3100/posts`, then `browser_snapshot`.
  Expect page title `Juniverse Dev - Posts`, a `총 N개` count, and `article` entries whose links
  point at `/posts/<id>`. The proxy log gets
  `GET /api/posts?page=1&limit=10` and `GET /api/menus?type=tree`. Empty filters are left out of the
  query string, so a bare load carries neither `q=` nor `tag=`.
- **Page forward** — `browser_click` on `button "다음 페이지"` inside `navigation "pagination"`.
  Expect the URL to carry `page=2` and the article titles to differ from page 1. Capture both
  snapshots; a screenshot of page 2 alone does not prove navigation.
- **Filter by category** — `browser_click` a category `button` in the sidebar, e.g. `"Frontend"`.
  Expect `총 N개` to drop and the proxy log to show a fresh `GET /api/posts?...menuId=<id>`.
- **Search by keyword** — `browser_type` a term into `textbox "포스트 검색"` and press `Enter`.
  Expect the URL `/posts?search=<term>&page=1`, a `GET /api/posts?...&q=<term>` with no `tag=` in
  the proxy log, and the heading line `"<term>" 검색 결과`. An empty or whitespace-only term is
  ignored by design: the form does not navigate.
- **Filter by tag** — `browser_click` an `a.chip` whose text starts with `#`, from the list row or
  from a post detail. Expect the URL `/posts?tag=<tag>`, a `GET /api/posts?...&tag=<tag>` with no
  `q=`, and the heading line `#<tag> 태그가 붙은 글`. Then `browser_click` `link "필터 해제"` and
  expect the URL to drop back to `/posts`.
- **Hit-test the row** — a list row is an `article` with a stretched `<a class="absolute inset-0">`
  over it, so a chip that sits on top needs `pointer-events-auto relative z-10` on the chip itself.
  Put that class on the wrapper instead and the empty space beside the chips swallows clicks. Probe
  it with `browser_evaluate`: walk a grid of points over the row with `document.elementFromPoint`,
  resolve each to `closest('a')`, and tally the hrefs. Measured on 2026-12-22, a healthy row is 96
  to 99 percent post link and 1 to 4 percent tag chips. Any `NO LINK` share is a dead zone.
- **Tell the two apart** — run both steps with the same word. The two heading lines must differ.
  That difference is the whole point of the split, and the URL alone does not prove it.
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
- `page=1` with no `search`/`tag`/`category` params is the same request as a bare `/posts`; a
  "filter cleared" claim needs the count, not just the URL.
- The proxy forwards to the deployed API. Until the `tag` parameter ships to production, that API
  ignores it and returns every post, so `총 N개` under a tag filter proves nothing. What the proxy
  log does prove is the query the front sent. Backend filtering is covered by
  `apps/back/src/posts/posts.service.findAll.spec.ts`.
