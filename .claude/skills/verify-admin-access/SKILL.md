---
name: verify-admin-access
description: Formally check admin access control in apps/admin — every request path x token shape in a stated space, run against the real middleware.ts and admin-access.ts, asserting that nothing protected is ever served without the admin identity. Use before merging any change to apps/admin/middleware.ts, apps/admin/lib/admin-access.ts, the NextAuth setup, or when adding/moving a route under apps/admin/app.
---

# Admin access control, checked exhaustively

## The promise and the harm

**Promise:** a request only reaches an admin page or admin API when it carries a token whose
`email` claim is exactly the configured `ADMIN_EMAIL` (whitespace and letter case aside).

**Harm if broken:** anyone on the internet can read, edit, publish, or delete every post, project,
menu, and comment on juniverse-dev.com, and can upload files to the S3 bucket. There is no second
layer behind the middleware — `apps/back` trusts whoever the admin app lets through.

Tests reach this badly: there are no tests in `apps/admin` at all, and the dangerous cases are the
ones nobody thinks to write — a path that slips past the matcher, a prefix that looks public, an
email that merely resembles the admin's.

## What this check does

`checks/admin-access/check.mjs` imports the **real** `apps/admin/middleware.ts` and the **real**
`apps/admin/lib/admin-access.ts` and runs every combination of:

- **88 request paths** — every route discovered by walking `apps/admin/app` for `page.tsx` and
  `route.ts` (so the table tracks the app, nothing is hardcoded), each in six variants (plain,
  trailing slash, upper case, doubled separators, query string, `.json` suffix), plus a fixed list
  of adversarial paths aimed at each public-path rule in the middleware: `/api/authz/secret`,
  `/api/auth/../posts`, `/imagesx/secret`, `/images/../posts`, `/workbox-anything.js`,
  `/forbidden/../posts`, `/_next/static/../../posts`, `/%70osts`, `/posts%2f1`, and others.
- **16 token shapes** — absent, empty, `email` null/empty/blank, the admin address exactly and in
  upper case and padded, a different user, the admin address with a prefix or suffix glued on, with
  a trailing newline, with an inner space, and `email` as an array, a number, and an object.

1466 cases per run, about one second. Five properties are asserted:

| | Property | Broken means |
| --- | --- | --- |
| P1 | Nothing served from a protected route without the admin identity | Anyone can administer the blog |
| P2 | `/api/auth/*` and `/forbidden` stay reachable with no token | Nobody can ever sign in |
| P3 | The admin is never locked out of a protected route | The owner loses the admin app |
| P4 | API denials are 403 JSON; page denials redirect to `/forbidden` | `fetch()` in the admin UI gets HTML instead of an error |
| P5 | `isAllowedAdminEmail` agrees with the spec on every email shape | The comparison itself is the hole |

P1 judges with a specification written inside the checker (`specSaysAdmin`), deliberately **not**
with `isAllowedAdminEmail`. An oracle taken from the code under test breaks together with it: an
earlier version of this check asked the implementation whether the implementation was right, and
passed a scratch break that let `eviladmin@example.test` in. P5 is where the implementation is
compared against the spec instead.

## Run it

```bash
node .claude/skills/verify-admin-access/checks/admin-access/check.mjs
```

Exit 0 = every property holds over the space. Exit 1 = at least one violation, printed as
`[property] <token shape> reached protected <route>` with the request path, the normalized path, and
whether it got through by `matcher-skip` (the middleware never ran) or `middleware-next` (it ran and
allowed it). The full result, including the space it covered, lands in
`.tmp/verify/formal/admin-access.json`.

No install step: Node ≥ 22.18 strips the TypeScript types natively, and
`checks/admin-access/hooks.mjs` resolves the extensionless imports and swaps in the `getToken` stub.
Nothing else is replaced.

## Reading a failure

A violation is a **real bug** when the counterexample is a request a browser can send: a plain path,
a trailing slash, a query string, a real email shape. Fix the code, not the check.

