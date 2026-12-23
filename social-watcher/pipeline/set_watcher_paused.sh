#!/usr/bin/env bash
# set_watcher_paused.sh — dashboard Pause/Resume switch for the coconut pipeline watcher.
# Usage: set_watcher_paused.sh true|false
# Writes the "paused" flag into watcher_config.json (jq, atomic tmp+mv, other keys
# preserved). On an actual state change it appends ONE line to ACTIVITY_LOG.md.
# Idempotent: setting the already-current state succeeds silently (no log line).
set -euo pipefail

CFG="$HOME/workspace/social_pipeline/watcher_config.json"
ALOG="$HOME/workspace/social_pipeline/ACTIVITY_LOG.md"

case "${1:-}" in
  true|false) NEW="$1" ;;
  *) printf 'usage: %s true|false\n' "$0" >&2; exit 2 ;;
esac

[ -f "$CFG" ] || printf '{"paused": false}\n' > "$CFG"
CUR="$(jq -r '.paused // false' "$CFG" 2>/dev/null || echo false)"

if [ "$CUR" != "$NEW" ]; then
  tmp="$(mktemp "$(dirname "$CFG")/.watcher_config.XXXXXX")"
  jq --argjson p "$NEW" '.paused = $p' "$CFG" > "$tmp"
  chmod 664 "$tmp"
  mv "$tmp" "$CFG"
  TS="$(TZ=America/New_York date '+%Y-%m-%d ~%H:%M EST')"
  if [ "$NEW" = "true" ]; then
    printf '\n## %s — WATCHER PAUSED by user via dashboard\n' "$TS" >> "$ALOG"
  else
    printf '\n## %s — WATCHER RESUMED by user via dashboard\n' "$TS" >> "$ALOG"
  fi
fi

printf 'paused=%s\n' "$NEW"
exit 0
