#!/usr/bin/env bash
set -euo pipefail
source "$HATCH_HOOK_RUNTIME"
FLAG="$HOME/hooks/state/video_detected.json"
SEEN_FILE="$HOME/hooks/state/video_detected_alerted.txt"
[ -f "$FLAG" ] || silent "no detection flag" '{}'
VID="$(jq -r '.video_id // ""' "$FLAG" 2>/dev/null || echo "")"
[ -n "$VID" ] || silent "empty flag" '{}'
LAST="$(cat "$SEEN_FILE" 2>/dev/null || echo "")"
[ "$VID" = "$LAST" ] && silent "already alerted" '{}'
if [ "${HATCH_HOOK_DRY_RUN:-0}" != "1" ]; then printf '%s' "$VID" > "$SEEN_FILE"; fi
wake "Video detected - open browser now" "$(cat "$FLAG")"
