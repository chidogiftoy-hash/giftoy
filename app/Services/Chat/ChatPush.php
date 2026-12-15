<?php

namespace App\Services\Chat;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

/**
 * 2026-12-14: Web Push ჩატისთვის — შეტყობინება დახურულ საიტზე და ჩაკეტილ ტელეფონზე.
 * დაშიფვრა (RFC 8291, aes128gcm) და VAPID (RFC 8292) პირდაპირ PHP-ის openssl-ით — ახალი პაკეტი სერვერზე არ სჭირდება.
 * გასაღებები იქმნება სერვერზე პირველ გამოყენებაზე: storage/app/gm-push-vapid.json (git-ში არ არის, არსად ჩანს).
 */
final class ChatPush
{
    /** საცდელი პერიოდი: ღილაკს მხოლოდ მფლობელი ხედავს. false = ყველა. */
    public const PILOT_OWNER_ONLY = true;
    private const SPKI = '3059301306072a8648ce3d020106082a8648ce3d030107034200';
    private static bool $queued = false;

    public static function b64(string $s): string
    {
        return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
    }

    public static function unb64(string $s): string
    {
        return (string) base64_decode(strtr($s, '-_', '+/') . str_repeat('=', (4 - strlen($s) % 4) % 4));
    }

    public static function allowed(ChatAccess $a): bool
    {
        return !self::PILOT_OWNER_ONLY || $a->owner();
    }

    private static function rawPub($key): string
    {
        $d = openssl_pkey_get_details($key);
        return "\x04" . str_pad($d['ec']['x'], 32, "\0", STR_PAD_LEFT) . str_pad($d['ec']['y'], 32, "\0", STR_PAD_LEFT);
    }

    /** ['pub' => base64url (65 ბაიტი), 'pem' => პირადი გასაღები] */
    public static function vapid(): ?array
    {
        static $mem = null;
        if ($mem) {
            return $mem;
        }
        try {
            $f = storage_path('app/gm-push-vapid.json');
            if (is_file($f)) {
                $j = json_decode((string) file_get_contents($f), true);
                if (!empty($j['pub']) && !empty($j['pem'])) {
                    return $mem = $j;
                }
            }
            $k = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
            if (!$k || !openssl_pkey_export($k, $pem)) {
                return null;
            }
            $j = ['pub' => self::b64(self::rawPub($k)), 'pem' => $pem, 'made' => date('c')];
            $tmp = $f . '.' . getmypid() . '.tmp';
            file_put_contents($tmp, json_encode($j), LOCK_EX);
            @chmod($tmp, 0600);
            if (is_file($f)) {          // სხვა პროცესმა დაასწრო — მისას ვიყენებთ
                @unlink($tmp);
                return self::vapid();
            }
            rename($tmp, $f);
            return $mem = $j;
        } catch (\Throwable $e) {
            report($e);
            return null;
        }
    }

    private static function jwt(string $endpoint, array $v): string
    {
        $p = parse_url($endpoint);
        $aud = ($p['scheme'] ?? 'https') . '://' . ($p['host'] ?? '') . (isset($p['port']) ? ':' . $p['port'] : '');
        // sub: საკონტაქტო მისამართი push-სერვისისთვის — საიტის მისამართი (კონფიგურაციიდან)
        $in = self::b64('{"typ":"JWT","alg":"ES256"}') . '.' . self::b64(json_encode(['aud' => $aud, 'exp' => time() + 43200, 'sub' => 'https://' . (parse_url((string) config('app.url'), PHP_URL_HOST) ?: 'giftoy.ge') . '/'], JSON_UNESCAPED_SLASHES));
        openssl_sign($in, $der, $v['pem'], OPENSSL_ALGO_SHA256);
        // DER (30 len 02 len r 02 len s) → r||s, თითო 32 ბაიტი
        $o = 2 + (ord($der[1]) & 0x80 ? ord($der[1]) & 0x7f : 0);
        $rl = ord($der[$o + 1]);
        $r = substr($der, $o + 2, $rl);
        $o += 2 + $rl;
        $s = substr($der, $o + 2, ord($der[$o + 1]));
        $fix = fn ($x) => str_pad(ltrim($x, "\0"), 32, "\0", STR_PAD_LEFT);
        return $in . '.' . self::b64($fix($r) . $fix($s));
    }

