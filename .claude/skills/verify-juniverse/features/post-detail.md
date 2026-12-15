# Post detail

A visitor opens one post at `/posts/<id>`: category chip, title, subtitle, publish date, tags,
comment and view counters, the rendered article body, prev/next post navigation, a floating table of
contents, and the comment thread.

## Sub-features

- `article` — title, subtitle, category chip, date, tags, and the TipTap/HTML body via `EditorViewer`.
- `counters` — comment count and view count next to the date.
- `buttons` — `목록 페이지로` returns to the list, `공유하기` shares the post.
- `navigator` — `PostNavigator` links to the previous and next post, when they exist.
- `toc` — `QuickMenus` builds a floating outline from the article headings.
- `comments` — `PostComments` renders the thread; posting a comment is a write (see Gotchas).
- `missing` — an unknown ID renders `존재하지 않는 포스트입니다.`
- `metadata` — document title is `Juniverse Dev - <post title>`.

## How to get to it (user POV)

- Click any post from `/posts`.
- Click a post from `최근 포스트` on the home page.
- Prev/next links from another post detail.
- Direct URL `http://127.0.0.1:3100/posts/<id>`.

## Driving it with Playwright MCP

Preconditions: baseline from `features/README.md`; an existing post ID taken from a fresh
`/posts` snapshot, not hardcoded.

- **Open from the list** — from `/posts`, `browser_click` the article link. Expect the URL
  `/posts/<id>`, the document title to end with the post title, and
  `GET /api/posts/<id>` in the proxy log. This click is what proves the list→detail path; a direct
  `browser_navigate` only proves the route renders.
- **Dismiss the overlay** — `browser_press_key` `Escape` before any screenshot.
- **Read the render** — `browser_snapshot`. Expect the heading to match the list entry, and the
  body region to hold real content (headings, code blocks, images from the S3 bucket).
- **Prev/next** — `browser_click` a `PostNavigator` link and expect a new `GET /api/posts/<other>`
  plus a changed title.
- **Unknown post** — `browser_navigate` `/posts/999999` and expect the literal text
  `존재하지 않는 포스트입니다.`
- **Evidence** — `02-post-detail.png` (clean, overlay dismissed), the snapshot, the console errors
  at `level: "error"`, and the proxy log slice.

## Gotchas

- **The view counter does not move under the proxy.** Rendering this page fires
  `POST /api/posts/<id>/views`, which the proxy blocks (`BLOCKED POST /api/posts/33/views`). The
  number on screen is the stored value from the last real visit. Never report "view count
  incremented" from a proxied run.
- **Known app bug, visible on every post detail in dev.** `increaseView`
  (`libs/apis/src/server/actions/posts.ts:10`) calls `revalidateTag` while
  `apps/front/app/(main)/posts/[id]/page.tsx:40` invokes it during render, so Next 15 throws
  `Route /posts/[id] used "revalidateTag post:33" during render which is unsupported`. It is caught
  and logged as `[apis] increaseView failed`, and the dev overlay shows it. This is pre-existing, not
  something your change caused — but it means the post cache is never revalidated after a view. Do
  not let it mask a new error: read the overlay before dismissing it.
- Posting a comment is a write. It cannot be verified through the proxy; the UI would show a
  synthetic success while nothing persisted. Report it as unverifiable until a local backend exists.
- `revalidate = 300` on this route, so a repeat load inside five minutes may skip the API entirely.
- Images come from `bucket-2w6800.s3.ap-northeast-2.amazonaws.com` directly, not through the proxy,
  so they load from the real bucket and a broken image is a real broken image.
- The page also injects a Google AdSense script. Its network noise and console warnings are
  expected; do not file them as findings.
