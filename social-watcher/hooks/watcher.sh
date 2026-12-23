#!/usr/bin/env bash
set -euo pipefail
source "$HATCH_HOOK_RUNTIME"

CONFIG="$HOME/workspace/social_pipeline/channels.json"
STATE="$HOME/hooks/state/social_watcher.json"
STATS="$HOME/workspace/social_pipeline/stats.json"
EVENTS="$HOME/workspace/social_pipeline/events.jsonl"
BACKEND_CFG="$HOME/workspace/social_pipeline/backend_config.json"
WATCHER_CFG="$HOME/workspace/social_pipeline/watcher_config.json"
ALOG="$HOME/workspace/social_pipeline/ACTIVITY_LOG.md"
DL_DIR="$HOME/workspace/social_pipeline/downloads"
OUTBOX_DIR="$HOME/workspace/social_pipeline/outbox"
YTDLP="$HOME/workspace/tools/yt-dlp"
REMOTE_STORAGE="/opt/hatch/bin/remote-storage"
FB_POSTER="$HOME/workspace/custom-connectors/custom.facebook-graph-api/bin/fb_post_reel.py"
FB_PAGE_ID="YOUR_FACEBOOK_PAGE_ID"   # Facebook Page "Your Page" (fb_api_post mode target)
mkdir -p "$DL_DIR" "$OUTBOX_DIR" "$(dirname "$STATE")"

[ -f "$STATE" ] || echo '{"seen":{},"handled":{}}' > "$STATE"
[ -f "$STATS" ] || echo '{}' > "$STATS"
[ -f "$EVENTS" ] || : > "$EVENTS"

DRY="${HATCH_HOOK_DRY_RUN:-0}"
NOW_ISO="$(date -u '+%Y-%m-%dT%H:%M:%SZ')"
NOW_EST="$(TZ=America/New_York date '+%Y-%m-%d ~%H:%M EST')"

# ---------- pause switch (dashboard Pause/Resume; flag in watcher_config.json) ----------
# When paused, a live poll exits silently before any probe, download or write.
# Dry runs ignore the flag entirely and behave exactly as before. A missing or
# unreadable config fails open (watcher keeps running).
if [ "$DRY" != "1" ] && [ -f "$WATCHER_CFG" ]; then
  PAUSED="$(jq -r '.paused // false' "$WATCHER_CFG" 2>/dev/null || echo false)"
  [ "$PAUSED" = "true" ] && silent "watcher paused by user" '{}'
fi

# ---------- state helpers (no writes on dry runs) ----------
state_set() { # $1 = jq program (uses $c key, $v video id)
  [ "$DRY" = "1" ] && return 0
  local tmp; tmp="$(mktemp)"
  jq --arg c "$KEY" --arg v "$VID" "$1" "$STATE" > "$tmp" && mv "$tmp" "$STATE"
}
mark_seen_only()        { state_set '.seen[$c]=$v'; }
mark_seen_and_handled() { state_set '.seen[$c]=$v | .handled[$c] = (((.handled[$c] // []) + [$v]) | unique)'; }
mark_handled_for() { # $1 = arbitrary video id (dual-probe extras / extra baseline candidates)
  [ "$DRY" = "1" ] && return 0
  local tmp; tmp="$(mktemp)"
  jq --arg c "$KEY" --arg v "$1" '.handled[$c] = (((.handled[$c] // []) + [$v]) | unique)' "$STATE" > "$tmp" && mv "$tmp" "$STATE"
}