    /** დაშიფრული სხეული aes128gcm-ით; null თუ გასაღები არასწორია. */
    public static function encrypt(string $payload, string $p256dh, string $auth): ?string
    {
        $ua = self::unb64($p256dh);
        $secret = self::unb64($auth);
        if (strlen($ua) !== 65 || $ua[0] !== "\x04" || strlen($secret) < 16) {
            return null;
        }
        $uaKey = openssl_pkey_get_public("-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode(hex2bin(self::SPKI) . $ua), 64, "\n") . "-----END PUBLIC KEY-----\n");
        $as = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
        if (!$uaKey || !$as) {
            return null;
        }
        $shared = openssl_pkey_derive($uaKey, $as, 32);
        if ($shared === false) {
            return null;
        }
        $asPub = self::rawPub($as);
        $salt = random_bytes(16);
        $ikm = hash_hmac('sha256', "WebPush: info\0" . $ua . $asPub . "\x01", hash_hmac('sha256', $shared, $secret, true), true);
        $prk = hash_hmac('sha256', $ikm, $salt, true);
        $cek = substr(hash_hmac('sha256', "Content-Encoding: aes128gcm\0\x01", $prk, true), 0, 16);
        $nonce = substr(hash_hmac('sha256', "Content-Encoding: nonce\0\x01", $prk, true), 0, 12);
        $ct = openssl_encrypt($payload . "\x02", 'aes-128-gcm', $cek, OPENSSL_RAW_DATA, $nonce, $tag);
        if ($ct === false) {
            return null;
        }
        return $salt . pack('N', 4096) . chr(65) . $asPub . $ct . $tag;
    }

    /** გაგზავნა ერთ ან რამდენიმე მოწყობილობაზე. აბრუნებს [გაგზავნილი, მოხსნილი]. */
    public static function send(iterable $subs, array $data): array
    {
        $v = self::vapid();
        if (!$v) {
            return [0, 0];
        }
        $json = json_encode($data, JSON_UNESCAPED_UNICODE);
        $ok = 0;
        $gone = 0;
        foreach ($subs as $s) {
            try {
                $body = self::encrypt($json, $s->p256dh, $s->auth);
                if ($body === null) {
                    DB::table('gm_chat_push_subs')->where('id', $s->id)->delete();
                    $gone++;
                    continue;
                }
                $r = Http::timeout(6)->connectTimeout(4)->withHeaders([
                    'TTL' => '3600', 'Urgency' => 'high', 'Content-Encoding' => 'aes128gcm',
                    'Authorization' => 'vapid t=' . self::jwt($s->endpoint, $v) . ', k=' . $v['pub'],
                ])->withBody($body, 'application/octet-stream')->post($s->endpoint);
                $c = $r->status();
                if ($c >= 200 && $c < 300) {
                    $ok++;
                    DB::table('gm_chat_push_subs')->where('id', $s->id)->update(['fails' => 0, 'last_ok_at' => now()]);
                } elseif ($c === 404 || $c === 410) {     // მოწყობილობამ გამოწერა გააუქმა
                    DB::table('gm_chat_push_subs')->where('id', $s->id)->delete();
                    $gone++;
                } else {
                    DB::table('gm_chat_push_subs')->where('id', $s->id)->increment('fails');
                }
            } catch (\Throwable $e) {
                try {
                    DB::table('gm_chat_push_subs')->where('id', $s->id)->increment('fails');
                } catch (\Throwable $x) {
                }
            }
        }
        return [$ok, $gone];
    }

    /** ChatPulse::bump()-იდან: პასუხის გაგზავნის შემდეგ ერთხელ ამოწმებს ახალ შეტყობინებებს. */
    public static function later(): void
    {
        if (self::$queued || app()->runningInConsole()) {
            return;
        }
        self::$queued = true;
        app()->terminating(function () {
            self::$queued = false;
            self::flush();
        });
    }

    public static function flush(): int
    {
        $sent = 0;
        try {
            if (!DB::table('gm_chat_push_subs')->where('fails', '<', 20)->exists()) {
                return 0;
            }
            $lock = Cache::lock('gm-push-flush', 25);
            if (!$lock->get()) {
                return 0;
            }
            try {
                $max = (int) DB::table('gm_chat_messages')->max('id');
                $cur = Cache::get('gm-push-cursor');
                if ($cur === null) {          // პირველი გაშვება ან ქეში გასუფთავდა — ძველს არ ვაგზავნით
                    Cache::forever('gm-push-cursor', $max);
                    return 0;
                }
                $rows = DB::table('gm_chat_messages')->where('id', '>', (int) $cur)->where('id', '<=', $max)->where('status', 'sent')
                    ->where('created_at', '>=', now()->subMinutes(5))->orderBy('id')->limit(40)->get();
                Cache::forever('gm-push-cursor', $max);
                if ($rows->isEmpty()) {
                    return 0;
                }
                $subs = DB::table('gm_chat_push_subs')->where('fails', '<', 20)->get()->groupBy('user_id');
                $acc = [];
                foreach ($subs as $uid => $list) {
                    $u = User::find((int) $uid);
                    $a = $u ? ChatAccess::for($u) : null;
                    if ($a && self::allowed($a)) {
                        $acc[(int) $uid] = $a;
                    }
                }
                foreach ($rows as $m) {
                    if (ChatPresence::is($m)) {
                        continue;             // „მოვედი“ ხმაურს არ ქმნის
                    }
                    foreach ($acc as $uid => $a) {
                        if ((int) $m->author_id === $uid && $m->author_kind === 'human') {
                            continue;
                        }
                        if ($m->author_kind === 'ai' && (int) ($m->on_behalf_id ?? 0) === $uid) {
                            continue;
                        }
                        if (!$a->can((string) $m->unit)) {
                            continue;
                        }
                        $title = (string) ($a->units()[$m->unit] ?? 'ჩატი');
                        $tag = (string) ($a->people()[$uid]['name'] ?? '');
                        if ($tag !== '' && mb_stripos((string) $m->body, '@' . $tag) !== false) {
                            $title = '📣 მოგნიშნეს · ' . $title;
                        }
                        $who = $m->author_kind === 'ai' ? 'ჩატი' : $a->authorName($m->author_id ? (int) $m->author_id : null, $m->author_role);
                        $text = trim((string) $m->body) !== '' ? (string) $m->body : '📷 ფოტო';
                        [$ok] = self::send($subs[$uid], [
                            'title' => $title, 'body' => mb_substr($who . ': ' . preg_replace('/\s+/u', ' ', $text), 0, 180),
                            'url' => '/chat?u=' . rawurlencode((string) $m->unit), 'tag' => 'gm-' . $m->unit, 'id' => (int) $m->id,
                        ]);
                        $sent += $ok;
                    }
                }
            } finally {
                $lock->release();
            }
        } catch (\Throwable $e) {
            report($e);
        }
        return $sent;
    }
}
