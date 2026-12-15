<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Staff sessions. Part of the "gt" overlay: registered from routes/gt.php with
 * pushMiddlewareToGroup('web', ...), so no shared file (Kernel, layouts) is edited.
 *
 *  1. A staff login is valid for LIMIT seconds (8 hours) counted from the login, not from the last click.
 *     After that the user is signed out of the panel and of the site and has to log in again.
 *  2. Presence: when each staff user logged in, was last seen and last had the panel open on screen.
 *     The director's home screen shows the totals (GtStaffController, public/gt-admin.js).
 *  3. Adds /gt-admin.js to panel pages (heartbeat, "session ends soon" notice, the home-screen tiles).
 *     The tag is added to the finished HTML here; panel layouts stay untouched.
 *
 * 2026-12-13: ტელეფონი + კომპიუტერი ერთად: ტელეფონის სესიას მხოლოდ ახალი ტელეფონის შესვლა ასრულებს (gt-staff-latest.json: "uid:m").
 * 2026-12-15: ერთდროულად 2 ტელეფონი და 2 კომპიუტერი (gt-staff-latest.json: "uid:m"/"uid:d" => [ბოლო 2 შესვლა]).
 *             მესამე შესვლისას ყველაზე ძველი გამოდის. ერთ ტელეფონზე სხვადასხვა ბრაუზერი ცალკე შესვლაა.
 *             კომპიუტერზე 8 საათის ნაცვლად: 4 საათი უმოქმედობა = გამოსვლა. „მოქმედება“ = გვერდის გახსნა, შენახვა/გაგზავნა,
 *             ან დაჭერა/კლავიატურა/გადახვევა გახსნილ გვერდზე (gt-admin.js და ჩატი ატყობინებენ: /gt/staff/ping?act=1).
 *
 * Customers are never affected. Every step is wrapped: a failure in here must not take a page down.
 * To switch the whole feature off, remove the pushMiddlewareToGroup line in routes/gt.php.
 */
class GtStaffSession
{
    /** How long a staff login lasts, seconds. */
    public const LIMIT = 28800;

    /** 2026-12-15: computer: signed out after this many seconds without any action. */
    public const IDLE = 14400;

    /** 2026-12-15: logins kept at the same time per device type (phone / computer). */
    public const KEEP = 2;

    /** 2026-12-15: last action in this session (unix time). */
    public const ACT = 'gt_staff_act';

    /** Automatic requests that are not the user's action. */
    private const PASSIVE = ['chat.api.read', 'chat.api.push.sub', 'chat.api.push.off'];

    /** "In the panel now": the panel was on screen within this many seconds. */
    public const ACTIVE = 300;

    /** Roles that make an account a staff account (same list as IsAdmin). */
    public const ROLES = ['ადმინისტრატორი', 'ინფლუენსერი', 'საწყობის თანამშრომელი', 'თანამშრომელი', 'მენეჯერი', 'SEO მენეჯერი'];

    public const KEY = 'gt_staff_login_at';
    /** 2026-12-10: device the login was made on ('m' phone/tablet, 'd' computer) and this login's own token. */
    public const DEV = 'gt_staff_dev';
    private const TOK = 'gt_staff_tok';
    private const SEEN = 'gt_staff_seen_at';
    private const WRITE_EVERY = 60;

    public function handle(Request $request, Closure $next)
    {
        $uid = 0;
        $expired = false;
        $why = '';
        try {
            [$uid, $expired, $why] = array_pad($this->check($request), 3, '');
        } catch (\Throwable $e) {
            self::warn($e);
        }

        if ($expired) {
            try {
                return $this->signOut($request, $uid, $why);
            } catch (\Throwable $e) {
                self::warn($e);
            }
        }

        $response = $next($request);

        if ($uid) {
            try {
                if (! auth()->check()) {
                    self::forget($uid); // signed out during this request
                } else {
                    $response = $this->addScript($request, $response);
                }
            } catch (\Throwable $e) {
                self::warn($e);
            }
        }

        return $response;
    }

