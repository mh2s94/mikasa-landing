<?php
/**
 * showcase.php — jembatan data live untuk mikasa.me
 *
 * Tugas: ambil data agregat dari monitor.mikasa.me (aplikasi Next.js "mikasa-web"),
 * sensor ulang di sisi ini, lalu sajikan sebagai SATU berkas JSON same-origin.
 *
 * Kenapa lewat sini: endpoint monitor.mikasa.me tidak mengizinkan CORS dan CSP
 * landing hanya mengizinkan connect-src 'self'. Dengan berkas ini, browser
 * memanggil /api/showcase.php (same-origin) — tidak perlu mengubah aplikasi monitor.
 *
 * Aturan keras: yang keluar HANYA angka agregat. Tidak ada nama perangkat,
 * nomor seri, MAC, IP, SSID, atau daftar klien — sekalipun sumbernya mengirim.
 */

declare(strict_types=1);

const SOURCE_BASE = 'https://monitor.mikasa.me/api/public/';
const CACHE_TTL   = 30; // detik
const FETCH_TIMEOUT = 8; // detik per endpoint

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=30');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
// Same-origin, jadi CORS sebenarnya tak diperlukan; ini hanya jaring pengaman.
header('Access-Control-Allow-Origin: https://mikasa.me');

/** Ambil satu endpoint monitor lalu kembalikan array (atau null bila gagal). */
function fetch_json(string $path): ?array
{
    $url = SOURCE_BASE . $path;
    $body = false;

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS      => 3,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT        => FETCH_TIMEOUT,
            CURLOPT_USERAGENT      => 'mikasa-landing-showcase/1.0',
            CURLOPT_SSL_VERIFYPEER => true,
        ]);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($body === false || $code < 200 || $code >= 300) {
            $body = false;
        }
    }

    if ($body === false && ini_get('allow_url_fopen')) {
        $ctx = stream_context_create([
            'http'  => ['timeout' => FETCH_TIMEOUT, 'user_agent' => 'mikasa-landing-showcase/1.0'],
            'https' => ['timeout' => FETCH_TIMEOUT],
        ]);
        $body = @file_get_contents($url, false, $ctx);
    }

    if (!is_string($body) || $body === '') {
        return null;
    }
    $data = json_decode($body, true);
    return is_array($data) ? $data : null;
}

/** Ambil dari cache berkas bila masih segar, atau null. */
function cache_read(): ?array
{
    $f = cache_path();
    if (!is_file($f) || (time() - (int) @filemtime($f)) > CACHE_TTL) {
        return null;
    }
    $raw = @file_get_contents($f);
    if (!is_string($raw)) {
        return null;
    }
    $d = json_decode($raw, true);
    return is_array($d) ? $d : null;
}

function cache_write(array $payload): void
{
    @file_put_contents(cache_path(), json_encode($payload), LOCK_EX);
}

function cache_path(): string
{
    $dir = function_exists('sys_get_temp_dir') ? sys_get_temp_dir() : '/tmp';
    return rtrim($dir, '/') . '/mikasa-showcase-cache.json';
}

/* ---------- penyensoran (hanya angka agregat yang lolos) ---------- */

function n($v, $d = 0): float
{
    return is_int($v) || is_float($v) ? (float) $v : (float) $d;
}

function i($v, $d = 0): int
{
    return is_int($v) || is_float($v) ? (int) round($v) : (int) $d;
}

function t($v, int $max = 60): string
{
    if (!is_string($v)) {
        return '';
    }
    return function_exists('mb_substr') ? mb_substr($v, 0, $max) : substr($v, 0, $max);
}

