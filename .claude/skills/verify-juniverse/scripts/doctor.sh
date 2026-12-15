#!/usr/bin/env bash
# Read-only check: is this instance worth driving?
# Usage: bash .claude/skills/verify-juniverse/scripts/doctor.sh
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
FRONT_PORT="${FRONT_PORT:-3100}"
PROXY_PORT="${PROXY_PORT:-3999}"
RUN_DIR="$ROOT/.tmp/verify"
fail=0

port_pid() {
  netstat -ano | awk -v p=":$1" '$1=="TCP" && $2 ~ p"$" && $4=="LISTENING" {print $5; exit}'
}

check() {
  if [ "$1" = "0" ]; then echo "  ok   $2"; else echo "  FAIL $2"; fail=1; fi
}

echo "verify-juniverse doctor"

health="$(curl -sf "http://127.0.0.1:$PROXY_PORT/__proxy/health")"
check $? "proxy answers on $PROXY_PORT"
echo "       $health"

case "$health" in
  *api.juniverse-dev.com*) check 0 "proxy upstream is the real API" ;;
  *) check 1 "proxy upstream is the real API (got: $health)" ;;
esac

code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$FRONT_PORT/posts")"
[ "$code" = "200" ]; check $? "front serves /posts (status $code)"

front_pid="$(cat "$RUN_DIR/front.pid" 2>/dev/null)"
owner="$(port_pid "$FRONT_PORT")"
[ -n "$owner" ]; check $? "port $FRONT_PORT has a listener (pid ${owner:-none}, we started ${front_pid:-none})"

# The decisive check: traffic must be flowing through the proxy. If the log has no
# recent forwarded GETs, the front is talking to production directly - stop and fix
# NEXT_API_URL before driving anything.
if [ -f "$RUN_DIR/proxy.log" ] && grep -q " GET /api/" "$RUN_DIR/proxy.log"; then
  check 0 "front API calls go through the proxy"
else
  check 1 "front API calls go through the proxy (no GET /api/ lines in $RUN_DIR/proxy.log)"
fi

blocked="$(grep -c '^.*BLOCKED' "$RUN_DIR/proxy.log" 2>/dev/null || echo 0)"
echo "  info writes blocked so far: $blocked"

exit $fail
