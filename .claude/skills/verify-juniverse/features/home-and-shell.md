# Home and shell

The landing page at `/` introduces the owner (hero, tech stack, recent posts, contact), and the
shell around every page — sticky header with nav and search, footer nav, navigation loading bar,
skip link — is what a visitor uses to move between sections.

## Sub-features

- `hero` — `heading "웹을 만드는 개발자 이지윤의 기술 블로그"` with role eyebrow and tag chips.
- `tech-stack` — `Tech Stack` section.
- `recent-posts` — `최근 포스트` with `전체글 보기 →` to `/posts`, plus a recent-tags panel.
- `contact` — `같이 이야기해요` with a `mailto:` link and a GitHub link.
- `header` — sticky header, `navigation "주 내비게이션"` (`Posts`, `Projects`), logo to `/`,
  `textbox "포스트 검색"` with a ⌘K / Ctrl+K shortcut, auto-hide on scroll down.
- `footer` — `navigation "하단 내비게이션"` with the same two links and `© 2026 Juniverse Dev`.
- `a11y` — `link "본문으로 바로가기"` skip link, visible only on focus.
- `loading` — `NavigationLoadingProvider` shows a progress indicator during route changes.
- `about-me` — `/about-me` renders info, career, experience, skills, education, and GitHub sections.

## How to get to it (user POV)

- Direct URL `http://127.0.0.1:3100/`, or the header logo from any page.
- `/about-me` by direct URL only — see Gotchas.

## Driving it with Playwright MCP

Preconditions: baseline from `features/README.md`.

- **Open home** — `browser_navigate` `http://127.0.0.1:3100/`, then `browser_snapshot`. Expect title
  `Juniverse Dev`, the hero heading, `Tech Stack`, and the contact links
  (`mailto:ljy10499@gmail.com`, `https://github.com/yCZwIqY`). Proxy log gets the recent-posts GET.
- **Nav round trip** — `browser_click` `link "Posts"`, confirm `/posts`, then `browser_click` the
  header logo and confirm `/`. Snapshot each step; this is the shell's actual job.
- **Search shortcut** — `browser_press_key` `Control+k` and confirm `textbox "포스트 검색"` is
  focused in the next snapshot.
- **Skip link** — `browser_press_key` `Tab` from a fresh load and expect
  `link "본문으로 바로가기"` to become visible.
- **About me** — `browser_navigate` `/about-me`, expect title `Juniverse Dev - About Me` and all six
  sections present.
- **Evidence** — a screenshot per route after Escape, plus the snapshots that show the nav state.

## Gotchas

- **`/about-me` has no link anywhere in the app.** Header and footer only list `Posts` and
  `Projects`; nothing in the tree points at `/about-me`, so it is reachable by direct URL (and the
  sitemap) alone. Report that as the finding it is rather than hunting for a nav entry.
- `TrafficTracker` sits in the root layout, so **every** route fires `POST /api/traffic/visit`.
  Under the proxy it shows as `BLOCKED` — expected, and the best single proof the guard is working.
- The header hides itself on scroll down and returns on scroll up. A screenshot taken mid-scroll can
  legitimately lack the header; scroll to top before capturing.
- On the home route the nav hrefs are relative (`posts`, `projects`) rather than absolute. Match on
  the accessible name, not the href string.
- `revalidate = 300` on home, `3600` on `/about-me`; cached renders make no API call.
- The hero heading's accessible name collapses a line break
  (`웹을 만드는 개발자이지윤의 기술 블로그`). Match on a substring.
