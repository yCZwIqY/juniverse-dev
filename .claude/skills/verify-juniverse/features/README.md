# Juniverse Dev (front) verification map

This directory is the maintained source for verifying the user-facing behavior of the Juniverse Dev
user site (`apps/front`). Read this index before driving the app, then use the matching feature file
as the recipe.

## Baseline preconditions

- Launch with `bash .claude/skills/verify-juniverse/scripts/up.sh`. It serves the site on
  `http://127.0.0.1:3100` behind the read-only API proxy on `127.0.0.1:3999`.
- Require `bash .claude/skills/verify-juniverse/scripts/doctor.sh` to exit 0, including its check
  that `.tmp/verify/proxy.log` holds `GET /api/` lines.
- Never drive an instance this run did not start, and never drive the front with `NEXT_API_URL`
  pointed at `https://api.juniverse-dev.com` directly.
- Data is live production content read through the proxy. There is no seed step and no disposable
  data directory: content changes when the owner publishes. Pin nothing to a specific post ID
  without re-reading the list first.

## Driving conventions

- Browser actions go through the Playwright MCP tools (`mcp__playwright__browser_*`).
- Take a `browser_snapshot` first and act on its `ref`s. Prefer accessible names
  (`link "Posts"`, `textbox "포스트 검색"`, `button "다음 페이지"`) over CSS or position.
- Press `Escape` before every screenshot to dismiss the Next.js dev overlay.
- Treat Korean UI strings as literal. Do not translate them when matching.
- Capture `browser_console_messages` at `level: "error"` after each route.
- Evidence goes to `.tmp/verify/runs/<date>-<slug>/`. Cleanup never removes it.
- **A card list needs a hit test, not a snapshot.** A post card and a toy-project card are an
  `article` holding a stretched `<a class="absolute inset-0">`, content wrappers set to
  `pointer-events-none`, and `pointer-events-auto relative z-10` on the few parts that stay
  clickable. Get one of the three wrong and the link still appears in the accessibility tree while
  no click reaches it. Probe the stacking with `browser_evaluate` before you report that a card
  list navigates:

  ```js
  () => [...document.querySelectorAll('article')]
    .filter((c) => c.querySelector(':scope > a.absolute[href]'))
    .map((c) => {
      c.scrollIntoView({ block: 'center' });
      const r = c.getBoundingClientRect();
      const href = c.querySelector(':scope > a.absolute[href]').getAttribute('href');
      let hit = 0, total = 0;
      for (let i = 1; i < 20; i++) for (let j = 1; j < 20; j++) {
        const el = document.elementFromPoint(r.x + (r.width * i) / 20, r.y + (r.height * j) / 20);
        total++;
        if (el?.closest('a')?.getAttribute('href') === href) hit++;
      }
      return { href, detailHitPct: Math.round((hit / total) * 100) };
    });
  ```

  `elementFromPoint` reads viewport coordinates, so the `scrollIntoView` call is required. Measured
  on 2026-12-22: a healthy card scores 85 to 100 percent. The remainder belongs to the deliberate
  exceptions, such as the category tag, the tag chips, or the demo and GitHub icons. A broken card
  scores far lower. The toy-project card scored 34 percent when its content wrappers sat above the
  stretched link. No vitest run can catch this fault, because jsdom does no layout.

  Tally the misses by href rather than trusting the total. A share that resolves to no link at all
  is a dead zone, and the total alone hides it. The usual cause is a wrapper that took
  `pointer-events-auto` when only the chips inside it should have it: the empty space beside the
  chips then swallows clicks. A post list row showed 79 percent post link and 20 percent dead that
  way, with the chips themselves accounting for only 1 percent.

## Proof and skip reporting

- Capture the user action and the resulting state, not only the final screen.
- UI proof is a screenshot plus the accessibility snapshot, with real content visible.
- Side-effect proof is `.tmp/verify/proxy.log`: it lists every API call the page made, in order.
- A `BLOCKED` line in the proxy log is a write that never happened. Report it as a blocked write,
  never as a working one.
- Report an unreachable path with the attempted route and the unmet precondition. Do not substitute
  a different entry point and call the feature verified.

## Feature entry contract

Each feature file starts with an H1 and one paragraph of user-visible behavior, then exactly four
H2 sections in this order: `Sub-features`, `How to get to it (user POV)`,
`Driving it with Playwright MCP`, `Gotchas`.

## Features

- [Posts list](./posts-list.md) — listing, pagination, category tree, header search.
- [Post detail](./post-detail.md) — article render, metadata, prev/next navigation, comments, view count.
- [Projects](./projects.md) — main and toy project sections, project detail.
- [Home and shell](./home-and-shell.md) — landing page, header/footer nav, about-me, loading states.

Not yet mapped: the admin app (`apps/admin`, OAuth-gated) and anything that requires a write.
