#!/usr/bin/env bash
# Rekam klip marquee (tools/marquee/index.html) jadi animated WebP.
# Chrome headless (CDP) untuk frame deterministik, lalu encode ffmpeg.
#
# Lingkungan ini kadang restart/crash di tengah, jadi perekaman dipecah per batch:
# Chrome dimatikan & dinyalakan lagi tiap batch, dan batch yang gagal diulang.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-/root/.cache/ms-playwright/chromium-1255/chrome-linux-arm64/chrome}"
PORT_HTTP="${PORT_HTTP:-4181}"
PORT_CDP="${PORT_CDP:-9334}"
WORK="${WORK:-/data/data/com.termux/files/usr/tmp/opencode/marquee}"
FRAMES="${FRAMES:-$WORK/frames}"
OUT="$ROOT/public/media/marquee"
FPS="${FPS:-24}"
QUALITY="${QUALITY:-80}"
BATCH="${BATCH:-3}"
CLIP_TOTAL="${CLIP_TOTAL:-12}"

mkdir -p "$WORK"
rm -rf "$FRAMES"
mkdir -p "$FRAMES" "$OUT"

python3 -m http.server "$PORT_HTTP" --directory "$ROOT" >"$WORK/http.log" 2>&1 &
HTTP_PID=$!

CHROME_PID=""
cleanup() {
  [ -n "$CHROME_PID" ] && kill "$CHROME_PID" 2>/dev/null || true
  kill "$HTTP_PID" 2>/dev/null || true
}
trap cleanup EXIT

start_chrome() {
  "$CHROME" --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --no-zygote \
    --remote-debugging-port="$PORT_CDP" --remote-allow-origins='*' \
    --user-data-dir="$WORK/chrome-profile" --hide-scrollbars \
    --window-size=840,540 about:blank >"$WORK/chrome.log" 2>&1 &
  CHROME_PID=$!
  for _ in $(seq 1 40); do
    curl -sf "http://127.0.0.1:$PORT_CDP/json/version" >/dev/null 2>&1 && return 0
    sleep 0.5
  done
  return 1
}

stop_chrome() {
  if [ -n "$CHROME_PID" ]; then
    kill -9 "$CHROME_PID" 2>/dev/null || true
    CHROME_PID=""
  fi
  sleep 1
}

for ((start = 0; start < CLIP_TOTAL; start += BATCH)); do
  ok=0
  for attempt in 1 2 3; do
    echo "=== batch start=$start attempt=$attempt ==="
    if start_chrome; then
      if node "$ROOT/tools/marquee/record.cjs" "$FRAMES" \
        "http://127.0.0.1:$PORT_HTTP/tools/marquee/index.html" "$PORT_CDP" "$FPS" "$start" "$BATCH"; then
        ok=1
      fi
    fi
    stop_chrome
    [ "$ok" = 1 ] && break
    echo "!!! batch start=$start gagal, ulangi"
  done
  [ "$ok" = 1 ] || { echo "GAGAL di batch start=$start"; exit 1; }
done

# encode tiap klip -> animated webp
n=0
for d in "$FRAMES"/c*; do
  [ -d "$d" ] || continue
  n=$((n + 1))
  name=$(printf '%02d' "$n")
  ffmpeg -y -v error -framerate "$FPS" -i "$d/f%04d.png" \
    -vf "scale=420:270:flags=lanczos" \
    -c:v libwebp -lossless 0 -quality "$QUALITY" -loop 0 -an -vsync 0 \
    "$OUT/$name.webp"
done

# hapus klip lama yang tidak terpakai (mis. 13..20)
for f in "$OUT"/*.webp; do
  base=$(basename "$f" .webp)
  [ "$((10#$base))" -gt "$n" ] && rm -f "$f"
done

echo "=== hasil: $n klip ==="
ls -la "$OUT"
echo "total: $(du -sh "$OUT" | cut -f1)"
