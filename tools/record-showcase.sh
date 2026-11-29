#!/usr/bin/env bash
# Rekam motion graphic jadi video showcase (mp4 + webm + poster webp).
# Pakai Chrome headless (CDP) untuk frame deterministik, lalu encode ffmpeg.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-/root/.cache/ms-playwright/chromium-1255/chrome-linux-arm64/chrome}"
PORT_HTTP="${PORT_HTTP:-4180}"
PORT_CDP="${PORT_CDP:-9333}"
WORK="${WORK:-/data/data/com.termux/files/usr/tmp/opencode/motion}"
FRAMES="${FRAMES:-$WORK/frames}"
OUT="$ROOT/public/media/showcase"
FPS="${FPS:-30}"
POSTER_FRAME="${POSTER_FRAME:-0090}"

mkdir -p "$WORK"
rm -rf "$FRAMES"
mkdir -p "$FRAMES" "$OUT"

python3 -m http.server "$PORT_HTTP" --directory "$ROOT" >"$WORK/http.log" 2>&1 &
HTTP_PID=$!

"$CHROME" --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --no-zygote \
  --remote-debugging-port="$PORT_CDP" --remote-allow-origins='*' \
  --user-data-dir="$WORK/chrome-profile" --hide-scrollbars \
  --window-size=1280,720 about:blank >"$WORK/chrome.log" 2>&1 &
CHROME_PID=$!

cleanup() {
  kill "$CHROME_PID" "$HTTP_PID" 2>/dev/null || true
}
trap cleanup EXIT

for _ in $(seq 1 60); do
  if curl -sf "http://127.0.0.1:$PORT_CDP/json/version" >/dev/null 2>&1; then break; fi
  sleep 0.5
done

node "$ROOT/tools/motion/record.cjs" "$FRAMES" \
  "http://127.0.0.1:$PORT_HTTP/tools/motion/index.html" "$PORT_CDP" "$FPS"

ffmpeg -y -loglevel error -framerate "$FPS" -i "$FRAMES/f%04d.png" \
  -c:v libx264 -pix_fmt yuv420p -profile:v high -crf 20 -movflags +faststart \
  -an "$OUT/showcase.mp4"

ffmpeg -y -loglevel error -framerate "$FPS" -i "$FRAMES/f%04d.png" \
  -c:v libvpx-vp9 -pix_fmt yuv420p -crf 34 -b:v 0 -an "$OUT/showcase.webm"

ffmpeg -y -loglevel error -i "$FRAMES/f$POSTER_FRAME.png" \
  -c:v libwebp -quality 85 "$OUT/showcase-poster.webp"

echo "=== hasil ==="
ls -la "$OUT"
