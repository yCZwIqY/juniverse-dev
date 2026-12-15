#!/usr/bin/env bash
# Tear down what up.sh started. Kills the recorded pids and the listener on our ports
# only - never by process name, so an unrelated node/next of the user's survives.
# Evidence under .tmp/verify/runs/ is never touched.
# Usage: bash .claude/skills/verify-juniverse/scripts/down.sh
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
FRONT_PORT="${FRONT_PORT:-3100}"
PROXY_PORT="${PROXY_PORT:-3999}"
RUN_DIR="$ROOT/.tmp/verify"

kill_pid() {
  [ -z "${1:-}" ] && return 0
  taskkill //PID "$1" //T //F > /dev/null 2>&1 || kill -9 "$1" > /dev/null 2>&1
  echo "  stopped pid $1"
}

port_pid() {
  netstat -ano | awk -v p=":$1" '$1=="TCP" && $2 ~ p"$" && $4=="LISTENING" {print $5; exit}'
}

for name in front proxy; do
  pid="$(cat "$RUN_DIR/$name.pid" 2>/dev/null)"
  kill_pid "$pid"
  rm -f "$RUN_DIR/$name.pid"
done

# pnpm/next spawn children that outlive the wrapper pid; take the port owner too.
for port in "$FRONT_PORT" "$PROXY_PORT"; do
  pid="$(port_pid "$port")"
  [ -n "$pid" ] && kill_pid "$pid"
done

echo "teardown done. evidence kept in $RUN_DIR/runs/"
