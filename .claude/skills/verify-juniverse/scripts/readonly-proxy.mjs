// Read-only guard proxy for verify-juniverse.
//
// apps/front talks to whatever NEXT_API_URL points at, and by default that is the
// PRODUCTION API. Page loads POST /api/traffic/visit and post pages POST a view
// increment, so driving the app against production writes production rows.
//
// This proxy sits in between: GET/HEAD/OPTIONS are forwarded to the real API so the
// UI renders real data, every other method is blocked, logged, and answered with a
// synthetic JSON body so the page does not crash.
//
// Run:  node .claude/skills/verify-juniverse/scripts/readonly-proxy.mjs
// Env:  PROXY_PORT (3999), PROXY_UPSTREAM (https://api.juniverse-dev.com), PROXY_LOG
// Health: GET /__proxy/health -> { ok, upstream, forwarded, blocked, failed }

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PROXY_PORT ?? 3999);
const UPSTREAM = (process.env.PROXY_UPSTREAM ?? 'https://api.juniverse-dev.com').replace(/\/+$/, '');
const LOG_PATH = process.env.PROXY_LOG ?? path.join(process.cwd(), '.tmp', 'verify', 'proxy.log');
const READ_ONLY_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const stats = { forwarded: 0, blocked: 0, failed: 0 };

fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });

const log = (line) => {
  const entry = `${new Date().toISOString()} ${line}\n`;
  fs.appendFileSync(LOG_PATH, entry);
  process.stdout.write(entry);
};

const readBody = (req) =>
  new Promise((resolve) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', () => resolve(Buffer.alloc(0)));
  });

const server = http.createServer(async (req, res) => {
  const method = (req.method ?? 'GET').toUpperCase();
  const target = req.url ?? '/';

  if (target === '/__proxy/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, upstream: UPSTREAM, port: PORT, log: LOG_PATH, ...stats }));
    return;
  }

  const body = await readBody(req);

  if (!READ_ONLY_METHODS.has(method)) {
    stats.blocked += 1;
    log(`BLOCKED ${method} ${target} (${body.length} bytes withheld)`);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        blocked: true,
        reason: 'verify-juniverse read-only proxy: write never reached the upstream API',
        method,
        path: target,
      }),
    );
    return;
  }

  try {
    const upstreamRes = await fetch(`${UPSTREAM}${target}`, {
      method,
      headers: {
        accept: req.headers.accept ?? 'application/json',
        'content-type': req.headers['content-type'] ?? 'application/json',
      },
    });
    const buffer = Buffer.from(await upstreamRes.arrayBuffer());
    stats.forwarded += 1;
    log(`${upstreamRes.status} ${method} ${target} (${buffer.length} bytes)`);
    res.writeHead(upstreamRes.status, {
      'content-type': upstreamRes.headers.get('content-type') ?? 'application/json',
    });
    res.end(method === 'HEAD' ? undefined : buffer);
  } catch (error) {
    stats.failed += 1;
    log(`ERROR ${method} ${target} ${error.message}`);
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'upstream unreachable', message: error.message }));
  }
});

server.on('error', (error) => {
  log(`FATAL ${error.message}`);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  log(`READY proxy http://127.0.0.1:${PORT} -> ${UPSTREAM} (writes blocked)`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    log(`STOP forwarded=${stats.forwarded} blocked=${stats.blocked} failed=${stats.failed}`);
    server.close(() => process.exit(0));
  });
}
