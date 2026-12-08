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
 * Customers are never affected. Every step is wrapped: a failure in here must not take a page down.
 * To switch the whole feature off, remove the pushMiddlewareToGroup line in routes/gt.php.
 */
class GtStaffSession
{
    /** How long a staff login lasts, seconds. */
    public const LIMIT = 28800;

    /** "In the panel now": the panel was on screen within this many seconds. */
    public const ACTIVE = 300;

    /** Roles that make an account a staff account (same list as IsAdmin). */
    public const ROLES = ['ადმინისტრატორი', 'ინფლუენსერი', 'საწყობის თანამშრომელი', 'თანამშრომელი', 'მენეჯერი', 'SEO მენეჯერი'];

    public const KEY = 'gt_staff_login_at';
    private const SEEN = 'gt_staff_seen_at';
    private const WRITE_EVERY = 60;

    public function handle(Request $request, Closure $next)
    {
        $uid = 0;
        $expired = false;
        try {
            [$uid, $expired] = $this->check($request);
        } catch (\Throwable $e) {
            self::warn($e);
        }

        if ($expired) {
            try {
                return $this->signOut($request, $uid);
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
            $session->forget(self::SEEN);
        }
        if ($now - $at >= self::LIMIT) {
            return [$uid, true];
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

    private function signOut(Request $request, int $uid)
    {
        self::forget($uid);
        auth()->logout();
        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }
        $message = 'სესიის დრო ამოიწურა (8 საათი). გთხოვთ, თავიდან შეხვიდეთ.';
        if (! self::wantsPage($request)) {
            // fetch / XHR get a plain 401 instead of a redirect to the login page
            return response()->json(['message' => $message, 'gt_expired' => true], 401)
                ->header('Cache-Control', 'no-store');
        }
        $login = \Illuminate\Support\Facades\Route::has('login') ? route('login') : url('/login');

        return redirect()->guest($login)->with('status', $message);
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

    public static function touch(int $uid, int $loginAt, bool $panel): void
    {
        $now = time();
        self::mutate(function (array $map) use ($uid, $loginAt, $panel, $now) {
            $row = is_array($map[$uid] ?? null) ? $map[$uid] : [];
            $map[$uid] = ['l' => $loginAt, 's' => $now, 'p' => $panel ? $now : (int) ($row['p'] ?? 0)];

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
            if ($login > 0 && $login + self::LIMIT > $now) {
                $out[(int) $id] = ['l' => $login, 's' => (int) ($row['s'] ?? 0), 'p' => (int) ($row['p'] ?? 0)];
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
