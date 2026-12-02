<?php

namespace App\Http\Controllers\Hr;

use App\Http\Controllers\Controller;
use App\Services\Hr\HrDirectory;
use App\Services\Hr\HrEngine;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/**
 * /hr/... — CHIDO HR-ის გვერდები და API. Laravel წყვეტს, ვინ არის მომხმარებელი და რა როლი აქვს;
 * დანარჩენს (წესები, მონაცემები) ასრულებს HR-ის ძრავა.
 */
class HrController extends Controller
{
    // ბრაუზერის ის სათაურები, რომლებიც ძრავას სჭირდება. Cookie და Authorization არასდროს გადაეცემა.
    private const FORWARD = ['accept', 'content-type', 'if-match', 'if-none-match', 'origin', 'sec-fetch-site', 'user-agent', 'x-hr-simulation-session'];
    // ძრავის პასუხიდან ბრაუზერს უბრუნდება მხოლოდ ეს სათაურები.
    private const RETURN = ['content-type', 'cache-control', 'etag', 'location', 'vary', 'content-security-policy', 'referrer-policy',
        'x-content-type-options', 'x-frame-options', 'x-robots-tag', 'x-hr-simulation-user', 'x-hr-simulation-session', 'x-simulation-session', 'content-disposition'];

    public function handle(Request $request, HrEngine $engine, string $path = ''): Response
    {
        $path = '/' . ltrim($path, '/');
        $api = str_starts_with($path, '/api/');
        $user = $request->user();
        if (!$user) {
            return $api ? $this->refuse(401, 'საჭიროა ანგარიშში შესვლა.') : redirect()->guest(route('login'));
        }
        $role = HrDirectory::roleOf($user);
        if ($role === null) {
            return $api ? $this->refuse(403, 'HR-ზე წვდომა არ გაქვთ.') : response()->view('hr.denied', [], 403);
        }

        $method = $request->method();
        $read = in_array($method, ['GET', 'HEAD'], true);
        $origin = $request->getSchemeAndHttpHost();
        if (!$read) {
            // CSRF-ის ნაცვლად (hr/api გამორიცხულია VerifyCsrfToken-იდან): მოთხოვნა ჩვენი საიტიდან უნდა მოდიოდეს.
            // მხოლოდ host-ს ვადარებთ — proxy-ს უკან სქემა (http/https) შეიძლება განსხვავდებოდეს.
            $claimed = $request->headers->get('Origin');
            $host = $claimed ? parse_url($claimed, PHP_URL_HOST) : null;
            if (!$api || !$claimed || $host !== $request->getHost() || $request->headers->get('Sec-Fetch-Site') === 'cross-site') {
                return $this->refuse(403, 'მოთხოვნა დაუშვებელია.');
            }
            $origin = rtrim($claimed, '/');
            if (strlen($request->getContent()) > config('hr.max_body_bytes')) {
                return $this->refuse(413, 'მონაცემი მეტისმეტად დიდია.');
            }
        }

        $headers = [];
        foreach (self::FORWARD as $name) {
            if ($request->headers->has($name)) {
                $headers[$name] = (string) $request->headers->get($name);
            }
        }
        if (!$read) {
            $headers['origin'] = $origin;
        }
        $session = $request->hasSession() ? $request->session()->getId() : 'user-' . $user->id;
        // Laravel-ის სესიის ბლოკი არ უნდა ელოდოს ძრავის მუშაობას.
        if ($request->hasSession()) {
            $request->session()->save();
        }

        $directory = \Illuminate\Support\Facades\Cache::remember("hr.directory", 300, fn () => HrDirectory::build());
        if (!$directory['directorId']) {
            return $this->refuse(503, 'HR-ს ჯერ ადმინისტრატორი არ ჰყავს. მიანიჭეთ მომხმარებელს ადმინისტრატორის როლი.');
        }

        $hrT1 = microtime(true);
        try {
            $result = $engine->handle([
                'method' => $method,
                'path' => $path,
                'query' => (string) $request->getQueryString(),
                'headers' => $headers,
                'bodyBase64' => $read ? '' : base64_encode($request->getContent()),
                'origin' => $origin,
                'actor' => ['employeeId' => HrDirectory::employeeId($user), 'role' => $role],
                'directory' => $directory,
                'session' => $session,
                'samples' => (bool) config('hr.samples'),
                'exitUrl' => (string) config('hr.exit_url'),
            ]);
        } catch (Throwable $e) {
            report($e);
            return $this->refuse(500, 'HR-ის მონაცემების ჩატვირთვა ან შენახვა ვერ მოხერხდა. სცადეთ ხელახლა.');
        }

        // ცვლილების სიგნალი: ბრაუზერები ამ პატარა სტატიკურ ფაილს ხშირად ამოწმებენ (PHP-ის გარეშე)
        // და მონაცემებს მხოლოდ მაშინ ტვირთავენ, როცა ის შეიცვალა — ჩატი თითქმის მყისიერად ახლდება.
        if (!$read && $result['status'] < 400) {
            @file_put_contents(public_path('hr-pulse.txt'), (string) hrtime(true), LOCK_EX);
        }

        $reply = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff'];
        $hrT2 = microtime(true);
        $reply['Server-Timing'] = sprintf('boot;dur=%d, engine;dur=%d', (int) (($hrT1 - (defined('LARAVEL_START') ? LARAVEL_START : $hrT1)) * 1000), (int) (($hrT2 - $hrT1) * 1000));
        foreach ($result['headers'] as $name => $value) {
            if (in_array(strtolower($name), self::RETURN, true)) {
                $reply[$name] = $value;
            }
        }
if (is_string($result["body"])) { $result["body"] = preg_replace_callback("#([A-Za-z0-9_.-]+[.](?:js|css))[?]v=[0-9a-f]+#", function ($m) { $p = public_path("hr-app/" . $m[1]); return is_file($p) ? $m[1] . "?v=" . filemtime($p) : $m[0]; }, $result["body"]); }
        return response($result['body'], $result['status'], $reply);
    }

    private function refuse(int $status, string $message): Response
    {
        return response($message, $status, ['Content-Type' => 'text/plain; charset=utf-8', 'Cache-Control' => 'private, no-store']);
    }
}
