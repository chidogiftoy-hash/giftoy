<?php

namespace App\Http\Controllers\Hr;

use App\Http\Controllers\Controller;
use App\Services\Hr\HrDirectory;
use App\Services\Hr\HrEngine;
use App\Services\Hr\HrMedia;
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
        'x-content-type-options', 'x-frame-options', 'x-robots-tag', 'x-gm-window', 'x-hr-simulation-user', 'x-hr-simulation-session', 'x-simulation-session', 'content-disposition'];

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

        $directory = HrDirectory::cached();
        if (!$directory['directorId']) {
            return $this->refuse(503, 'HR-ს ჯერ ადმინისტრატორი არ ჰყავს. მიანიჭეთ მომხმარებელს ადმინისტრატორის როლი.');
        }

        $call = fn (string $m, string $p, string $query, array $hdrs, string $body) => $engine->handle([
            'method' => $m,
            'path' => $p,
            'query' => $query,
            'headers' => $hdrs,
            'bodyBase64' => $body === '' ? '' : base64_encode($body),
            'origin' => $origin,
            'actor' => ['employeeId' => HrDirectory::employeeId($user), 'role' => $role],
            'directory' => $directory,
            'session' => $session,
            'samples' => (bool) config('hr.samples'),
            'exitUrl' => (string) config('hr.exit_url'),
        ]);
        // სერვერზე შენახული მონაცემი, ამ მომხმარებლის თვალით (ფოტოების აღსადგენად).
        $fresh = function () use ($call): string {
            $r = $call('GET', '/api/simulation/workspace', '', ['accept' => 'application/json'], '');

            return $r['status'] === 200 ? $r['body'] : '';
        };
        $workspace = $path === '/api/simulation/workspace';
        // 2026-12-08 სისწრაფე: ?gm=lite — დასწრება/გრაფიკი/ჟურნალი მხოლოდ წინა თვის 1-დან; ?gm_from=&gm_to= — მხოლოდ ამ პერიოდის ჩანაწერები.
        $gmLite = $workspace && $read && $request->query('gm') === 'lite';
        $gmFrom = $workspace && $read ? (string) $request->query('gm_from', '') : '';
        $gmTo = $workspace && $read ? (string) $request->query('gm_to', '') : '';
        $gmPeriod = preg_match('/^\d{4}-\d{2}-\d{2}$/', $gmFrom) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $gmTo);
        $forwardQuery = ($gmLite || $gmPeriod) ? '' : (string) $request->getQueryString();
        if ($gmPeriod) { unset($headers['if-none-match']); }

        // შეტყობინების ფოტო: იტვირთება მხოლოდ მაშინ, როცა ეკრანზე ჩანს (იხ. App\Services\Hr\HrMedia).
        if ($read && preg_match('#^/media/([a-z]+)/([^/]{1,120})$#', $path, $mm)) {
            try {
                $pic = HrMedia::picture($mm[1], rawurldecode($mm[2]), (string) $request->query('h', ''), $fresh);
            } catch (Throwable $e) {
                report($e);
                $pic = null;
            }
            if (!$pic) {
                return $this->refuse(404, 'ფოტო ვერ მოიძებნა.');
            }

            return response($pic[1], 200, ['Content-Type' => $pic[0], 'Cache-Control' => 'private, max-age=31536000, immutable', 'X-Content-Type-Options' => 'nosniff']);
        }

        $hrT1 = microtime(true);
        try {
            $body = $read ? '' : $request->getContent();
            if (!$read && $workspace) {
                $body = HrMedia::restore($body, $fresh);
            }
            $result = $call($method, $path, $forwardQuery, $headers, $body);
            if ($read && $workspace && $result['status'] === 200) {
                $result['body'] = HrMedia::shrink($result['body']);
                if ($gmLite || $gmPeriod) {
                    $result = $this->gmSlice($result, $gmLite ? now('Asia/Tbilisi')->subMonthNoOverflow()->startOfMonth()->toDateString() : $gmFrom, $gmPeriod ? $gmTo : null);
                }
            }
        } catch (Throwable $e) {
            report($e);
            return $this->refuse(500, 'HR-ის მონაცემების ჩატვირთვა ან შენახვა ვერ მოხერხდა. სცადეთ ხელახლა.');
        }

        // 2026-12-10 ჩატის გამოყოფა, ნაბიჯი 2: ახალი/შეცვლილი ჩატის შეტყობინება იწერება ცალკე ცხრილშიც (hr_chat_messages).
        // ჩატი ისევ HR-ის ფაილიდან მუშაობს; აქ შეცდომა შენახვას არ აჩერებს.
        if (!$read && $workspace && $result['status'] < 400) {
            try {
                $gmEdits = json_decode((string) $body, false);
                if (is_array($gmEdits)) {
                    foreach ($gmEdits as $gmE) {
                        if (!is_array($gmE) || count($gmE) !== 4 || !in_array($gmE[0], ['igmsg', 'chatmsg'], true) || !is_string($gmE[1])) { continue; }
                        $gmR = $gmE[3];
                        if ($gmR === null) { \Illuminate\Support\Facades\DB::table('hr_chat_messages')->where('id', $gmE[1])->delete(); continue; }
                        if (!is_object($gmR)) { continue; }
                        \Illuminate\Support\Facades\DB::table('hr_chat_messages')->updateOrInsert(['id' => $gmE[1]], [
                            'kind' => $gmE[0] === 'igmsg' ? 'ig' : 'conv', 'unit' => $gmR->unit ?? null, 'chat_id' => $gmR->chatId ?? null, 'conv_id' => $gmR->convId ?? null,
                            'by_emp' => $gmR->byEmp ?? null, 'sent_at' => (string) ($gmR->at ?? ''),
                            'payload' => json_encode($gmR, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION),
                        ]);
                    }
                }
            } catch (Throwable $e) {
                report($e);
            }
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
if (is_string($result["body"])) { $result["body"] = preg_replace_callback("#([A-Za-z0-9_.-]+[.](?:js|css))[?]v=[0-9a-f]+#", function ($m) {
            $p = public_path("hr-app/" . $m[1]);
            if (!is_file($p)) { return $m[0]; }
            $v = filemtime($p);
            // original-07.js თვითონ ტვირთავს /gm-hr.js-ს და /gm-hr.css-ს თავისივე ?v= ნომრით. სერვერი სტატიკურ ფაილებს
            // ბრაუზერს 7 დღით ამახსოვრებინებს, ამიტომ ამ ორი ფაილის ცვლილებამაც ეს ნომერი უნდა შეცვალოს —
            // თორემ ბრაუზერი ერთი კვირა ძველ gm-hr.js-ს იყენებს.
            if ($m[1] === "original-07.js") {
                foreach (["gm-hr.js", "gm-hr.css"] as $x) { $t = @filemtime(public_path($x)); if ($t && $t > $v) { $v = $t; } }
            }
            return $m[1] . "?v=" . $v;
        }, $result["body"]); }
        return response($result['body'], $result['status'], $reply);
    }

    // დიდი, თარიღიანი ცხრილები: lite-ში ძველი ჩანაწერები არ მიდის, პერიოდის მოთხოვნაზე — მხოლოდ ესენი.
    private const GM_DATED = ['attendance', 'shifts', 'shiftev', 'avail', 'chkdone', 'audit'];

    private function gmSlice(array $result, string $from, ?string $to): array
    {
        // ობიექტებად წაკითხვა (არა მასივებად): ასე ცარიელი {} ისევ {}-ად ბრუნდება. მასივებად წაკითხვისას ის []-ად იქცეოდა,
        // ბრაუზერი ჩანაწერს სერვერისგან განსხვავებული სახით ინახავდა და მისი შენახვა 409-ით ვარდებოდა
        // („ჩანაწერი სხვა ჩანართში შეიცვალა") — მაგ. შვებულების განაცხადი, რომელზეც კოლეგას ჯერ არ უპასუხია.
        $data = json_decode((string) $result['body'], false);
        if (!is_object($data)) {
            return $result;
        }
        $day = function ($r) {
            if (!is_object($r)) { return ''; }
            $d = $r->date ?? ($r->at ?? '');
            return is_string($d) ? substr($d, 0, 10) : '';
        };
        if ($to === null) {
            foreach (self::GM_DATED as $t) {
                if (!isset($data->$t) || !is_array($data->$t)) { continue; }
                $data->$t = array_values(array_filter($data->$t, function ($r) use ($day, $from) { $d = $day($r); return $d === '' || $d >= $from; }));
            }
            $out = $data;
        } else {
            $out = new \stdClass();
            foreach (self::GM_DATED as $t) {
                $out->$t = array_values(array_filter(is_array($data->$t ?? null) ? $data->$t : [], function ($r) use ($day, $from, $to) { $d = $day($r); return $d !== '' && $d >= $from && $d <= $to; }));
            }
        }
        $encoded = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);
        if (!is_string($encoded)) {
            return $result;
        }
        $result['body'] = $encoded;
        $result['headers']['X-GM-Window'] = $from;
        return $result;
    }

    private function refuse(int $status, string $message): Response
    {
        return response($message, $status, ['Content-Type' => 'text/plain; charset=utf-8', 'Cache-Control' => 'private, no-store']);
    }
}
