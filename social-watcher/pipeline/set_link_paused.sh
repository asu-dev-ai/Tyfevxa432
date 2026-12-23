#!/usr/bin/env bash
# set_link_paused.sh — per-link Pause/Resume for the coconut pipeline watcher
# (called by the dashboard's Links screen, one call per link card).
# Usage: set_link_paused.sh <channel_id> <true|false>
# Sets the link's "paused" field in channels.json (jq, atomic tmp+mv). A paused
# link is tracked silently by the watcher (baseline advances, latest-only) but
# is never downloaded, delivered or woken. On an actual state change it appends
# ONE line to ACTIVITY_LOG.md. Idempotent: re-setting the current state
# succeeds without writing or logging again.
#
# ACTIVATION: if the link's status is "waiting_permission" and the request is
# resume (false), the same atomic edit ALSO sets its status to "active" and
# the log line is "LINK ACTIVATED: ... — status waiting_permission → active".
# That is the dashboard Resume button on an awaiting-permission link: pressing
# it starts the link (for send_to_user links, new Shorts are then downloaded
# and the file is sent to the user in chat). Pausing never changes status:
# an active link stays "active" with paused=true.
set -euo pipefail

CFG="$HOME/workspace/social_pipeline/channels.json"
ALOG="$HOME/workspace/social_pipeline/ACTIVITY_LOG.md"

case "${2:-}" in
  true|false) NEW="$2" ;;
  *) printf 'usage: %s <channel_id> <true|false>\n' "$0" >&2; exit 2 ;;
esac
WANT="${1:-}"
[ -n "$WANT" ] || { printf 'usage: %s <channel_id> <true|false>\n' "$0" >&2; exit 2; }

# Resolve the entry by channel_id (fall back to the short id), so either
# identifier the dashboard holds works; the canonical channel_id is reported.
CID="$(jq -r --arg w "$WANT" 'first(.channels[] | select(.channel_id == $w) | .channel_id) // first(.channels[] | select(.id == $w) | .channel_id) // ""' "$CFG")"
[ -n "$CID" ] || { printf 'error: no link with channel_id "%s" in %s\n' "$WANT" "$CFG" >&2; exit 1; }
CNAME="$(jq -r --arg c "$CID" 'first(.channels[] | select(.channel_id == $c) | .name) // $c' "$CFG")"
CUR="$(jq -r --arg c "$CID" 'first(.channels[] | select(.channel_id == $c) | (.paused // false))' "$CFG")"
CSTATUS="$(jq -r --arg c "$CID" 'first(.channels[] | select(.channel_id == $c) | (.status // "active"))' "$CFG")"

# Resume on an awaiting-permission link activates it in the same edit.
ACTIVATE=false
if [ "$NEW" = "false" ] && [ "$CSTATUS" = "waiting_permission" ]; then
  ACTIVATE=true
fi
FINAL_STATUS="$CSTATUS"
[ "$ACTIVATE" = "true" ] && FINAL_STATUS="active"

if [ "$CUR" != "$NEW" ] || [ "$ACTIVATE" = "true" ]; then
  tmp="$(mktemp "$(dirname "$CFG")/.channels.XXXXXX")"
  jq --arg c "$CID" --argjson p "$NEW" --argjson act "$ACTIVATE" \
    '.channels |= map(if .channel_id == $c
       then (.paused = $p | if $act then .status = "active" else . end)
       else . end)' "$CFG" > "$tmp"
  chmod 664 "$tmp"
  mv "$tmp" "$CFG"
  TS="$(TZ=America/New_York date '+%Y-%m-%d ~%H:%M EST')"
  if [ "$ACTIVATE" = "true" ]; then
    printf '\n## %s — LINK ACTIVATED: %s (%s) — status waiting_permission → active\n' "$TS" "$CNAME" "$CID" >> "$ALOG"
  elif [ "$NEW" = "true" ]; then
    printf '\n## %s — LINK PAUSED: %s (%s)\n' "$TS" "$CNAME" "$CID" >> "$ALOG"
  else
    printf '\n## %s — LINK RESUMED: %s (%s)\n' "$TS" "$CNAME" "$CID" >> "$ALOG"
  fi
fi

printf '%s (%s) paused=%s status=%s\n' "$CNAME" "$CID" "$NEW" "$FINAL_STATUS"
exit 0
