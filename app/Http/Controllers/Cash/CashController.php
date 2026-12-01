<?php

namespace App\Http\Controllers\Cash;

use App\Http\Controllers\Controller;
use App\Services\Cash\CashDirectory;
use App\Services\Cash\CashEngine;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class CashController extends Controller
{
    /** GET /cash — შესული მომხმარებელი ხედავს თავისი როლის გვერდს საიტის გაფორმებაში. */
    public function entry(Request $request)
    {
        $role = CashDirectory::roleOf($request->user());
        if ($role === null) {
            return response()->view('cash.denied', [], 403);
        }
        $page = $role === 'manager' ? 'admin' : 'employee';
        // სალარო იხსნება საიტის გაფორმებაში (admin.layouts.app). /cash?plain=1 — ძველებურად, მთელ ეკრანზე.
        if ($request->boolean('plain')) {
            return redirect('/cash-app/cash/' . $page . '.html');
        }
        return response()->view('cash.index', ['page' => $page, 'side' => $page] + $this->frame($request, $role, $page));
    }

    /**
     * ჩარჩოს სწრაფი გახსნისთვის: ვინ არის შესული (რომ გვერდმა ცალკე არ იკითხოს) და გვერდის ფაილების სია,
     * რომელსაც ბრაუზერი საიტის გაფორმებასთან ერთად, წინასწარ ჩამოტვირთავს.
     */
    private function frame(Request $request, string $role, string $file): array
    {
        $user = $request->user();
        $who = CashDirectory::employeeId($user) . '.' . $role . '.' . (CashDirectory::isOwner($user) ? '1' : '0');
        $assets = [];
        $html = @file_get_contents(public_path('cash-app/cash/' . $file . '.html'));
        if (is_string($html) && preg_match_all('/(?:src|href)="((?:\.\.\/shared\/)?[A-Za-z0-9._-]+\.(js|css)\?v=\d+)"/', $html, $found, PREG_SET_ORDER)) {
            foreach ($found as $match) {
                $path = str_starts_with($match[1], '../') ? '/cash-app/' . substr($match[1], 3) : '/cash-app/cash/' . $match[1];
                $assets[$path] = $match[2] === 'js' ? 'script' : 'style';
            }
        }
        return ['who' => $who, 'assets' => $assets];
    }

    /** GET /cash/employee — თანამშრომლის სალარო; მენეჯერისთვის ეს მეორე გვერდია, საიდანაც თანამშრომლის მხარეს ხედავს. */
    public function employeeSide(Request $request)
    {
        $role = CashDirectory::roleOf($request->user());
        if ($role === null) {
            return response()->view('cash.denied', [], 403);
        }
        return response()->view('cash.index', ['page' => $role === 'manager' ? 'admin' : 'employee', 'side' => 'employee'] + $this->frame($request, $role, 'employee'));
    }

    /** /cash-api/api/... — იგივე მისამართები, რომლებსაც სალაროს ფრონტი იყენებს. */
    public function api(Request $request, string $path, CashEngine $engine): Response
    {
        $user = $request->user();
        if (!$user) {
            return $this->json(['error' => 'საჭიროა ანგარიშში შესვლა.'], 401);
        }
        $role = CashDirectory::roleOf($user);
        if ($role === null) {
            return $this->json(['error' => 'სალაროზე წვდომა არ გაქვთ.'], 403);
        }
        $actor = ['employeeId' => CashDirectory::employeeId($user), 'role' => $role, 'owner' => CashDirectory::isOwner($user)];
        $method = $request->method();

        // სალაროს მოთხოვნა მხოლოდ სალაროს მოქმედი გვერდებიდან მიიღება. სერვერზე დარჩენილი ძველი ასლი
        // (მაგ. /cash-app.bak-…/) პირდაპირი ბმულით რომ გაიხსნას, მონაცემებს ვერ წაიკითხავს და ვერ შეცვლის.
        if (!$this->fromCashPage($request)) {
            return $this->json(['error' => 'ეს სალაროს ძველი ასლია. გახსენით სალარო საიტის მენიუდან.'], 403);
        }

        if ($path === 'auth/logout' && $method === 'POST') {
            $this->sameOrigin($request);
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            return $this->json(['ok' => true]);
        }

        if ($path === 'auth/session' && $method === 'GET') {
            return $this->json(['employeeId' => $actor['employeeId'], 'role' => $role, 'owner' => $actor['owner']]);
        }

        if (!in_array($method, ['GET', 'POST'], true)) {
            return $this->json(['error' => 'მოქმედება ვერ მოიძებნა.'], 404);
        }

        $body = '';
        if ($method === 'POST') {
            $this->sameOrigin($request);
            if (!str_contains(strtolower((string) $request->header('Content-Type')), 'application/json')) {
                return $this->json(['error' => 'საჭიროა JSON მოთხოვნა.'], 415);
            }
            $body = $request->getContent();
            if (strlen($body) > config('cash.max_body_bytes')) {
                return $this->json(['error' => 'ფაილი მეტისმეტად დიდია.'], 413);
            }
            if ($body === '') {
                $body = '{}';
            }
        }

        // მოთხოვნა სხვა ანგარიშისთვის გახსნილი ჩანართიდან უნდა გაჩერდეს.
        $claimed = $request->header('X-Cash-Actor');
        if ($claimed && $claimed !== $actor['employeeId']) {
            return $this->json(['error' => 'ანგარიში შეიცვალა. განაახლეთ გვერდი.'], 409)->header('X-Cash-Actor-Mismatch', '1');
        }

        // Laravel-ის სესიის ბლოკი არ უნდა ელოდოს ლოდინს ძრავის მუშაობისას.
        if ($request->hasSession()) {
            $request->session()->save();
        }

        $query = $request->getQueryString();
        $started = microtime(true);
        try {
            $directory = CashDirectory::build();
            $directoryMs = round((microtime(true) - $started) * 1000, 1);
            $result = $engine->handle($method, '/api/' . $path . ($query ? '?' . $query : ''), $body, $actor, $directory);
        } catch (Throwable $e) {
            report($e);
            return $this->json(['error' => 'მონაცემების შენახვა ან ჩატვირთვა ვერ მოხერხდა. სცადეთ ხელახლა.'], 500);
        }

        // ნელი მოთხოვნა იწერება ლოგში დროების ჩაშლით — რომ ჩანდეს, სად იკარგება დრო (ბაზა, Node, თანამშრომლების სია).
        $total = round((microtime(true) - $started) * 1000);
        $timing = ['total' => $total, 'directory' => $directoryMs] + $engine->timing;
        if ($total >= (int) config('cash.slow_ms', 1500)) {
            \Illuminate\Support\Facades\Log::warning('cash slow: ' . $method . ' ' . $path, $timing + ['bodyKb' => (int) round(strlen($body) / 1024)]);
        }

        // ფოტო არ იცვლება (თითოს თავისი ნომერი აქვს) — ბრაუზერი ინახავს და ყოველ ჯერზე თავიდან აღარ ითხოვს.
        $photo = $method === 'GET' && $result['status'] === 200 && str_starts_with($result['contentType'], 'image/');

        return response($result['body'], $result['status'], [
            'Content-Type' => $result['contentType'],
            'Cache-Control' => $photo ? 'private, max-age=604800, immutable' : 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
            'Server-Timing' => implode(', ', array_map(fn ($k, $v) => $k . ';dur=' . $v, array_keys($timing), $timing)),
        ]);
    }

    private function json(array $data, int $status = 200): Response
    {
        return response()->json($data, $status, ['Cache-Control' => 'private, no-store'], JSON_UNESCAPED_UNICODE);
    }

    /** CSRF-ის ნაცვლად (cash-api გამორიცხულია VerifyCsrfToken-იდან) ვამოწმებთ, რომ მოთხოვნა ჩვენი საიტიდანაა. */
    private function fromCashPage(Request $request): bool
    {
        $referer = (string) $request->headers->get('Referer');
        if ($referer === '') {
            return true;                                   // ბრაუზერმა მისამართი არ გამოაგზავნა: სესია და როლი მაინც მოწმდება
        }
        $host = parse_url($referer, PHP_URL_HOST);
        if ($host && $host !== $request->getHost()) {
            return true;                                   // სხვა საიტიდან მოსულს sameOrigin() და cookie-ს წესი აჩერებს
        }
        $path = (string) (parse_url($referer, PHP_URL_PATH) ?: '/');
        if ($path === '/') {
            return true;                                   // საიტი ბრაუზერს მხოლოდ დომენის გაგზავნას ავალებს (Referrer-Policy): გვერდი უცნობია, არ ვბლოკავთ
        }
        return str_starts_with($path, '/cash-app/') || in_array(rtrim($path, '/'), ['/cash', '/cash/employee'], true);
    }

    private function sameOrigin(Request $request): void
    {
        // მხოლოდ host-ს ვადარებთ: Caddy/proxy-ს უკან სქემა (http/https) შეიძლება განსხვავდებოდეს.
        $origin = $request->headers->get('Origin');
        $originHost = $origin ? parse_url($origin, PHP_URL_HOST) : null;
        if (($origin && $originHost !== $request->getHost()) || $request->headers->get('Sec-Fetch-Site') === 'cross-site') {
            abort(403, 'მოთხოვნა დაუშვებელია.');
        }
    }
}
