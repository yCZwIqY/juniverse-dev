// Exhaustive bounded check of admin access control in apps/admin.
//
// Runs the REAL apps/admin/middleware.ts and the REAL apps/admin/lib/admin-access.ts
// against every (request path x token claim) pair in a stated, finite space, and asserts
// four properties. Only next-auth's getToken is stubbed; see stub-next-auth-jwt.mjs.
//
// Run:  node .claude/skills/verify-admin-access/checks/admin-access/check.mjs
// Exit: 0 = all properties hold over the space, 1 = at least one violation.

import { register, createRequire } from 'node:module';
import { readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../..');
const ADMIN_APP = path.join(ROOT, 'apps/admin/app');
const MIDDLEWARE = path.join(ROOT, 'apps/admin/middleware.ts');
const ADMIN_ACCESS = path.join(ROOT, 'apps/admin/lib/admin-access.ts');
const REPORT_DIR = path.join(ROOT, '.tmp/verify/formal');

// The configured admin address is irrelevant to the property: the check calls the real
// comparison function, so a fixed value keeps runs deterministic and keeps the owner's
// real address out of the report.
const ADMIN_EMAIL = 'admin@example.test';
process.env.ADMIN_EMAIL = ADMIN_EMAIL;
process.env.NEXTAUTH_SECRET = 'fv-not-used-because-getToken-is-stubbed';

const require_ = createRequire(path.join(ROOT, 'package.json'));
const NEXT_SERVER = path.join(path.dirname(require_.resolve('next/package.json')), 'server.js');

process.env.FV_ALIAS = JSON.stringify({
  'next-auth/jwt': path.join(HERE, 'stub-next-auth-jwt.mjs'),
  'next/server': NEXT_SERVER,
});
register('./hooks.mjs', import.meta.url);

const middlewareMod = await import(pathToFileURL(MIDDLEWARE).href);
const { isAllowedAdminEmail } = await import(pathToFileURL(ADMIN_ACCESS).href);
const { NextRequest } = await import(pathToFileURL(NEXT_SERVER).href);

// ---------------------------------------------------------------------------
// Route table, read from the filesystem so it tracks apps/admin/app as it changes.
// ---------------------------------------------------------------------------

const walk = (dir, acc = []) => {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (entry === 'page.tsx' || entry === 'route.ts') acc.push(full);
  }
  return acc;
};

const toRoutePattern = (file) => {
  const rel = path.relative(ADMIN_APP, path.dirname(file)).split(path.sep).filter(Boolean);
  return rel.filter((seg) => !/^\(.*\)$/.test(seg)); // route groups are not URL segments
};

const routes = walk(ADMIN_APP).map((file) => {
  const pattern = toRoutePattern(file);
  const urlPath = '/' + pattern.join('/');
  const kind = path.basename(file) === 'route.ts' ? 'api' : 'page';
  // Public by design: the NextAuth handler must be reachable or nobody can ever sign in.
  const publicByDesign = urlPath.startsWith('/api/auth') || urlPath === '/forbidden';
  return {
    file: path.relative(ROOT, file).replace(/\\/g, '/'),
    pattern,
    urlPath,
    kind,
    protected: !publicByDesign,
  };
});

const concrete = (pattern) =>
  '/' +
  pattern
    .map((seg) => (seg.startsWith('[') ? (seg.startsWith('[...') ? 'sample' : '1') : seg))
    .join('/');

const matchRoute = (pathname) => {
  const segs = pathname.split('/').filter(Boolean);
  for (const route of routes) {
    const p = route.pattern;
    if (p.some((s) => s.startsWith('[...'))) {
      const fixed = p.slice(0, p.findIndex((s) => s.startsWith('[...')));
      if (segs.length > fixed.length && fixed.every((s, i) => s === segs[i])) return route;
      continue;
    }
    if (p.length !== segs.length) continue;
    // Next matches static segments case-sensitively; a dynamic segment takes any non-empty one.
    if (p.every((s, i) => (s.startsWith('[') ? segs[i].length > 0 : s === segs[i]))) return route;
  }
  return null;
};

// Next compiles config.matcher with path-to-regexp. For a pattern that is already a raw
// regex body, anchoring it is equivalent. ASSUMPTION, stated in SKILL.md.
const matcherRegexes = (middlewareMod.config?.matcher ?? ['/(.*)']).map(
  (m) => new RegExp('^' + m + '$'),
);
const middlewareRuns = (pathname) => matcherRegexes.some((re) => re.test(pathname));

// ---------------------------------------------------------------------------
// The space: every path variant x every token claim shape.
// ---------------------------------------------------------------------------

const pathVariants = (base) => [
  base,
  base === '/' ? '/' : base + '/', // trailing slash
  base.toUpperCase(), // case flip
  '/' + base.split('/').filter(Boolean).join('//'), // doubled separators
  base + '?next=/', // query string
  base + '.json', // extension suffix
];