function build_payload(): array
{
    $summary = fetch_json('summary');
    $uptime  = fetch_json('uptime?days=30');
    $traffic = fetch_json('traffic?days=14');
    $busy    = fetch_json('busy?days=14');
    $history = fetch_json('history?hours=24');
    $clients = fetch_json('clients');

    // Ringkasan perangkat — hanya total/up/down/unknown.
    $dev = ['total' => 0, 'up' => 0, 'down' => 0, 'unknown' => 0];
    $groups = [];
    $uplinks = [];
    if (is_array($summary)) {
        $s = is_array($summary['summary'] ?? null) ? $summary['summary'] : [];
        $dev = [
            'total'   => i($s['total'] ?? 0),
            'up'      => i($s['up'] ?? 0),
            'down'    => i($s['down'] ?? 0),
            'unknown' => i($s['unknown'] ?? 0),
        ];
        foreach ((array) ($summary['groups'] ?? []) as $g) {
            if (!is_array($g)) {
                continue;
            }
            $groups[] = [
                'name'  => t($g['name'] ?? 'Lainnya', 40),
                'total' => i($g['total'] ?? 0),
                'up'    => i($g['up'] ?? 0),
                'down'  => i($g['down'] ?? 0),
            ];
            if (count($groups) >= 12) {
                break;
            }
        }
        foreach ((array) ($summary['uplinks'] ?? []) as $u) {
            if (!is_string($u) || trim($u) === '') {
                continue;
            }
            $name = t($u, 24);
            if (!in_array($name, $uplinks, true)) {
                $uplinks[] = $name;
            }
            if (count($uplinks) >= 4) {
                break;
            }
        }
    }

    // Ketersediaan 30 hari — angka persen saja.
    $up_avg = null;
    $up_days = [];
    $up_series = [];
    if (is_array($uptime)) {
        $up_days = array_values(array_filter((array) ($uptime['days'] ?? []), 'is_string'));
        $up_days = array_slice($up_days, -30);
        $up_avg = is_numeric($uptime['avg'] ?? null) ? round((float) $uptime['avg'], 2) : null;
        $g0 = (array) ($uptime['groups'] ?? []);
        $vals = is_array($g0[0]['values'] ?? null) ? $g0[0]['values'] : [];
        $up_series = array_map(static fn($v) => is_numeric($v) ? round((float) $v, 2) : null, array_slice($vals, -30));
    }

    // Trafik harian — total per hari + total per kategori (agregat 14 hari).
    $traffic_days = [];
    $cat_totals = [];
    if (is_array($traffic)) {
        foreach ((array) ($traffic['days'] ?? []) as $d) {
            if (!is_array($d)) {
                continue;
            }
            $date = is_string($d['date'] ?? null) && preg_match('/^\d{8}$/', $d['date']) ? $d['date'] : '';
            $traffic_days[] = [
                'date'    => $date,
                'total'   => is_numeric($d['total'] ?? null) ? round((float) $d['total']) : null,
                'partial' => ($d['partial'] ?? false) === true,
            ];
            if (is_array($d['categories'] ?? null)) {
                foreach ($d['categories'] as $k => $v) {
                    $k = t((string) $k, 32);
                    if ($k === '' || !is_numeric($v)) {
                        continue;
                    }
                    $cat_totals[$k] = ($cat_totals[$k] ?? 0) + (float) $v;
                }
            }
            if (count($traffic_days) >= 14) {
                break;
            }
        }
    }
    arsort($cat_totals);
    $top_categories = [];
    foreach (array_slice($cat_totals, 0, 6, true) as $k => $v) {
        $top_categories[] = ['name' => $k, 'total' => round($v)];
    }

    // Jam tersibuk — rata-rata klien per jam (24 angka).
    $busy_hours = array_fill(0, 24, null);
    $peak_hour = null;
    $busy_days = 0;
    if (is_array($busy)) {
        $src = is_array($busy['hours'] ?? null) ? $busy['hours'] : [];
        for ($h = 0; $h < 24; $h++) {
            $v = $src[$h] ?? null;
            $busy_hours[$h] = is_numeric($v) ? round((float) $v, 1) : null;
        }
        $ph = $busy['peak_hour'] ?? null;
        $peak_hour = (is_int($ph) && $ph >= 0 && $ph <= 23) ? $ph : null;
        $busy_days = i($busy['days'] ?? 0);
    }

    // Gangguan 24 jam — hitung KEJADIAN (waktu mulai unik), bukan per-perangkat.
    $outage_count = 0;
    if (is_array($history)) {
        $starts = [];
        foreach ((array) ($history['outages'] ?? []) as $o) {
            if (!is_array($o)) {
                continue;
            }
            $st = $o['start'] ?? null;
            if (is_numeric($st)) {
                $starts[(string) (int) $st] = true;
            }
        }
        $outage_count = count($starts);
    }

    // Klien: HANYA jumlah total. Daftar klien tidak pernah diteruskan.
    $client_total = null;
    if (is_array($clients) && is_numeric($clients['total'] ?? null)) {
        $client_total = i($clients['total']);
    }

    return [
        'ok'          => ($summary !== null || $uptime !== null || $traffic !== null),
        'generated_at' => time(),
        'timezone'    => is_array($summary) ? (t($summary['timezone'] ?? 'Asia/Jayapura', 40) ?: 'Asia/Jayapura') : 'Asia/Jayapura',
        'devices'     => $dev,
        'groups'      => $groups,
        'uplinks'     => $uplinks,
        'uptime'      => ['avg' => $up_avg, 'days' => $up_days, 'series' => $up_series],
        'traffic'     => ['days' => $traffic_days, 'categories' => $top_categories],
        'busy'        => ['hours' => $busy_hours, 'peak_hour' => $peak_hour, 'days' => $busy_days],
        'outages'     => ['count' => $outage_count, 'window_hours' => 24],
        'clients'     => ['total' => $client_total],
    ];
}

/* ---------- alur utama ---------- */

$cached = cache_read();
if ($cached !== null) {
    echo json_encode($cached);
    exit;
}

$payload = build_payload();

if ($payload['ok'] === false) {
    // Sumber sedang tidak bisa dihubungi: coba cache basi, kalau tidak ada kirim galat.
    $f = cache_path();
    if (is_file($f)) {
        $raw = @file_get_contents($f);
        $d = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($d)) {
            header('Cache-Control: no-store');
            echo json_encode($d + ['stale' => true]);
            exit;
        }
    }
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'Data monitor sedang tidak tersedia.']);
    exit;
}

cache_write($payload);
echo json_encode($payload);