    /**
     * @return array{0:int,1:bool} staff user id (0 when the visitor is not staff) and whether the 8 hours are over
     */
    private function check(Request $request): array
    {
        if (! $request->hasSession()) {
            return [0, false];
        }
        $user = auth()->user();
        if (! $user) {
            return [0, false];
        }
        $uid = (int) $user->getAuthIdentifier();
        $session = $request->session();
        $now = time();
        if (! $this->staff($user, $uid, $session, $now)) {
            return [0, false];
        }
        $at = (int) $session->get(self::KEY, 0);

        if ($at <= 0) {
            // No login stamp in this session. A session brought back only by the "remember me" cookie
            // has an unknown age, so the password is asked again.
            $guard = auth()->guard();
            if (method_exists($guard, 'viaRemember') && $guard->viaRemember()) {
                return [$uid, true];
            }
            $at = $now;
            $session->put(self::KEY, $at);
            $session->put(self::ACT, $now);
            $session->forget(self::SEEN);
            // a new login: remember its device and make it the account's newest login
            $tok = bin2hex(random_bytes(8));
            $newDev = self::mobile($request) ? 'm' : 'd';
            $session->put(self::DEV, $newDev);
            $session->put(self::TOK, $tok);
            // 2026-12-13: ტელეფონი და კომპიუტერი ერთდროულად შეიძლება — „ბოლო შესვლა“ ცალ-ცალკე ითვლება.
            // ტელეფონს მხოლოდ სხვა ტელეფონზე (ან სხვა ბრაუზერში ტელეფონზე) შესვლა თიშავს, კომპიუტერზე შესვლა — აღარ.
            self::setLatest($uid . ':' . $newDev, $tok);
        }
        $dev = (string) $session->get(self::DEV, '');
        if ($dev === '') {
            // sessions opened before 2026-12-10: device from this request; they are not anyone's newest login
            $dev = self::mobile($request) ? 'm' : 'd';
            $session->put(self::DEV, $dev);
        }
        // 2026-12-15: ტელეფონზეც და კომპიუტერზეც ერთდროულად ბოლო 2 შესვლა მოქმედებს
        $tok = (string) $session->get(self::TOK, '');
        if ($tok === '') {
            $tok = bin2hex(random_bytes(8));
            $session->put(self::TOK, $tok);
        }
        if (! self::keeps($uid . ':' . $dev, $tok)) {
            return [$uid, true, 'other'];
        }
        if ($dev !== 'm') {
            // კომპიუტერი: 4 საათი უმოქმედობა. ძველ სესიას (ამ წესამდე გახსნილს) ათვლა ახლა ეწყება.
            $act = (int) $session->get(self::ACT, 0);
            if ($act <= 0) {
                $act = $now;
                $session->put(self::ACT, $act);
            }
            if ($now - $act >= self::IDLE) {
                return [$uid, true, 'idle'];
            }
        }
        if (self::isAction($request)) {
            $session->put(self::ACT, $now);
        }

        $panel = self::isNavigation($request) && self::isPanelPath($request);
        if ($panel || $now - (int) $session->get(self::SEEN, 0) >= self::WRITE_EVERY) {
            $session->put(self::SEEN, $now);
            self::touch($uid, $at, $panel);
        }

        return [$uid, false];
    }

    /** isStaff() with the role lookup remembered in the session for ten minutes (no extra query per page for customers). */
    private function staff($user, int $uid, $session, int $now): bool
    {
        if (! empty($user->is_admin)) {
            return true;
        }
        $memo = $session->get('gt_staff_flag');
        if (is_array($memo) && (int) ($memo['u'] ?? 0) === $uid && $now - (int) ($memo['t'] ?? 0) < 600) {
            return ! empty($memo['f']);
        }
        $flag = self::isStaff($user);
        $session->put('gt_staff_flag', ['u' => $uid, 'f' => $flag, 't' => $now]);

        return $flag;
    }

