#!/usr/bin/env bash
# record_event.sh — one-call result recorder for the woken upload worker.
#
# Usage:
#   bash ~/workspace/social_pipeline/record_event.sh <channel_id> <video_id> "<title>" ok     ["<note, e.g. TikTok URL>"]
#   bash ~/workspace/social_pipeline/record_event.sh <channel_id> <video_id> "<title>" failed ["<short reason>"]
#
# Does BOTH, in one call:
#   1. appends an agent_upload_ok / agent_upload_failed event to
#      ~/workspace/social_pipeline/events.jsonl (the per-link dashboard timeline),
#      deduped by (video_id, stage) and trimmed to the latest 500 events;
#   2. bumps ~/workspace/social_pipeline/stats.json for that channel_id
#      (total_uploaded / total_failed +1, last_activity_at = now).
# Always exits 0 — recording must never block the upload flow.
set -uo pipefail

EVENTS="$HOME/workspace/social_pipeline/events.jsonl"
STATS="$HOME/workspace/social_pipeline/stats.json"
CID="${1:-}"; VID="${2:-}"; TITLE="${3:-}"; RESULT="${4:-}"; NOTE="${5:-}"

if [ -z "$CID" ] || [ -z "$VID" ]; then
  echo "usage: record_event.sh <channel_id> <video_id> \"<title>\" ok|failed [note]" >&2
  exit 0
fi

case "$RESULT" in
  ok|success) STAGE="agent_upload_ok";     FIELD="total_uploaded" ;;
  *)          STAGE="agent_upload_failed"; FIELD="total_failed" ;;
esac

NOW="$(date -u '+%Y-%m-%dT%H:%M:%SZ')"
touch "$EVENTS"

# 1) timeline event (deduped: first occurrence of video_id+stage wins)
N="$(jq -s --arg v "$VID" --arg s "$STAGE" '[.[] | select(.video_id == $v and .stage == $s)] | length' "$EVENTS" 2>/dev/null || echo 0)"
if [ "${N:-0}" = "0" ]; then
  jq -cn --arg ts "$NOW" --arg c "$CID" --arg v "$VID" --arg t "$TITLE" --arg s "$STAGE" --arg note "$NOTE" \
    '{ts:$ts, channel_id:$c, video_id:$v, title:$t, stage:$s,
      detail:(if $note == "" then {} else {note:$note} end)}' >> "$EVENTS"
  LINES="$(wc -l < "$EVENTS")"
  if [ "$LINES" -gt 500 ]; then tail -n 500 "$EVENTS" > "$EVENTS.tmp" && mv "$EVENTS.tmp" "$EVENTS"; fi
  echo "event recorded: $STAGE $VID"
else
  echo "event already recorded: $STAGE $VID (stats not double-counted)"
  exit 0
fi

# 2) stats bump
if [ -f "$STATS" ]; then
  TMP="$(mktemp)"
  if jq --arg k "$CID" --arg now "$NOW" --arg f "$FIELD" \
      '.[$k] = ((.[$k] // {}) | .[$f] = ((.[$f] // 0) + 1) | .last_activity_at = $now)' \
      "$STATS" > "$TMP"; then
    mv "$TMP" "$STATS"
    echo "stats updated: $FIELD +1 for $CID"
  else
    rm -f "$TMP"
    echo "stats update failed (event still recorded)" >&2
  fi
fi
exit 0
