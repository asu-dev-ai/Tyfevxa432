#!/usr/bin/env bash
set -euo pipefail
source "$HATCH_HOOK_RUNTIME"
# Public stats only: runs the local script, always silent (no agent wake, no tokens).
# Results: ~/workspace/public_stats_watcher/latest.json / latest.md / history.jsonl
if [ "${HATCH_HOOK_DRY_RUN:-0}" = "1" ]; then
  python3 "$HOME/workspace/public_stats_watcher/public_stats.py" --output-dir /tmp/public_stats_dryrun >/tmp/public_stats_dryrun.log 2>&1 || true
  silent "public stats dry run" '{}'
else
  python3 "$HOME/workspace/public_stats_watcher/public_stats.py" >>"$HOME/workspace/public_stats_watcher/run.log" 2>&1 || true
  # Keep run.log small.
  tail -n 200 "$HOME/workspace/public_stats_watcher/run.log" > "$HOME/workspace/public_stats_watcher/run.log.tmp" 2>/dev/null && mv "$HOME/workspace/public_stats_watcher/run.log.tmp" "$HOME/workspace/public_stats_watcher/run.log" || true
  silent "public stats updated" '{}'
fi