    private function signOut(Request $request, int $uid, string $why = '')
    {
        if ($why !== 'other') {
            self::forget($uid); // a newer login of the same account keeps its presence row
        }
        auth()->logout();
        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }
        $message = $why === 'other'
            ? 'შენი ანგარიში სხვა მოწყობილობაზე გაიხსნა, ამიტომ აქ სესია დასრულდა. გთხოვთ, თავიდან შეხვიდეთ.'
            : ($why === 'idle'
                ? 'კომპიუტერზე 4 საათი არაფერი გაკეთებულა, ამიტომ სესია დასრულდა. გთხოვთ, თავიდან შეხვიდეთ.'
                : 'სესია დასრულდა. გთხოვთ, თავიდან შეხვიდეთ.');
        if (! self::wantsPage($request)) {
            // fetch / XHR get a plain 401 instead of a redirect to the login page
            return response()->json(['message' => $message, 'gt_expired' => true], 401)
                ->header('Cache-Control', 'no-store');
        }
        $login = \Illuminate\Support\Facades\Route::has('login') ? route('login') : url('/login');

        return redirect()->guest($login)->with('status', $message)->with('error', $message);   // 2026-12-15: შესვლის გვერდი 'error'-ს აჩვენებს
    }

    /** Adds the panel script to a finished panel page. */
    private function addScript(Request $request, $response)
    {
        if (! self::isNavigation($request) || $response->getStatusCode() !== 200) {
            return $response;
        }
        $type = (string) $response->headers->get('Content-Type', '');
        if ($type !== '' && stripos($type, 'text/html') === false) {
            return $response;
        }
        $fromFile = $response instanceof \Symfony\Component\HttpFoundation\BinaryFileResponse;
        if ($fromFile) {
            // a panel page kept as a ready HTML file
            $file = $response->getFile();
            if ($type === '' && strtolower((string) $file->getExtension()) !== 'html') {
                return $response;
            }
            $html = $file->getSize() < 3000000 ? @file_get_contents($file->getPathname()) : false;
        } elseif ($response instanceof Response) {
            $html = $response->getContent();
        } else {
            return $response; // JSON, redirects, streams
        }
        if (! is_string($html) || $html === '' || strpos($html, '/gt-admin.js') !== false) {
            return $response;
        }
        $isPanel = self::isPanelPath($request) || strpos($html, 'gm-shell.js') !== false || strpos($html, '/hr-app/') !== false;
        $pos = $isPanel ? strripos($html, '</body>') : false;
        if ($pos === false) {
            return $response;
        }
        $version = @filemtime(public_path('gt-admin.js')) ?: 1;
        $html = substr($html, 0, $pos) . '<script src="/gt-admin.js?v=' . $version . '" defer></script>' . substr($html, $pos);
        if ($fromFile) {
            $page = new Response($html, 200);
            foreach ($response->headers->allPreserveCaseWithoutCookies() as $name => $values) {
                if (! in_array(strtolower($name), ['content-length', 'accept-ranges', 'etag', 'last-modified', 'content-disposition'], true)) {
                    $page->headers->set($name, $values);
                }
            }
            foreach ($response->headers->getCookies() as $cookie) {
                $page->headers->setCookie($cookie);
            }
            if (! $page->headers->has('Content-Type')) {
                $page->headers->set('Content-Type', 'text/html; charset=UTF-8');
            }

            return $page;
        }
        $response->setContent($html);
        $response->headers->remove('Content-Length');

        return $response;
    }

    /** Phone or tablet browser (also the installed app on a phone). */
    public static function mobile(Request $request): bool
    {
        return (bool) preg_match('/Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i', (string) $request->headers->get('User-Agent', ''));
    }

    // ---- newest login of each staff account: storage/app/gt-staff-latest.json, {userId: token} ----

    private static function latestFile(): string
    {
        return storage_path('app/gt-staff-latest.json');
    }

    public static function latest(string $uid): string
    {
        static $memo = null;
        if ($memo === null) {
            $memo = [];
            $f = self::latestFile();
            $h = is_file($f) ? @fopen($f, 'r') : false;
            if ($h) {
                try {
                    if (flock($h, LOCK_SH)) {
                        $m = json_decode((string) stream_get_contents($h), true);
                        $memo = is_array($m) ? $m : [];
                        flock($h, LOCK_UN);
                    }
                } finally {
                    fclose($h);
                }
            }
        }

        $v = $memo[$uid] ?? '';
        return is_array($v) ? (string) ($v[0] ?? '') : (string) $v;
    }

    /** @return string[] newest logins of this device type (old single-value format is read too) */
    private static function latestList(string $key): array
    {
        $f = self::latestFile();
        $h = is_file($f) ? @fopen($f, 'r') : false;
        $m = [];
        if ($h) {
            try {
                if (flock($h, LOCK_SH)) {
                    $m = json_decode((string) stream_get_contents($h), true);
                    flock($h, LOCK_UN);
                }
            } finally {
                fclose($h);
            }
        }
        $v = is_array($m) ? ($m[$key] ?? []) : [];
        return is_array($v) ? array_values(array_filter($v, 'is_string')) : ((string) $v !== '' ? [(string) $v] : []);
    }

    /** 2026-12-15: is this login one of the account's newest KEEP logins on this device type? A session not yet listed joins while there is room. */
    private static function keeps(string $key, string $tok): bool
    {
        $have = self::latestList($key);
        if (in_array($tok, $have, true)) {
            return true;                // ჩვეულებრივი შემთხვევა: მხოლოდ წაკითხვა, ჩაკეტვის გარეშე
        }
        $ok = true;
        self::mutateLatest(function (array $m) use ($key, $tok, &$ok) {
            $list = $m[$key] ?? [];
            $list = is_array($list) ? array_values(array_filter($list, 'is_string')) : ((string) $list !== '' ? [(string) $list] : []);
            if (in_array($tok, $list, true)) {
                $ok = true;
                return null;            // nothing to write
            }
            if (count($list) < self::KEEP) {
                $list[] = $tok;
                $m[$key] = $list;
                $ok = true;
                return $m;
            }
            $ok = false;
            return null;
        });
        return $ok;
    }

    /** read-modify-write of gt-staff-latest.json; $change returns the new map or null (no change) */
    private static function mutateLatest(callable $change): void
    {
        $h = @fopen(self::latestFile(), 'c+');
        if (! $h) {
            return;
        }
        try {
            if (! flock($h, LOCK_EX)) {
                return;
            }
            $m = json_decode((string) stream_get_contents($h), true);
            $m = is_array($m) ? $m : [];
            $new = $change($m);
            if (is_array($new)) {
                rewind($h);
                ftruncate($h, 0);
                fwrite($h, (string) json_encode($new));
                fflush($h);
            }
            flock($h, LOCK_UN);
        } finally {
            fclose($h);
        }
    }

    /** a new login goes first; only the newest KEEP logins of this device type stay (2026-12-15) */
    private static function setLatest(string $uid, string $tok): void
    {
        self::mutateLatest(function (array $m) use ($uid, $tok) {
            $list = $m[$uid] ?? [];
            $list = is_array($list) ? array_values(array_filter($list, 'is_string')) : ((string) $list !== '' ? [(string) $list] : []);
            $list = array_values(array_diff($list, [$tok]));
            array_unshift($list, $tok);
            $m[$uid] = array_slice($list, 0, self::KEEP);
            return $m;
        });
    }

    /** 2026-12-15: the user did something: opened a page, saved/sent, or the page reported a click/key (?act=1). Background reads are not actions. */
    private static function isAction(Request $request): bool
    {
        $name = optional($request->route())->getName();
        if ($name && in_array($name, self::PASSIVE, true)) {
            return false;
        }
        if ($request->query('act') === '1' && $request->is('gt/staff/ping')) {
            return true;
        }
        if (! $request->isMethod('GET') && ! $request->isMethod('HEAD')) {
            return true;
        }
        return self::isNavigation($request);
    }

    public static function isStaff($user): bool
    {
        if (! empty($user->is_admin)) {
            return true;
        }
        try {
            return method_exists($user, 'hasAnyRole') && $user->hasAnyRole(self::ROLES);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** The browser is loading a page (address bar, link, form), not fetch/XHR. */
    private static function wantsPage(Request $request): bool
    {
        if ($request->ajax()) {
            return false;
        }
        $mode = (string) $request->headers->get('Sec-Fetch-Mode', '');
        if ($mode !== '') {
            return $mode === 'navigate';
        }

        return ! $request->expectsJson() && stripos((string) $request->headers->get('Accept', ''), 'text/html') !== false;
    }

    /** A page opened with GET. */
    private static function isNavigation(Request $request): bool
    {
        return $request->isMethod('GET') && self::wantsPage($request);
    }

    private static function isPanelPath(Request $request): bool
    {
        return $request->is('admin', 'admin/*', 'hr', 'hr/*', 'cash', 'cash/*', 'invoices', 'invoices/*');
    }

    // ---- presence: storage/app/gt-staff-presence.json, {userId: {l: login, s: last seen, p: panel last on screen}} ----

    private static function file(): string
    {
        return storage_path('app/gt-staff-presence.json');
    }

    /** Read-modify-write under an exclusive lock. */
    private static function mutate(callable $change): void
    {
        $handle = @fopen(self::file(), 'c+');
        if (! $handle) {
            return;
        }
        try {
            if (! flock($handle, LOCK_EX)) {
                return;
            }
            $map = json_decode((string) stream_get_contents($handle), true);
            $map = is_array($map) ? $map : [];
            $map = $change($map);
            $old = time() - 86400;
            foreach ($map as $id => $row) {
                if (! is_array($row) || (int) ($row['s'] ?? 0) < $old) {
                    unset($map[$id]);
                }
            }
            rewind($handle);
            ftruncate($handle, 0);
            fwrite($handle, (string) json_encode($map));
            fflush($handle);
            flock($handle, LOCK_UN);
        } finally {
            fclose($handle);
        }
    }

    public static function touch(int $uid, int $loginAt, bool $panel, ?bool $phone = null): void
    {
        $now = time();
        if ($phone === null) {
            try {
                $phone = request()->hasSession() && request()->session()->get(self::DEV) === 'm';
            } catch (\Throwable $e) {
                $phone = false;
            }
        }
        self::mutate(function (array $map) use ($uid, $loginAt, $panel, $now, $phone) {
            $row = is_array($map[$uid] ?? null) ? $map[$uid] : [];
            $act = 0;
            try {
                $act = request()->hasSession() ? (int) request()->session()->get(self::ACT, 0) : 0;
            } catch (\Throwable $e) {
            }
            $map[$uid] = ['l' => $loginAt, 's' => $now, 'p' => $panel ? $now : (int) ($row['p'] ?? 0), 'm' => $phone ? 1 : 0, 'a' => $act ?: (int) ($row['a'] ?? $now)];

            return $map;
        });
    }

    public static function forget(int $uid): void
    {
        self::mutate(function (array $map) use ($uid) {
            unset($map[$uid]);

            return $map;
        });
    }

    /** @return array<int,array{l:int,s:int,p:int}> staff whose login is still valid */
    public static function all(): array
    {
        $map = [];
        $handle = is_file(self::file()) ? @fopen(self::file(), 'r') : false;
        if ($handle) {
            try {
                if (flock($handle, LOCK_SH)) {
                    $map = json_decode((string) stream_get_contents($handle), true);
                    flock($handle, LOCK_UN);
                }
            } finally {
                fclose($handle);
            }
        }
        $now = time();
        $out = [];
        foreach (is_array($map) ? $map : [] as $id => $row) {
            $login = (int) ($row['l'] ?? 0);
            $act = (int) ($row['a'] ?? ($row['s'] ?? 0));
            if ($login > 0 && (! empty($row['m']) || $act + self::IDLE > $now)) {
                $out[(int) $id] = ['l' => $login, 's' => (int) ($row['s'] ?? 0), 'p' => (int) ($row['p'] ?? 0), 'm' => ! empty($row['m']), 'a' => $act];
            }
        }

        return $out;
    }

    private static function warn(\Throwable $e): void
    {
        try {
            report($e);
        } catch (\Throwable $ignored) {
        }
    }
}
