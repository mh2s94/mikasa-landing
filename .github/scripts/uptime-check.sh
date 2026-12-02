#!/usr/bin/env bash
# Cek ketersediaan host mikasa.me lalu kabari lewat Telegram saat tumbang/pulih.
# Dipanggil oleh .github/workflows/uptime.yml. Rancangan ada di komentar workflow.
#
# Status antar-run disimpan di "uptime-state.json" (dipulihkan/di-simpan lewat
# GitHub Actions cache oleh workflow). Pesan dikirim hanya pada transisi /
# pengingat supaya tidak spam tiap 5 menit.
set -uo pipefail

# daftar: "<host> <kode HTTP yang dianggap sehat>"
HOSTS=(
  "mikasa.me 200"
  "monitor.mikasa.me 200"
  "admin.mikasa.me 307"
  "music.mikasa.me 200"
)

STATE="uptime-state.json"
REMIND_EVERY=3600 # detik; kirim pengingat selama masih tumbang

now=$(date -u +%s)
stamp=$(date -u +"%Y-%m-%d %H:%M:%SZ")

# ---- 1. cek tiap host ----
# Coba ulang beberapa kali sebelum menyatakan tumbang, supaya gangguan jaringan
# sesaat (blip) tidak langsung memicu alarm palsu. Host yang sehat sudah selesai
# pada percobaan pertama; hanya yang gagal yang mengulang.
ATTEMPTS=3        # jumlah percobaan per host
RETRY_SLEEP=4     # jeda antar percobaan (detik)
CHECK_TIMEOUT=12  # batas waktu tiap percobaan (detik)
down=()
details=""
for entry in "${HOSTS[@]}"; do
  host=${entry% *}
  want=${entry##* }
  code=000
  for attempt in $(seq 1 "$ATTEMPTS"); do
    code=$(curl -s -o /dev/null -w '%{http_code}' --max-time "$CHECK_TIMEOUT" \
      -H 'Cache-Control: no-cache' "https://$host/" 2>/dev/null) || code=000
    [ "$code" = "$want" ] && break
    [ "$attempt" -lt "$ATTEMPTS" ] && sleep "$RETRY_SLEEP"
  done
  printf '%-22s -> %s (harus %s)\n' "$host" "$code" "$want"
  details+="- $host: $code (harus $want)"$'\n'
  if [ "$code" != "$want" ]; then down+=("$host"); fi
done

cur_down=""
if [ "${#down[@]}" -gt 0 ]; then
  cur_down=$(printf '%s\n' "${down[@]}" | sort | paste -sd, -)
fi

# ---- 2. baca status sebelumnya ----
prev_down=""
prev_last=0
if [ -f "$STATE" ]; then
  prev_down=$(jq -r '(.down // []) | join(",")' "$STATE" 2>/dev/null || echo "")
  prev_last=$(jq -r '.lastSentAt // 0' "$STATE" 2>/dev/null || echo 0)
fi
[ -n "$prev_last" ] || prev_last=0

# ---- 3. putuskan perlu kirim atau tidak ----
send=0
kind=""
if [ "${TEST:-false}" = "true" ]; then
  send=1; kind=test
elif [ -z "$cur_down" ]; then
  [ -n "$prev_down" ] && { send=1; kind=recover; }
else
  if [ -z "$prev_down" ] || [ "$cur_down" != "$prev_down" ] \
     || [ "$((now - prev_last))" -ge "$REMIND_EVERY" ]; then
    send=1; kind=down
  fi
fi

# ---- 4. kirim Telegram ----
send_telegram() {
  if [ -z "${TG_TOKEN:-}" ] || [ -z "${TG_CHAT:-}" ]; then
    echo "Telegram dilewati: secret TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID belum diisi."
    return 0
  fi
  local code
  code=$(curl -sS -o /dev/null -w '%{http_code}' -m 20 \
    "https://api.telegram.org/bot${TG_TOKEN}/sendMessage" \
    --data-urlencode "chat_id=${TG_CHAT}" \
    --data-urlencode "text=$1" \
    --data-urlencode "disable_web_page_preview=true") || code=000
  echo "Telegram HTTP $code"
}

if [ "$send" = "1" ]; then
  case "$kind" in
    down)
      if [ -n "$prev_down" ]; then
        title="UPTIME: daftar host tumbang berubah"
      else
        title="UPTIME: host TUMBANG"
      fi
      msg="[TUMBANG] ${title}"$'\n'"${details}"$'\n'"Waktu: ${stamp}"$'\n'"${RUN_URL:-}"
      ;;
    recover)
      msg="[PULIH] UPTIME: semua host normal kembali"$'\n'"${details}"$'\n'"Waktu: ${stamp}"$'\n'"${RUN_URL:-}"
      ;;
    test)
      msg="[UJI] Notifikasi uptime mikasa.me berhasil terkirim."$'\n'"Waktu: ${stamp}"$'\n'"${RUN_URL:-}"
      ;;
  esac
  send_telegram "$msg"
fi

# ---- 5. tulis status baru ----
if [ "$send" = "1" ] && [ "$kind" != "test" ]; then last=$now; else last=$prev_last; fi
jq -n --arg d "$cur_down" --argjson t "$last" \
  '{down: ($d | split(",") | map(select(. != ""))), lastSentAt: $t}' > "$STATE"
echo "status baru:"; cat "$STATE"

# ---- 6. output untuk langkah berikutnya (agar run ditandai gagal) ----
if [ -n "$cur_down" ]; then echo "down=1" >> "${GITHUB_OUTPUT:-/dev/null}"
else echo "down=0" >> "${GITHUB_OUTPUT:-/dev/null}"; fi

exit 0
