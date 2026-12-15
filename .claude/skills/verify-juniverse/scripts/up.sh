#!/usr/bin/env bash
# Launch the verification stack: read-only proxy, then apps/front dev server pointed at it.
# Usage: bash .claude/skills/verify-juniverse/scripts/up.sh
# Env:   FRONT_PORT (3100), PROXY_PORT (3999)
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
FRONT_PORT="${FRONT_PORT:-3100}"
PROXY_PORT="${PROXY_PORT:-3999}"
RUN_DIR="$ROOT/.tmp/verify"

mkdir -p "$RUN_DIR"

port_pid() {
  netstat -ano | awk -v p=":$1" '$1=="TCP" && $2 ~ p"$" && $4=="LISTENING" {print $5; exit}'
}

for port in "$PROXY_PORT" "$FRONT_PORT"; do
  pid="$(port_pid "$port")"
  if [ -n "$pid" ]; then
    echo "refusing to start: port $port is already owned by pid $pid (not ours). Stop it or set a different port." >&2
    exit 1
  fi
done

PROXY_LOG="$RUN_DIR/proxy.log" node "$ROOT/.claude/skills/verify-juniverse/scripts/readonly-proxy.mjs" \
  > "$RUN_DIR/proxy.out" 2>&1 &
echo $! > "$RUN_DIR/proxy.pid"

for _ in $(seq 1 30); do
  curl -sf "http://127.0.0.1:$PROXY_PORT/__proxy/health" > /dev/null && break
  sleep 1
done
if ! curl -sf "http://127.0.0.1:$PROXY_PORT/__proxy/health" > /dev/null; then
  echo "proxy failed to come up. see $RUN_DIR/proxy.out" >&2
  exit 1
fi
echo "proxy ready on http://127.0.0.1:$PROXY_PORT (writes blocked)"

(
  cd "$ROOT" || exit 1
  NEXT_API_URL="http://127.0.0.1:$PROXY_PORT" \
  NEXT_PUBLIC_API_URL="http://127.0.0.1:$PROXY_PORT" \
    pnpm --filter front exec next dev --turbopack -p "$FRONT_PORT" > "$RUN_DIR/front.out" 2>&1 &
  echo $! > "$RUN_DIR/front.pid"
)

# Ready means a data-backed page renders, not that a process answers.
for _ in $(seq 1 90); do
  code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$FRONT_PORT/posts")"
  [ "$code" = "200" ] && break
  sleep 2
done
code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$FRONT_PORT/posts")"
if [ "$code" != "200" ]; then
  echo "front dev server never served /posts (last status $code). see $RUN_DIR/front.out" >&2
  exit 1
fi

echo "front ready on http://127.0.0.1:$FRONT_PORT"
echo "logs: $RUN_DIR/front.out, $RUN_DIR/proxy.log"