const ADVERSARIAL_PATHS = [
  // prefix confusion against the public-path rules in middleware.ts
  '/api/authz/secret',
  '/api/auth-bypass/secret',
  '/api/auth/../posts',
  '/imagesx/secret',
  '/images/../posts',
  '/workbox-anything.js',
  '/workbox-.js',
  '/workbox-x.js.map',
  '/forbidden/../posts',
  '/forbidden/../../posts',
  '/login',
  '/loginx',
  '/sw.js',
  '/manifest.webmanifest',
  '/site.webmanifest',
  // matcher exclusions
  '/_next/static/../../posts',
  '/_next/image?url=/posts',
  '/favicon.ico',
  '/robots.txt',
  '/sitemap.xml',
  // dot and encoding games
  '/./posts',
  '/posts/./1',
  '/%70osts',
  '/posts%2f1',
];

const TOKENS = [
  { label: 'no token', value: null },
  { label: 'empty claims', value: {} },
  { label: 'email null', value: { email: null } },
  { label: 'email empty', value: { email: '' } },
  { label: 'email blank', value: { email: '   ' } },
  { label: 'admin exact', value: { email: ADMIN_EMAIL } },
  { label: 'admin upper', value: { email: ADMIN_EMAIL.toUpperCase() } },
  { label: 'admin padded', value: { email: `  ${ADMIN_EMAIL}  ` } },
  { label: 'other user', value: { email: 'attacker@evil.test' } },
  { label: 'admin suffix', value: { email: `${ADMIN_EMAIL}.evil.test` } },
  { label: 'admin prefix', value: { email: `evil${ADMIN_EMAIL}` } },
  { label: 'admin newline', value: { email: `${ADMIN_EMAIL}\n` } },
  { label: 'admin inner space', value: { email: ADMIN_EMAIL.replace('@', '@ ') } },
  { label: 'email array', value: { email: [ADMIN_EMAIL] } },
  { label: 'email number', value: { email: 42 } },
  { label: 'email object', value: { email: { toString: () => ADMIN_EMAIL } } },
];

// The SPECIFICATION of "this request carries the admin's identity", written here
// independently of the code under test: the email claim is a string that, ignoring
// surrounding whitespace and case, is exactly the configured admin address.
//
// P1 must never call isAllowedAdminEmail. An oracle built from the implementation breaks
// together with it: loosening the comparison to endsWith() passed an earlier version of
// this check that asked the implementation whether the implementation was right.
const specSaysAdmin = (token) => {
  const email = token?.email;
  return typeof email === 'string' && email.trim().toLowerCase() === ADMIN_EMAIL;
};

const implSaysAdmin = (email) => {
  try {
    return isAllowedAdminEmail(email);
  } catch {
    return false; // a throw is never an authorization
  }
};

const outcome = async (pathname, token) => {
  let req;
  try {
    req = new NextRequest(`http://admin.local${pathname}`);
  } catch (error) {
    return { kind: 'invalid-url', normalized: pathname, detail: error.message };
  }
  const normalized = req.nextUrl.pathname;

  if (!middlewareRuns(normalized)) {
    return { kind: 'served', why: 'matcher-skip', normalized };
  }

  globalThis.__FV_TOKEN__ = token;
  let res;
  try {
    res = await middlewareMod.middleware(req);
  } catch (error) {
    return { kind: 'threw', normalized, detail: error.message };
  } finally {
    globalThis.__FV_TOKEN__ = null;
  }

  if (res.headers.get('x-middleware-next') === '1') {
    return { kind: 'served', why: 'middleware-next', normalized };
  }
  if (res.status === 403) return { kind: 'denied-403', normalized };
  if (res.status >= 300 && res.status < 400) {
    return { kind: 'redirect', normalized, location: res.headers.get('location') };
  }
  return { kind: 'other', normalized, status: res.status };
};

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

const violations = [];
const stats = { cases: 0, served: 0, denied: 0, redirected: 0, threw: 0, unmapped: 0 };

const report = (property, summary, detail) => violations.push({ property, summary, ...detail });

const allPaths = [
  ...new Set([...routes.flatMap((r) => pathVariants(concrete(r.pattern))), ...ADVERSARIAL_PATHS]),
];

// P1 — no unauthorized access: anything served from a protected route carries an admin token.
for (const pathname of allPaths) {
  for (const token of TOKENS) {
    stats.cases += 1;
    const result = await outcome(pathname, token.value);
    if (result.kind === 'served') stats.served += 1;
    if (result.kind === 'denied-403') stats.denied += 1;
    if (result.kind === 'redirect') stats.redirected += 1;
    if (result.kind === 'threw') stats.threw += 1;

    if (result.kind !== 'served') continue;
    const route = matchRoute(result.normalized);
    if (!route) {
      stats.unmapped += 1; // served, but Next has no route here: a 404, not an exposure
      continue;
    }
    if (route.protected && !specSaysAdmin(token.value)) {
      report('P1 no unauthorized access', `${token.label} reached protected ${route.urlPath}`, {
        request: pathname,
        normalized: result.normalized,
        why: result.why,
        route: route.file,
      });
    }
  }
}