# ---------- stats helpers (script-maintained per-link analytics) ----------
stats_apply() { # $1 = jq program operating on .[$k]; entry object is initialised first
  [ "$DRY" = "1" ] && return 0
  local tmp; tmp="$(mktemp)"
  jq --arg k "$KEY" --arg now "$NOW_ISO" --arg nm "$CNAME" --arg pf "$PLATFORM" --arg ds "$DEST" \
    '.[$k] = (((.[$k] // {}) + {name:$nm, source_platform:$pf, destination:$ds,
        last_checked:$now, total_new_found:(.[$k].total_new_found // 0),
        total_downloaded:(.[$k].total_downloaded // 0), total_delivered:(.[$k].total_delivered // 0),
        total_uploaded:(.[$k].total_uploaded // 0), total_failed:(.[$k].total_failed // 0),
        last_activity_at:(.[$k].last_activity_at // null), last_video_title:(.[$k].last_video_title // null),
        last_counted_video_id:(.[$k].last_counted_video_id // null),
        last_detection_lag_seconds:(.[$k].last_detection_lag_seconds // null)}) | '"$1"')' \
    "$STATS" > "$tmp" && mv "$tmp" "$STATS"
}
stats_touch()    { stats_apply '.'; }
stats_found() { # own jq call: needs $v (video id) / $t (title) args that stats_apply does not pass
  [ "$DRY" = "1" ] && return 0
  local tmp; tmp="$(mktemp)"
  jq --arg k "$KEY" --arg now "$NOW_ISO" --arg v "$VID" --arg t "$TITLE" \
    '.[$k] = ((.[$k] // {}) | if .last_counted_video_id != $v then .total_new_found = ((.total_new_found // 0) + 1) | .last_counted_video_id = $v | .last_video_title = $t | .last_activity_at = $now else . end)' \
    "$STATS" > "$tmp" && mv "$tmp" "$STATS"
}
stats_downloaded() { stats_apply '.total_downloaded = ((.total_downloaded // 0) + 1) | .last_activity_at = $now'; }
stats_delivered()  { stats_apply '.total_delivered  = ((.total_delivered  // 0) + 1) | .last_activity_at = $now'; }
stats_uploaded()   { stats_apply '.total_uploaded   = ((.total_uploaded   // 0) + 1) | .last_activity_at = $now'; }
stats_failed()     { stats_apply '.total_failed     = ((.total_failed     // 0) + 1) | .last_activity_at = $now'; }
stats_lag() { # needs $LAG_SECONDS; own jq call (stats_apply does not pass it)
  [ "$DRY" = "1" ] && return 0
  [ -n "${LAG_SECONDS:-}" ] || return 0
  local tmp; tmp="$(mktemp)"
  jq --arg k "$KEY" --argjson lag "$LAG_SECONDS" \
    '.[$k] = ((.[$k] // {}) | .last_detection_lag_seconds = $lag)' \
    "$STATS" > "$tmp" && mv "$tmp" "$STATS"
}

# ---------- event timeline helpers (script-maintained; feeds the dashboard's per-link analytics card) ----------
# events.jsonl: one JSON object per line {ts, channel_id, video_id, title, stage, detail}.
# Deduped by (video_id, stage): the first occurrence wins, so re-polls and retries
# never duplicate a stage for the same video. Trimmed to the latest 500 events.
event_exists() { # $1 = video_id, $2 = stage
  [ -s "$EVENTS" ] || return 1
  local n
  n="$(jq -s --arg v "$1" --arg s "$2" '[.[] | select(.video_id == $v and .stage == $s)] | length' "$EVENTS" 2>/dev/null || echo 0)"
  [ "${n:-0}" -gt 0 ]
}
trim_events() {
  local n; n="$(wc -l < "$EVENTS")"
  if [ "$n" -gt 500 ]; then tail -n 500 "$EVENTS" > "$EVENTS.tmp" && mv "$EVENTS.tmp" "$EVENTS"; fi
}
append_event() { # $1 = channel_id, $2 = video_id, $3 = title, $4 = stage, $5 = detail (JSON object string, default {})
  [ "$DRY" = "1" ] && return 0
  local cid="$1" vid="$2" ttl="$3" stage="$4" detail="${5:-\{\}}"
  [ -n "$vid" ] || return 0
  event_exists "$vid" "$stage" && return 0
  jq -cn --arg ts "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" --arg c "$cid" --arg v "$vid" \
         --arg t "$ttl" --arg s "$stage" --argjson d "$detail" \
    '{ts:$ts, channel_id:$c, video_id:$v, title:$t, stage:$s, detail:$d}' >> "$EVENTS"
  trim_events
}

# ---------- activity log (script-written entries only for script-handled events) ----------
alog() { # $1 = heading, $2 = body
  [ "$DRY" = "1" ] && return 0
  printf '\n## %s — %s\n%s\n' "$NOW_EST" "$1" "$2" >> "$ALOG"
}

# ---------- send_worker delivery (fully mechanical, inside the script) ----------
# Uses globals: KEY CNAME PLATFORM DEST VID TITLE PUBLISHED VIDEO_PAGE_URL OUT
write_outbox() { # $1 = status, $2 = download_url, $3 = expires_at, $4 = last_error (may be "")
  local tmp; tmp="$(mktemp)"
  jq -n --arg st "$1" --arg k "$KEY" --arg vid "$VID" --arg now "$NOW_ISO" \
        --arg url "$2" --arg exp "$3" --arg err "$4" --arg f "$OUT" \
        --arg pf "$PLATFORM" --arg cn "$CNAME" --arg t "$TITLE" --arg p "$PUBLISHED" \
        --arg src "$VIDEO_PAGE_URL" --arg ds "$DEST" \
    '{status:$st, link_key:$k, video_id:$vid, created_at:$now, updated_at:$now,
      download_url:$url, expires_at:$exp,
      metadata:{source_platform:$pf, source_name:$cn, title:$t, published:$p,
                source_url:$src, destination:$ds, local_file:$f},
      last_error:(if $err == "" then null else $err end)}' > "$tmp" \
    && mv "$tmp" "$OUTBOX_DIR/$VID.json"
}

backend_ready() { # endpoint configured + enabled (the /api/upload route is NO-auth;
  # the API key is only used opportunistically for /files report polling)
  [ -f "$BACKEND_CFG" ] || return 1
  local ep en
  ep="$(jq -r '.endpoint // ""' "$BACKEND_CFG")"
  en="$(jq -r '.enabled // false' "$BACKEND_CFG")"
  [ "$en" = "true" ] && [ -n "$ep" ]
}

post_payload() { # $1 = payload JSON -> prints http code (000 on network error)
  local ep; ep="$(jq -r '.endpoint' "$BACKEND_CFG")"
  local auth=()
  [ -n "${NOVA_API_KEY:-}" ] && auth=(-H "Authorization: Bearer ${NOVA_API_KEY}")
  curl -s -o /dev/null -w '%{http_code}' --max-time 30 -X POST "$ep" \
    "${auth[@]}" \
    -H 'Content-Type: application/json' \
    --data "$1" 2>/dev/null || echo 000
}

deliver_send_worker() {
  # 1) cloud-storage upload (mechanical)
  local up_json dl_url exp
  if ! up_json="$("$REMOTE_STORAGE" upload-file --path "$OUT" --ttl-hours 48 2>/dev/null)"; then
    write_outbox "CLOUD_UPLOAD_FAILED" "" "" "remote-storage upload failed"
    append_event "$KEY" "$VID" "$TITLE" "failed" '{"step":"cloud_upload","reason":"remote-storage upload failed"}'
    append_event "$KEY" "$VID" "$TITLE" "queued_outbox" '{"status":"CLOUD_UPLOAD_FAILED"}'
    stats_failed
    alog "SEND_WORKER HOLD: \"$TITLE\" ($VID) — cloud upload failed" \
      "- Channel: $CNAME ($PLATFORM) — mode: send_worker → $DEST
- Cloud-storage upload FAILED; no download link was created. The payload is held in outbox/$VID.json with status CLOUD_UPLOAD_FAILED, and the local file is KEPT: $OUT
- Nothing was sent to the backend. Once the backend is configured, the outbox sweep will retry the cloud upload first (the local file is still KEPT), then POST the payload."
    log "send_worker cloud upload failed" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\"}"
    return 0
  fi
  dl_url="$(printf '%s' "$up_json" | jq -r '.url // ""')"
  exp="$(printf '%s' "$up_json" | jq -r '.expires_at // ""')"
  append_event "$KEY" "$VID" "$TITLE" "cloud_uploaded" "$(jq -cn --arg e "$exp" '{expires_at:$e}')"
  local payload
  local plat; plat="$(printf '%s' "$DEST" | tr 'A-Z' 'a-z' | grep -oE 'tiktok|youtube|facebook|instagram|snapchat' | head -1)"; [ -n "$plat" ] || plat="other"
  payload="$(jq -cn --arg url "$dl_url" --arg exp "$exp" --arg pf "$PLATFORM" --arg cn "$CNAME" \
      --arg t "$TITLE" --arg p "$PUBLISHED" --arg src "$VIDEO_PAGE_URL" --arg ds "$DEST" --arg vid "$VID" --arg plat "$plat" \
      '{url:$url, metadata:{title:$t, platforms:[$plat], mode:"send_worker", source_platform:$pf, source_name:$cn, video_id:$vid, published:$p, source_url:$src, destination:$ds, expires_at:$exp}}')"

  # 2) POST to the user's backend worker, or hold in the outbox
  if backend_ready; then
    local code; code="$(post_payload "$payload")"
    if [ "${code:0:1}" = "2" ]; then
      append_event "$KEY" "$VID" "$TITLE" "sent_to_worker" "$(jq -cn --arg h "$code" '{http:$h}')"
      stats_delivered
      rm -f "$OUT"
      alog "SEND_WORKER DELIVERED: \"$TITLE\" ($VID) → backend" \
        "- Channel: $CNAME ($PLATFORM) — mode: send_worker → $DEST
- File uploaded to Muse cloud storage; the link and metadata were POSTed to the backend endpoint (HTTP $code). Link expiry: $exp
- Local file deleted (delivery confirmed)."
      log "send_worker delivered" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\",\"http\":\"$code\"}"
    else
      write_outbox "SEND_FAILED" "$dl_url" "$exp" "backend POST returned HTTP $code"
      append_event "$KEY" "$VID" "$TITLE" "failed" "$(jq -cn --arg r "backend POST returned HTTP $code" '{step:"send", reason:$r}')"
      append_event "$KEY" "$VID" "$TITLE" "queued_outbox" '{"status":"SEND_FAILED"}'
      stats_failed
      alog "SEND_WORKER FAILED: \"$TITLE\" ($VID) — backend POST HTTP $code" \
        "- Channel: $CNAME ($PLATFORM) — mode: send_worker → $DEST
- A cloud link was created (expiry: $exp) but the backend POST did not succeed (HTTP $code). The full payload is held in outbox/$VID.json with status SEND_FAILED — once the backend is working again, the outbox sweep will POST it automatically. Local file KEPT: $OUT"
      log "send_worker post failed" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\",\"http\":\"$code\"}"
    fi
  else
    write_outbox "READY-TO-SEND" "$dl_url" "$exp" ""
    append_event "$KEY" "$VID" "$TITLE" "queued_outbox" '{"status":"READY-TO-SEND"}'
    alog "SEND_WORKER READY-TO-SEND: \"$TITLE\" ($VID) — backend not configured yet" \
      "- Channel: $CNAME ($PLATFORM) — mode: send_worker → $DEST
- The file has been uploaded to Muse cloud storage (link expiry: $exp) and the full payload is held in outbox/$VID.json with status READY-TO-SEND.
- The backend endpoint/key is not configured yet, so no POST was made — nothing was sent and nothing was dropped. As soon as the endpoint and key are available, the outbox sweep will send it automatically (if the link has expired, a fresh link is created first; the local file is still KEPT: $OUT)."
    log "send_worker held ready-to-send" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\"}"
  fi
}

# ---------- fb_api_post delivery (fully mechanical, inside the script) ----------
# Posts the downloaded file as a Reel to the Your Page Facebook Page via
# the user's Graph API helper (fb_post_reel.py — all credentials stay inside
# the helper's secure surrogate; nothing token-like is printed or stored
# here). Non-H.264 downloads (e.g. VP9) are transcoded to H.264+AAC first —
# Facebook rejected nothing on the proven first post (2026-12-07) once the
# file was H.264. Returns 0 only on a confirmed post; on ANY failure the
# local files are KEPT and the caller leaves the video unmarked, so the
# next poll retries it. Uses globals: KEY CNAME PLATFORM DEST VID TITLE HANDLE OUT
deliver_fb_post() {
  local post_file="$OUT" trans_file="${OUT%.mp4}_h264.mp4" codec=""
  codec="$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0 "$OUT" 2>/dev/null || echo "")"
  if [ "$codec" != "h264" ]; then
    if ! ffmpeg -y -v error -i "$OUT" -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart "$trans_file" 2>/dev/null; then
      append_event "$KEY" "$VID" "$TITLE" "failed" '{"step":"fb_transcode","reason":"ffmpeg H.264 transcode failed; will retry next poll"}'
      stats_failed
      alog "FB POST FAILED: \"$TITLE\" ($VID) — H.264 transcode failed" \
        "- Channel: $CNAME ($PLATFORM) — mode: fb_api_post → $DEST
- Facebook Reels are posted from an H.264 file; the ffmpeg transcode of the downloaded file failed. The local file is KEPT: $OUT
- The video was NOT marked handled — the next poll will retry the post."
      log "fb transcode failed, will retry next poll" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\"}"
      return 1
    fi
    post_file="$trans_file"
  fi
  local tags="$CFB_TAGS"; [ -n "$tags" ] || tags="#ASMR #Satisfying #CuttingTest #Knife #OddlySatisfying"
  local desc="$TITLE
$tags"
  local fb_out="" fb_rc=0
  fb_out="$(python3 "$FB_POSTER" --file "$post_file" --page-id "$CFB_PAGE" --description "$desc" --poll-seconds 120 2>/dev/null)" || fb_rc=$?
  local fb_vid="" permalink=""
  if [ -n "$fb_out" ]; then
    fb_vid="$(printf '%s' "$fb_out" | jq -r '.video_id // ""' 2>/dev/null || echo "")"
    permalink="$(printf '%s' "$fb_out" | jq -r '.verify.response.permalink_url // ""' 2>/dev/null || echo "")"
  fi
  if [ "$fb_rc" -eq 0 ] && { [ -n "$permalink" ] || [ -n "$fb_vid" ]; }; then
    case "$permalink" in
      http*) ;;
      "") [ -n "$fb_vid" ] && permalink="https://www.facebook.com/reel/$fb_vid/" ;;
      *) permalink="https://www.facebook.com$permalink" ;;
    esac
    append_event "$KEY" "$VID" "$TITLE" "fb_posted" "$(jq -cn --arg p "$permalink" --arg v "$fb_vid" '{permalink:$p, fb_video_id:$v}')"
    stats_uploaded
    rm -f "$OUT" "$trans_file"
    alog "FB REEL POSTED: \"$TITLE\" ($VID) → $DEST" \
      "- Channel: $CNAME ($PLATFORM) — mode: fb_api_post → $DEST
- Posted automatically via the Facebook Graph API. Reel: $permalink
- Description: the video title + 5 hashtags ($tags), no credit line. Local files deleted (post confirmed)."
    log "fb reel posted" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\",\"permalink\":\"$permalink\"}"
    return 0
  fi
  local err="fb_post_reel.py exited $fb_rc"
  if [ -n "$fb_out" ]; then
    err="$err: $(printf '%s' "$fb_out" | jq -c '{page_token_phase, start_phase, finish_phase, error} | with_entries(select(.value != null))' 2>/dev/null || printf '%s' "$fb_out" | head -c 300)"
  fi
  append_event "$KEY" "$VID" "$TITLE" "failed" "$(jq -cn --arg r "$err" '{step:"fb_post", reason:$r}')"
  stats_failed
  alog "FB POST FAILED: \"$TITLE\" ($VID) — Graph API post failed" \
    "- Channel: $CNAME ($PLATFORM) — mode: fb_api_post → $DEST
- Error: $err
- The local file is KEPT: $post_file (original download: $OUT). The video was NOT marked handled — the next poll will retry the post."
  log "fb post failed, will retry next poll" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\"}"
  return 1
}

# ---------- outbox retry sweep (mechanical; only when backend is configured) ----------
if [ "$DRY" != "1" ] && backend_ready; then
  for ob in "$OUTBOX_DIR"/*.json; do
    [ -e "$ob" ] || continue
    ST="$(jq -r '.status // ""' "$ob" 2>/dev/null)" || continue
    case "$ST" in READY-TO-SEND|SEND_FAILED|CLOUD_UPLOAD_FAILED) ;; *) continue ;; esac
    O_VID="$(jq -r '.video_id' "$ob")"; O_KEY="$(jq -r '.link_key' "$ob")"
    O_URL="$(jq -r '.download_url // ""' "$ob")"; O_EXP="$(jq -r '.expires_at // ""' "$ob")"
    O_FILE="$(jq -r '.metadata.local_file // ""' "$ob")"
    # No link yet (earlier cloud-upload failure): retry the cloud upload from the kept local file.
    if [ -z "$O_URL" ]; then
      if [ -n "$O_FILE" ] && [ -f "$O_FILE" ]; then
        if up3="$("$REMOTE_STORAGE" upload-file --path "$O_FILE" --ttl-hours 48 2>/dev/null)"; then
          O_URL="$(printf '%s' "$up3" | jq -r '.url // ""')"; O_EXP="$(printf '%s' "$up3" | jq -r '.expires_at // ""')"
        fi
      fi
      if [ -z "$O_URL" ]; then
        tmp="$(mktemp)"; jq --arg now "$NOW_ISO" --arg e "cloud upload retry failed or local file missing" '.status="CLOUD_UPLOAD_FAILED" | .updated_at=$now | .last_error=$e' "$ob" > "$tmp" && mv "$tmp" "$ob"
        log "outbox cloud upload retry failed" "{\"video_id\":\"$O_VID\"}"
        continue
      fi
    fi
    # Refresh an expired link from the kept local file before re-sending.
    if [ -n "$O_EXP" ] && [ "$(date -u +%s)" -ge "$(date -u -d "$O_EXP" +%s 2>/dev/null || echo 0)" ]; then
      if [ -n "$O_FILE" ] && [ -f "$O_FILE" ]; then
        if up2="$("$REMOTE_STORAGE" upload-file --path "$O_FILE" --ttl-hours 48 2>/dev/null)"; then
          O_URL="$(printf '%s' "$up2" | jq -r '.url // ""')"; O_EXP="$(printf '%s' "$up2" | jq -r '.expires_at // ""')"
        fi
      else
        tmp="$(mktemp)"; jq --arg now "$NOW_ISO" '.status="EXPIRED_LOST" | .updated_at=$now' "$ob" > "$tmp" && mv "$tmp" "$ob"
        append_event "$O_KEY" "$O_VID" "$(jq -r '.metadata.title // ""' "$ob")" "failed" '{"step":"outbox","reason":"cloud link expired and local file missing (EXPIRED_LOST)"}'
        alog "SEND_WORKER EXPIRED: outbox $O_VID — link expired and local file missing" \
          "- The outbox entry has been marked EXPIRED_LOST. The video is public at its source and can be downloaded again if needed."
        continue
      fi
    fi
    O_PLAT="$(jq -r '.metadata.destination // ""' "$ob" | tr 'A-Z' 'a-z' | grep -oE 'tiktok|youtube|facebook|instagram|snapchat' | head -1)"; [ -n "$O_PLAT" ] || O_PLAT="other"
    PAYLOAD2="$(jq -c --arg url "$O_URL" --arg exp "$O_EXP" --arg plat "$O_PLAT" '{url:$url, metadata:(.metadata + {platforms:[$plat], mode:"send_worker", expires_at:$exp})}' "$ob")"
    CODE2="$(post_payload "$PAYLOAD2")"
    if [ "${CODE2:0:1}" = "2" ]; then
      tmp="$(mktemp)"; jq --arg now "$NOW_ISO" '.status="SENT" | .updated_at=$now | .sent_at=$now | .last_error=null' "$ob" > "$tmp" && mv "$tmp" "$ob"
      append_event "$O_KEY" "$O_VID" "$(jq -r '.metadata.title // ""' "$ob")" "cloud_uploaded" "$(jq -cn --arg e "$O_EXP" '{expires_at:$e, via:"outbox_sweep"}')"
      append_event "$O_KEY" "$O_VID" "$(jq -r '.metadata.title // ""' "$ob")" "sent_to_worker" "$(jq -cn --arg h "$CODE2" '{http:$h, via:"outbox_sweep"}')"
      KEY="$O_KEY"; CNAME="$(jq -r '.metadata.source_name // $O_KEY' "$ob")"; PLATFORM="$(jq -r '.metadata.source_platform // ""' "$ob")"; DEST="$(jq -r '.metadata.destination // ""' "$ob")"
      stats_delivered
      [ -n "$O_FILE" ] && rm -f "$O_FILE"
      alog "SEND_WORKER DELIVERED (outbox retry): $O_VID → backend" \
        "- The previously held/failed payload has now been delivered to the backend (HTTP $CODE2). The local file (if present) has been deleted."
      log "outbox retry delivered" "{\"video_id\":\"$O_VID\",\"http\":\"$CODE2\"}"
    else
      tmp="$(mktemp)"; jq --arg now "$NOW_ISO" --arg e "backend POST returned HTTP $CODE2" '.status="SEND_FAILED" | .updated_at=$now | .last_error=$e' "$ob" > "$tmp" && mv "$tmp" "$ob"
      append_event "$O_KEY" "$O_VID" "$(jq -r '.metadata.title // ""' "$ob")" "failed" "$(jq -cn --arg r "backend POST returned HTTP $CODE2 (outbox retry)" '{step:"send", reason:$r}')"
      log "outbox retry failed" "{\"video_id\":\"$O_VID\",\"http\":\"$CODE2\"}"
    fi
  done
fi

# ---------- worker report-back (mechanical; only when backend is configured) ----------
# GET <backend origin>/files with the Bearer key; every item the backend marks
# "done" whose video we previously sent gets a "worker_reported" timeline event.
# The key is read from the environment only and is never logged.
if [ "$DRY" != "1" ] && backend_ready && [ -n "${NOVA_API_KEY:-}" ]; then
  EP_NOW="$(jq -r '.endpoint' "$BACKEND_CFG")"
  BASE_URL="$(printf '%s' "$EP_NOW" | sed -E 's#(https?://[^/]+).*#\1#')"
  FILES_JSON="$(curl -s --max-time 30 -H "X-API-Key: ${NOVA_API_KEY:-}" "$BASE_URL/files" 2>/dev/null)" || FILES_JSON=""
  if [ -n "$FILES_JSON" ]; then
    SENT_IDS="$(jq -s -r '[.[] | select(.stage == "sent_to_worker") | .video_id] | unique | .[]' "$EVENTS" 2>/dev/null || true)"
    if [ -n "$SENT_IDS" ]; then
      printf '%s' "$FILES_JSON" | jq -c '(.files // .) | if type == "array" then .[] else empty end | select((.status // "") == "done")' 2>/dev/null | while IFS= read -r item; do
        B_VID="$(printf '%s' "$item" | jq -r '.metadata.video_id // .video_id // ((.id // "") | if . == "" then "" else split("-") | last end) // ""')"
        [ -n "$B_VID" ] || continue
        printf '%s\n' "$SENT_IDS" | grep -qx "$B_VID" || continue
        B_DONE="$(printf '%s' "$item" | jq -r '.done_at // .updated_at // ""')"
        B_META="$(jq -s -r --arg v "$B_VID" '[.[] | select(.video_id == $v and .stage == "sent_to_worker")] | last | "\(.channel_id)\t\(.title)"' "$EVENTS" 2>/dev/null || true)"
        IFS=$'\t' read -r B_CID B_TITLE <<< "$B_META"
        [ -n "$B_CID" ] || continue
        append_event "$B_CID" "$B_VID" "$B_TITLE" "worker_reported" "$(jq -cn --arg d "$B_DONE" 'if $d == "" then {} else {done_at:$d} end')"
      done
    fi
  fi
fi

# ---------- main poll ----------
NEW_ITEMS="[]"

while IFS= read -r ch; do
  KEY="$(printf '%s' "$ch" | jq -r '.channel_id // .id')"
  CNAME="$(printf '%s' "$ch" | jq -r '.name')"
  PLATFORM="$(printf '%s' "$ch" | jq -r '.source_platform // "youtube"')"
  SRC_URL="$(printf '%s' "$ch" | jq -r '.source_url // .url // ""')"
  DEST="$(printf '%s' "$ch" | jq -r '.destination // ""')"
  HANDLE="$(printf '%s' "$ch" | jq -r '.handle // ""')"
  CMODE="$(printf '%s' "$ch" | jq -r '.mode // "upload_agent"')"
  [ "$CMODE" = "tiktok_upload" ] && CMODE="upload_agent"   # legacy alias
  CSTATUS="$(printf '%s' "$ch" | jq -r '.status // "active"')"
  CPAUSED="$(printf '%s' "$ch" | jq -r '.paused // false')"
  CFB_PAGE="$(printf '%s' "$ch" | jq -r '.fb_page_id // ""')"; [ -n "$CFB_PAGE" ] || CFB_PAGE="$FB_PAGE_ID"
  CFB_TAGS="$(printf '%s' "$ch" | jq -r '.fb_hashtags // ""')"
  CID="$(printf '%s' "$ch" | jq -r '.channel_id // ""')"
  FEED_FILE="$(printf '%s' "$ch" | jq -r '.feed_file // ""')"
  [ "$FEED_FILE" = "null" ] && FEED_FILE=""
  case "$FEED_FILE" in "~"/*) FEED_FILE="$HOME${FEED_FILE#\~}";; esac

  stats_touch

  VID=""; TITLE=""; PUBLISHED=""; VIDEO_PAGE_URL=""; DURATION=""
  DETECTED_VIA=""; EXTRA_IDS=""; ALL_CAND_IDS=""

  if [ -n "$FEED_FILE" ]; then
    # ---- RSS-feed source (e.g. Facebook/Instagram profile probed by
    # social_feed_probe.py — generic, one probe per source type, one feed
    # file per source: feeds/<source>.xml).
    # ONE watcher, 2-minute poll (user decision 2026-12-10): the probe refreshes
    # the feed INSIDE this loop, right here, instead of a separate cron. A failed
    # refresh never breaks the loop: the cached feed is used instead, and a
    # missing/empty feed just skips this channel until the next poll.
    DETECTED_VIA="rss_feed"
    PROBE_PY="$HOME/workspace/social_pipeline/.venv/bin/python"
    PROBE_SCRIPT="$HOME/workspace/social_pipeline/social_feed_probe.py"
    if [ -x "$PROBE_PY" ] && [ -f "$PROBE_SCRIPT" ]; then
      timeout 90 "$PROBE_PY" "$PROBE_SCRIPT" --feed "$FEED_FILE" --profile-url "$SRC_URL" \
        --platform "$PLATFORM" --source-name "$CNAME" \
        >/tmp/social_feed_probe_last.log 2>&1 || \
        log "feed refresh failed, using cached feed" "{\"channel\":\"$CNAME\",\"feed\":\"$FEED_FILE\"}"
    fi
    FEED_OUT="$(python3 "$PROBE_SCRIPT" --feed "$FEED_FILE" --platform "$PLATFORM" --read-feed 2>/dev/null)" || FEED_OUT=""
    # FAST WINDOW (optional, per-channel fixed slots)
    # separate cron): Channels may post on near-fixed slots; configure per channel.
    # From 2 min before a configured slot until 4 min after, keep probing
    # continuously until a new video appears, then fall through to the
    # normal download + wake. Configure slots per channel locally.
    if [ "$KEY" = "fb-example-channel" ] && [ "$DRY" != "1" ]; then
      while :; do
        PKT_MIN=$((10#$(TZ=Asia/Karachi date +%H) * 60 + 10#$(TZ=Asia/Karachi date +%M)))
        IN_WINDOW=0
        for SLOT in ${FAST_SLOTS:-}; do  # minutes-of-day, set locally per channel
          if [ "$PKT_MIN" -ge $((SLOT - 2)) ] && [ "$PKT_MIN" -le $((SLOT + 4)) ]; then IN_WINDOW=1; fi
        done
        [ "$IN_WINDOW" = "1" ] || break
        CUR_VID="$(printf '%s' "$FEED_OUT" | sed -n '2p' | awk '{print $1}')"
        SEEN_VID="$(jq -r --arg c "$KEY" '.seen[$c] // ""' "$STATE" 2>/dev/null || echo "")"
        if [ -n "$CUR_VID" ] && [ "$CUR_VID" != "$SEEN_VID" ]; then break; fi
        sleep 10
        timeout 60 "$PROBE_PY" "$PROBE_SCRIPT" --feed "$FEED_FILE" --profile-url "$SRC_URL" \
          --platform "$PLATFORM" --source-name "$CNAME" \
          >/tmp/social_feed_probe_last.log 2>&1 || true
        FEED_OUT="$(python3 "$PROBE_SCRIPT" --feed "$FEED_FILE" --platform "$PLATFORM" --read-feed 2>/dev/null)" || FEED_OUT=""
      done
    fi
    if [ -n "$FEED_OUT" ]; then
      LATEST_LINE="$(printf '%s' "$FEED_OUT" | sed -n '1p')"
      ALL_CAND_IDS="$(printf '%s' "$FEED_OUT" | sed -n '2p')"
      IFS="$(printf '\037')" read -r VIDEO_PAGE_URL TITLE PUBLISHED DURATION <<< "$LATEST_LINE" || true
      # Latest video ID = first ID in the feed (newest first). Platform-agnostic:
      # facebook /reel/<digits>, instagram /reel|/p/<code>, tiktok /video/<digits>.
      VID="$(printf '%s' "$ALL_CAND_IDS" | awk '{print $1}')"
      [ -z "$VID" ] && VID="$(basename "$VIDEO_PAGE_URL" | tr -dc '0-9A-Za-z_-')"
      EXTRA_IDS=""
      for x in $ALL_CAND_IDS; do [ "$x" != "$VID" ] && EXTRA_IDS="${EXTRA_IDS}${x} "; done
    else
      log "source probe failed, will retry next poll" "{\"channel\":\"$CNAME\",\"platform\":\"$PLATFORM\"}"
      continue
    fi
  elif [ "$PLATFORM" = "youtube" ] && [ -n "$CID" ]; then
    # DUAL-PROBE detection: the RSS feed AND a direct Shorts-tab probe run on
    # every poll; whichever source surfaces a new Short first triggers the flow.
    # (RSS alone lagged on 2026-12-07: "The Perfect Coconut Crunch" was
    # published 09:12 EST and only detected at 09:20 — RSS lag plus the 120s
    # poll interval. The Shorts tab is served from live channel data.)
    CAND_ID=(); CAND_TITLE=(); CAND_EPOCH=(); CAND_SRC=()
    RSS_ID=""; RSS_PUB=""; PROBE_IDS=""
    FEED="https://www.youtube.com/feeds/videos.xml?channel_id=${CID}"
    if XML="$(curl --fail --silent --max-time 15 "$FEED" 2>/dev/null)"; then
      RSS_ID="$(printf '%s' "$XML" | grep -o '<yt:videoId>[^<]*</yt:videoId>' | head -1 | sed 's/<[^>]*>//g')"
      if [ -n "$RSS_ID" ]; then
        R_TITLE="$(printf '%s' "$XML" | awk '/<entry>/{f=1} f&&/<title>/{gsub(/<[^>]*>/,""); gsub(/^ +| +$/,""); print; exit}')"
        RSS_PUB="$(printf '%s' "$XML" | grep -o '<published>[^<]*</published>' | sed -n '2p' | sed 's/<[^>]*>//g')"
        R_EPOCH="$(date -u -d "$RSS_PUB" +%s 2>/dev/null || echo 0)"
        CAND_ID+=("$RSS_ID"); CAND_TITLE+=("$R_TITLE"); CAND_EPOCH+=("${R_EPOCH:-0}"); CAND_SRC+=("rss")
      fi
    else
      log "feed fetch failed" "{\"channel\":\"$CNAME\"}"
    fi
    # Shorts-tab probe (flat playlist, latest 3, newest first). Flat mode
    # returns no publish timestamps; epochs for new probe-only candidates are
    # resolved below with a one-off fetch, only on polls where a video is new.
    # NOTE: this yt-dlp build does NOT expand \t in --print templates (it emits
    # a literal backslash-t — verified with od), so the probe uses -j + jq
    # @tsv, which produces real tab separators.
    SHORTS_URL="https://www.youtube.com/channel/${CID}/shorts"
    PROBE_JSON="$("$YTDLP" --flat-playlist --playlist-end 3 --no-warnings --socket-timeout 10 \
      -j "$SHORTS_URL" 2>/dev/null)" || PROBE_JSON=""
    PROBE_LINES=""
    if [ -n "$PROBE_JSON" ]; then
      PROBE_LINES="$(printf '%s' "$PROBE_JSON" | jq -r 'select(.id != null) | [.id, (.title // "")] | @tsv' 2>/dev/null)" || PROBE_LINES=""
    fi
    if [ -n "$PROBE_LINES" ]; then
      while IFS=$'\t' read -r P_ID P_TITLE; do
        [ -n "$P_ID" ] || continue
        PROBE_IDS="${PROBE_IDS}${P_ID}
"
        dup=0
        for e in "${CAND_ID[@]}"; do [ "$e" = "$P_ID" ] && { dup=1; break; }; done
        [ "$dup" = "1" ] && continue
        CAND_ID+=("$P_ID"); CAND_TITLE+=("$P_TITLE"); CAND_EPOCH+=("0"); CAND_SRC+=("probe")
      done <<< "$PROBE_LINES"
    else
      log "shorts probe failed" "{\"channel\":\"$CNAME\"}"
    fi
    [ "${#CAND_ID[@]}" -gt 0 ] || { log "no candidates from rss or shorts probe" "{\"channel\":\"$CNAME\"}"; continue; }
    ALL_CAND_IDS="$(printf '%s ' "${CAND_ID[@]}")"

    SEEN_SNAP="$(jq -r --arg c "$KEY" '.seen[$c] // ""' "$STATE")"
    HANDLED_JSON="$(jq -c --arg c "$KEY" '(.handled[$c] // [])' "$STATE")"
    is_new_candidate() { # $1 = video id: not last-seen and not already handled
      [ "$1" != "$SEEN_SNAP" ] || return 1
      printf '%s' "$HANDLED_JSON" | jq -e --arg v "$1" 'index($v)' >/dev/null && return 1
      return 0
    }
    # Resolve publish epochs for NEW candidates that lack one (probe items).
    NEW_IDX=()
    for i in "${!CAND_ID[@]}"; do
      is_new_candidate "${CAND_ID[$i]}" || continue
      NEW_IDX+=("$i")
      if [ "${CAND_EPOCH[$i]}" = "0" ]; then
        TS="$("$YTDLP" --no-warnings --socket-timeout 10 --print '%(timestamp)s' "https://www.youtube.com/watch?v=${CAND_ID[$i]}" 2>/dev/null | head -1)" || TS=""
        [[ "$TS" =~ ^[0-9]+$ ]] && CAND_EPOCH[$i]="$TS"
      fi
    done
    # Primary = newest new candidate (ties keep candidate order: RSS, then tab order).
    PRIMARY_IDX=-1; BEST_EPOCH=-1
    for i in "${NEW_IDX[@]}"; do
      if [ "${CAND_EPOCH[$i]}" -gt "$BEST_EPOCH" ]; then BEST_EPOCH="${CAND_EPOCH[$i]}"; PRIMARY_IDX="$i"; fi
    done
    if [ "$PRIMARY_IDX" -ge 0 ]; then
      VID="${CAND_ID[$PRIMARY_IDX]}"; TITLE="${CAND_TITLE[$PRIMARY_IDX]}"
      if [ "${CAND_SRC[$PRIMARY_IDX]}" = "rss" ]; then
        PUBLISHED="$RSS_PUB"
      elif [ "${CAND_EPOCH[$PRIMARY_IDX]}" -gt 0 ]; then
        PUBLISHED="$(date -u -d "@${CAND_EPOCH[$PRIMARY_IDX]}" '+%Y-%m-%dT%H:%M:%SZ')"
      else
        PUBLISHED=""
      fi
      # Other new candidates are older than the primary (latest-only pipeline):
      # they are marked handled at detection time so neither probe can
      # re-trigger them on a later poll.
      EXTRA_IDS=""
      for i in "${NEW_IDX[@]}"; do
        [ "$i" = "$PRIMARY_IDX" ] && continue
        EXTRA_IDS="${EXTRA_IDS}${CAND_ID[$i]} "
      done
    else
      # Nothing new: VID = the candidate matching last-seen when present (else
      # the first candidate), so the downstream seen-refresh paths keep working.
      VID="${CAND_ID[0]}"; TITLE="${CAND_TITLE[0]}"; PUBLISHED=""
      [ "${CAND_SRC[0]}" = "rss" ] && PUBLISHED="$RSS_PUB"
      for i in "${!CAND_ID[@]}"; do
        if [ "${CAND_ID[$i]}" = "$SEEN_SNAP" ]; then
          VID="${CAND_ID[$i]}"; TITLE="${CAND_TITLE[$i]}"; PUBLISHED=""
          [ "${CAND_SRC[$i]}" = "rss" ] && PUBLISHED="$RSS_PUB"
          break
        fi
      done
    fi
    if [ -n "$RSS_ID" ] && [ "$VID" = "$RSS_ID" ]; then
      if printf '%s' "$PROBE_IDS" | grep -qx "$VID"; then DETECTED_VIA="both"; else DETECTED_VIA="rss"; fi
    elif [ -n "$VID" ]; then
      DETECTED_VIA="shorts_probe"
    fi
    VIDEO_PAGE_URL="https://www.youtube.com/watch?v=$VID"
  else
    # Generic source (TikTok / Facebook / Instagram / other): latest item via yt-dlp.
    DETECTED_VIA="ytdlp_probe"
    # NOTE: same fix as the YouTube Shorts probe above — this yt-dlp build
    # does NOT expand \t in --print templates (it emits a literal
    # backslash-t), so the probe uses -j + jq @tsv, which produces real
    # tab separators.
    PROBE_JSON="$("$YTDLP" --flat-playlist --playlist-end 1 --no-warnings --socket-timeout 10 \
      -j "$SRC_URL" 2>/dev/null)" || PROBE_JSON=""
    PROBE=""
    if [ -n "$PROBE_JSON" ]; then
      PROBE="$(printf '%s' "$PROBE_JSON" | jq -r 'select(.id != null) | [.id, (.title // ""), (.webpage_url // ""), (.duration // ""), (.upload_date // "")] | @tsv' 2>/dev/null | head -1)" || PROBE=""
    fi
    if [ -z "$PROBE" ]; then
      log "source probe failed, will retry next poll" "{\"channel\":\"$CNAME\",\"platform\":\"$PLATFORM\"}"
      if [ "$DRY" != "1" ]; then
        alog "SOURCE CHECK FAILED: $CNAME ($PLATFORM)" \
          "- Source: $SRC_URL
- The latest video could not be fetched via yt-dlp (login-required, a network issue, or a platform block are possible). Nothing was marked — the video was NOT marked handled/seen and will be retried on the next poll."
      fi
      continue
    fi
    IFS=$'\t' read -r VID TITLE VIDEO_PAGE_URL DURATION UPLOAD_DATE <<< "$PROBE"
    [ -n "$VID" ] || { log "no video id parsed" "{\"channel\":\"$CNAME\",\"platform\":\"$PLATFORM\"}"; continue; }
    if [ -n "${UPLOAD_DATE:-}" ] && [ "${#UPLOAD_DATE}" = "8" ]; then
      PUBLISHED="${UPLOAD_DATE:0:4}-${UPLOAD_DATE:4:2}-${UPLOAD_DATE:6:2}"
    else
      PUBLISHED=""
    fi
  fi

  LAST_SEEN="$(jq -r --arg c "$KEY" '.seen[$c] // ""' "$STATE")"

  if [ "$DRY" = "1" ]; then
    log "dry run channel" "{\"channel\":\"$CNAME\",\"platform\":\"$PLATFORM\",\"latest_id\":\"$VID\",\"last_seen\":\"$LAST_SEEN\"}"
    continue
  fi

  # Already handled in an earlier run (feeds can flip-flop and resurface an old
  # "latest"): refresh seen silently — never process the same video twice.
  if jq -e --arg c "$KEY" --arg v "$VID" '(.handled[$c] // []) | index($v)' "$STATE" >/dev/null; then
    if [ "$VID" != "$LAST_SEEN" ]; then
      mark_seen_only
      log "already handled, seen refreshed" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\"}"
    fi
    continue
  fi

  # New channel (or first run): baseline = current latest, no backlog.
  if [ -z "$LAST_SEEN" ]; then
    mark_seen_and_handled
    for x in $ALL_CAND_IDS; do [ "$x" != "$VID" ] && mark_handled_for "$x"; done
    log "baseline set" "{\"channel\":\"$CNAME\",\"latest_id\":\"$VID\"}"
    continue
  fi

  # WAITING channels (e.g. permission not yet granted) and PAUSED links
  # (dashboard per-link pause): track silently only — the baseline advances
  # so resuming never dumps a backlog, but nothing is downloaded, counted,
  # delivered or woken.
  if [ "$CSTATUS" = "waiting_permission" ] || [ "$CPAUSED" = "true" ]; then
    if [ "$VID" != "$LAST_SEEN" ]; then
      mark_seen_only
      if [ "$CPAUSED" = "true" ]; then
        log "link paused, baseline refreshed" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\"}"
      else
        log "waiting permission, baseline refreshed" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\"}"
      fi
    fi
    continue
  fi

  if [ "$VID" = "$LAST_SEEN" ]; then
    continue
  fi

  # DETECTION ALERT (user order 2026-12-12): the moment a new video is
  # detected, flag it so the video-detect-alert hook wakes the main agent
  # IMMEDIATELY to open the browser + TikTok Studio ready, while this
  # watcher downloads in parallel. Upload happens the second download ends.
  jq -cn --arg cid "$KEY" --arg cn "$CNAME" --arg vid "$VID" --arg t "$TITLE" \
    --arg ds "$DEST" --arg ts "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" \
    '{channel_id:$cid, channel:$cn, video_id:$vid, title:$t, destination:$ds, detected_at:$ts}' \
    > "$HOME/hooks/state/video_detected.json" || true

  # A genuinely new video. Detection lag (publish -> detect) is recorded in the
  # timeline event and in the per-link stats; lags over 5 minutes are logged.
  LAG_SECONDS=""
  if [ -n "$PUBLISHED" ] && [[ "$PUBLISHED" == *T* ]]; then
    PE="$(date -u -d "$PUBLISHED" +%s 2>/dev/null || echo 0)"
    if [ "${PE:-0}" -gt 0 ]; then
      LAG_SECONDS=$(( $(date -u +%s) - PE ))
      [ "$LAG_SECONDS" -lt 0 ] && LAG_SECONDS=0
    fi
  fi
  stats_found
  [ -n "$LAG_SECONDS" ] && stats_lag
  append_event "$KEY" "$VID" "$TITLE" "detected" "$(jq -cn --arg p "$PUBLISHED" --arg s "$VIDEO_PAGE_URL" --arg via "${DETECTED_VIA:-}" --argjson lag "${LAG_SECONDS:-null}" '{published:$p, source_url:$s, lag_seconds:$lag} + (if $via == "" then {} else {detected_via:$via} end)')"
  if [ -n "$LAG_SECONDS" ] && [ "$LAG_SECONDS" -gt 300 ]; then
    alog "HIGH DETECTION LAG: \"$TITLE\" ($VID) — detected ${LAG_SECONDS}s after publish" \
      "- Channel: $CNAME ($PLATFORM) — published: $PUBLISHED — detected: $NOW_ISO — lag: ${LAG_SECONDS}s (via: ${DETECTED_VIA:-unknown})
- Detection took over 5 minutes. Both probes (RSS + Shorts tab) run every 120s; a lag this high means the source data itself was stale on this poll."
  fi
  # Older new candidates surfaced alongside the primary: never processed
  # (latest-only pipeline) — mark handled so no probe re-triggers them.
  for x in $EXTRA_IDS; do mark_handled_for "$x"; done

  # FILTER: Shorts/Reels only — long videos are skipped (marked seen, never downloaded).
  if [ "$PLATFORM" = "youtube" ]; then
    CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "https://www.youtube.com/shorts/$VID" 2>/dev/null || echo 000)"
    if [ "$CODE" != "200" ]; then
      mark_seen_and_handled
      log "skipped non-short video" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\",\"http\":\"$CODE\"}"
      continue
    fi
  else
    if [[ "${DURATION:-}" =~ ^[0-9]+(\.[0-9]+)?$ ]] && [ "${DURATION%.*}" -gt 180 ]; then
      mark_seen_and_handled
      log "skipped long video (duration filter)" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\",\"duration\":\"$DURATION\"}"
      continue
    fi
  fi

  OUT="$DL_DIR/$VID.mp4"
  if [ ! -f "$OUT" ]; then
    if ! "$YTDLP" --quiet --no-warnings -f "bv*[ext=mp4][height<=1920]+ba[ext=m4a]/b[ext=mp4][height<=1920]/b[height<=1920]" --merge-output-format mp4 -o "$OUT" "$VIDEO_PAGE_URL" 2>/dev/null; then
      # Download failed: do NOT mark seen/handled — the video stays pending and
      # the next poll retries it. Recorded honestly in the activity log.
      append_event "$KEY" "$VID" "$TITLE" "failed" '{"step":"download","reason":"yt-dlp download failed (login-required or network); will retry next poll"}'
      stats_failed
      alog "DOWNLOAD FAILED: \"$TITLE\" ($VID) — will retry on the next poll" \
        "- Channel: $CNAME ($PLATFORM) — Source: $VIDEO_PAGE_URL
- The yt-dlp download failed (login-required or a network issue are possible). The video was NOT marked seen/handled — it remains pending and will be retried on the next poll."
      log "download failed, will retry next poll" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\"}"
      continue
    fi
  fi
  # Count the download once per video (a retried fb_api_post reaches this
  # point again with the file already on disk and the event already logged).
  event_exists "$VID" "downloaded" || stats_downloaded
  append_event "$KEY" "$VID" "$TITLE" "downloaded" "$(jq -cn --arg f "$OUT" '{file:$f}')"

  if [ "$CMODE" = "fb_api_post" ]; then
    # Fully mechanical: post to Facebook in-script — never wakes an agent.
    # Mark seen/handled ONLY after a confirmed post; on failure the video
    # stays pending (file kept) and the next poll retries it.
    if deliver_fb_post; then
      mark_seen_and_handled
    fi
    continue
  fi

  mark_seen_and_handled

  if [ "$CMODE" = "send_worker" ]; then
    # Fully mechanical delivery inside the script — never wakes an agent.
    deliver_send_worker
    continue
  fi

  NEW_ITEMS="$(printf '%s' "$NEW_ITEMS" | jq --arg cid "$KEY" --arg cn "$CNAME" --arg m "$CMODE" --arg pf "$PLATFORM" --arg vid "$VID" --arg t "$TITLE" --arg p "$PUBLISHED" --arg src "$VIDEO_PAGE_URL" --arg ds "$DEST" --arg f "$OUT" '. + [{channel_id:$cid, channel:$cn, mode:$m, source_platform:$pf, video_id:$vid, title:$t, published:$p, source_url:$src, destination:$ds, file:$f}]')"
  log "new video downloaded" "{\"channel\":\"$CNAME\",\"video_id\":\"$VID\",\"mode\":\"$CMODE\"}"
done < <(jq -c '.channels[]' "$CONFIG")

if [ "$DRY" = "1" ]; then
  silent "dry run ok" '{}'
  exit 0
fi

COUNT="$(printf '%s' "$NEW_ITEMS" | jq 'length')"
if [ "$COUNT" -gt 0 ]; then
  wake "New video(s) downloaded and ready" "{\"videos\":$NEW_ITEMS}"
else
  silent "no new videos needing an agent" '{}'
fi