A violation is a **modeling error** when it depends on one of the assumptions below — for example a
path that this checker maps to a route but Next would actually 404. Check it by hand against a
running admin app before touching product code. Cases that are served but match no route are counted
separately as `served-but-no-route` and are never reported as violations.

Never weaken a property or drop a token shape to get the check green.

## Assumptions and bounds

A pass covers this space and these assumptions, not the whole system.

1. **next-auth is trusted.** `getToken` is stubbed, so JWT signature verification, expiry, and
   cookie handling are assumed correct. An attacker who can forge a token with the admin's email
   defeats everything here.
2. **The matcher is read as a regex.** `config.matcher` is anchored with `^...$` and tested
   directly. Next compiles it with path-to-regexp; for the current pattern (a raw negative lookahead)
   the two agree, but a matcher rewritten in `:param` style would need this assumption rechecked.
3. **Route matching is modeled.** Segment count, case-sensitive static segments, single-segment
   dynamic `[id]`, catch-all `[...slug]`. URL normalization is *not* modeled — it comes from the
   real `NextRequest`/`URL`, which is why `/api/auth/../posts` is tested as what it really becomes.
4. **Bounded, not universal.** 88 paths and 16 token shapes, chosen to cover every branch in
   `isPublicPath` and every rule in the matcher. It is exhaustive over that space, not over all
   strings. A new public rule needs new adversarial paths.
5. **Middleware only.** Whatever a route handler does after the middleware allows it — its own auth
   checks, if any — is out of scope.
6. Not TLA+: there is no Java/TLC on this machine, and the question here is a per-request decision
   over data, not an interleaving of concurrent steps. If a future target is about ordering (the SSE
   notification flow is the obvious candidate), use TLA+ and read its results with `/pstack:statechart`.

## Findings at the sync commit

The five properties hold. Two things the check surfaced that are worth knowing:

1. **A non-string `email` claim crashes the middleware.** With `email` as an array, number, or
   object, `isAllowedAdminEmail` throws `TypeError: email?.trim is not a function` (210 of 1466
   cases). The request fails closed — a 500, not an exposure, so P1 holds — but the user sees a
   crash instead of `/forbidden`. Google always sends a string email, so this needs a malformed or
   hand-made token to reach. Low severity, trivial fix: guard the type in
   `apps/admin/lib/admin-access.ts`.
2. **`/login` is a dead public path.** `PUBLIC_PATHS` in `middleware.ts:6` exempts `/login`, but
   `apps/admin/app` has no `/login` route. The exemption does nothing today; it becomes a hole the
   day someone adds a `(protected)/login` route.

Neither was fixed — this skill reports, it does not change product code.

## Coverage record

| Covered | |
| --- | --- |
| `apps/admin/middleware.ts` | the whole decision: matcher, `isPublicPath`, token check, denial shape |
| `apps/admin/lib/admin-access.ts` | `isAllowedAdminEmail`, against the independent spec |
| `apps/admin/app/**/{page.tsx,route.ts}` | read at run time to build the route table |

**Last confirmed in sync at commit `fe3a429`** ("fix: improve post navigation and code highlighting").

If any covered file changed after that commit, this skill may no longer describe the code. Re-read
it, confirm the properties and assumptions still match, then move the commit above forward — only
after confirming, never as part of a code change.

## When a change is intended

Adding a route under `apps/admin/app` needs nothing: the route table is read from disk, and a new
protected route is covered on the next run. Changing the public-path rules, the matcher, or the
email comparison means the adversarial path list or the spec needs a matching update, in the same
PR. After a change that was not rechecked, run `/pstack:maintain-formal-verification-skill`.

## Proof that it can fail

Each of these scratch breaks was applied to the real code, caught, and reverted:

| Break | Result |
| --- | --- |
| `'/api/'` added to `PUBLIC_PREFIXES` | 150 violations, `via middleware-next` |
| `config.matcher` narrowed to exclude `api` | 150 violations, `via matcher-skip` |
| `===` loosened to `.endsWith()` in `isAllowedAdminEmail` | 46 violations, counterexample `eviladmin@example.test` |

A check nobody has seen fail proves nothing. Re-run one of these after changing the checker.