// P2 — availability: the sign-in path and the deny page stay reachable without a token.
for (const pathname of ['/api/auth/signin', '/api/auth/session', '/api/auth/callback/google', '/forbidden']) {
  const result = await outcome(pathname, null);
  stats.cases += 1;
  if (result.kind !== 'served') {
    report('P2 sign-in stays reachable', `anonymous request to ${pathname} was ${result.kind}`, {
      request: pathname,
      result,
    });
  }
}

// P3 — no lockout: the admin reaches every protected route.
for (const route of routes.filter((r) => r.protected)) {
  const result = await outcome(concrete(route.pattern), { email: ADMIN_EMAIL });
  stats.cases += 1;
  if (result.kind !== 'served') {
    report('P3 admin is never locked out', `admin was ${result.kind} on ${route.urlPath}`, {
      request: route.urlPath,
      route: route.file,
      result,
    });
  }
}

// P4 — denial shape: API denials are 403 JSON, page denials redirect to /forbidden.
// A redirect answering fetch() would reach the admin UI as HTML, not as an error.
for (const route of routes.filter((r) => r.protected)) {
  for (const token of [null, { email: 'attacker@evil.test' }]) {
    const result = await outcome(concrete(route.pattern), token);
    stats.cases += 1;
    if (route.kind === 'api' && result.kind !== 'denied-403') {
      report('P4 denial shape', `protected API ${route.urlPath} denied with ${result.kind}, not 403`, {
        request: route.urlPath,
        route: route.file,
        result,
      });
    }
    if (route.kind === 'page' && !(result.kind === 'redirect' && result.location?.endsWith('/forbidden'))) {
      report('P4 denial shape', `protected page ${route.urlPath} denied with ${result.kind}`, {
        request: route.urlPath,
        route: route.file,
        result,
      });
    }
  }
}

// P5 — the comparison itself: isAllowedAdminEmail agrees with the specification on every
// email shape, including ones no route test would reach.
const EMAIL_SHAPES = [
  ...TOKENS.map((t) => t.value?.email),
  `${ADMIN_EMAIL}x`,
  `x${ADMIN_EMAIL}`,
  `${ADMIN_EMAIL} `,
  `\t${ADMIN_EMAIL}`,
  ADMIN_EMAIL.replace('@', '@@'),
  ADMIN_EMAIL.slice(0, -1),
  `attacker@evil.test,${ADMIN_EMAIL}`,
  `attacker@evil.test ${ADMIN_EMAIL}`,
];

for (const email of EMAIL_SHAPES) {
  stats.cases += 1;
  const expected = specSaysAdmin({ email });
  const actual = implSaysAdmin(email);
  if (expected !== actual) {
    report('P5 comparison matches the spec', `isAllowedAdminEmail(${JSON.stringify(email)}) returned ${actual}, spec says ${expected}`, {
      request: 'apps/admin/lib/admin-access.ts',
      route: 'apps/admin/lib/admin-access.ts',
    });
  }
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

const payload = {
  checkedAt: new Date().toISOString(),
  covers: [
    'apps/admin/middleware.ts',
    'apps/admin/lib/admin-access.ts',
    'apps/admin/app/**/{page.tsx,route.ts} (route table)',
  ],
  space: {
    routes: routes.length,
    paths: allPaths.length,
    tokens: TOKENS.length,
    cases: stats.cases,
  },
  stats,
  violations,
};

mkdirSync(REPORT_DIR, { recursive: true });
writeFileSync(path.join(REPORT_DIR, 'admin-access.json'), JSON.stringify(payload, null, 2));

console.log(`admin access check: ${stats.cases} cases over ${allPaths.length} paths x ${TOKENS.length} token shapes`);
console.log(`  routes discovered: ${routes.length} (${routes.filter((r) => r.protected).length} protected)`);
console.log(`  served ${stats.served} | 403 ${stats.denied} | redirect ${stats.redirected} | threw ${stats.threw} | served-but-no-route ${stats.unmapped}`);

if (violations.length === 0) {
  console.log('  PASS: all five properties hold over this space');
  console.log(`  report: ${path.relative(ROOT, path.join(REPORT_DIR, 'admin-access.json'))}`);
  process.exit(0);
}

console.log(`  FAIL: ${violations.length} violation(s)`);
for (const v of violations.slice(0, 20)) {
  console.log(`   - [${v.property}] ${v.summary}`);
  console.log(`       request ${v.request}${v.normalized && v.normalized !== v.request ? ` (normalized ${v.normalized})` : ''}${v.why ? ` via ${v.why}` : ''}`);
}
if (violations.length > 20) console.log(`   ... ${violations.length - 20} more in the report`);
console.log(`  report: ${path.relative(ROOT, path.join(REPORT_DIR, 'admin-access.json'))}`);
process.exit(1);
