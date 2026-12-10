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
        $fresh = function () use ($call, $user): string {
            $r = $call('GET', '/api/simulation/workspace', '', ['accept' => 'application/json'], '');

            return $r['status'] === 200 ? $this->gmChatMerge((string) $r['body'], (string) HrDirectory::employeeId($user)) : '';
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
                // სისწრაფე (2026-12-10): მსუბუქ და პერიოდის პასუხში ჩატის დამატება ხდება gmSlice-ის შიგნით (ერთი წაკითხვით),
                // ფოტოების შემოკლება კი უკვე შემცირებულ პასუხზე.
                if ($gmLite || $gmPeriod) {
                    $result = $this->gmSlice($result, (string) HrDirectory::employeeId($user), $gmLite ? now('Asia/Tbilisi')->subMonthNoOverflow()->startOfMonth()->toDateString() : $gmFrom, $gmPeriod ? $gmTo : null);
                    $result['body'] = HrMedia::shrink((string) $result['body']);
                } else {
                    $result['body'] = HrMedia::shrink($this->gmChatMerge((string) $result['body'], (string) HrDirectory::employeeId($user)));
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
                    $gmIds = [];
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
                        $gmIds[] = $gmE[1];
                    }
                    // ნაბიჯი 3: ცხრილში შენახული შეტყობინება HR-ის ფაილიდან გადის (ჩამრთველი: storage/app/hr/chat-split.on).
                    if ($gmIds && is_file(config('hr.data_dir') . '/chat-split.on')) {
                        $gmLine = '(' . escapeshellarg((string) config('hr.node_binary')) . ' ' . escapeshellarg(base_path('hr-engine/chat-sweep.mjs')) . ' '
                            . escapeshellarg(config('hr.data_dir') . '/bucket') . ' ' . escapeshellarg(base64_encode((string) json_encode($gmIds))) . ' </dev/null >/dev/null 2>&1 &)';
                        $gmP = @proc_open(['sh', '-c', $gmLine], [0 => ['file', '/dev/null', 'r'], 1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $gmPipes, base_path());
                        if (is_resource($gmP)) { proc_close($gmP); }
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

    private function gmSlice(array $result, string $employeeId, string $from, ?string $to): array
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
            try { $this->gmChatMergeData($data, $employeeId); } catch (Throwable $e) { report($e); }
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
            // HR-ის გაყოფა (2026-12-10): ძველი თვეების ჩანაწერები ცალკე ცხრილშია (hr_archive_rows) და აქ ემატება იმავე წვდომის წესით.
            try {
                $this->gmArchive($out, $data, $employeeId, $from, $to);
            } catch (Throwable $e) {
                report($e);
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

    // ჩატის გამოყოფა: ცხრილში შენახული შეტყობინებები ემატება ძრავის პასუხს იმავე წვდომის წესით, რაც ძრავას აქვს
    // (შიდა ჯგუფი: ადმინი/მენეჯერი — ყველა ობიექტი, თანამშრომელი — მხოლოდ საკუთარი; მიმოწერა: მხოლოდ ხილული საუბრები).
    private function gmChatMerge(string $body, string $employeeId): string
    {
        try {
            if ($body === '' || $employeeId === '' || !\Illuminate\Support\Facades\DB::table('hr_chat_messages')->exists()) {
                return $body;
            }
            $data = json_decode($body, false);
            if (!is_object($data) || !$this->gmChatMergeData($data, $employeeId)) {
                return $body;
            }
            $out = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);

            return is_string($out) ? $out : $body;
        } catch (Throwable $e) {
            report($e);

            return $body;
        }
    }

    // აბრუნებს დამატებული შეტყობინებების რაოდენობას; $data იცვლება ადგილზე.
    private function gmChatMergeData(\stdClass $data, string $employeeId): int
    {
        if ($employeeId === '' || !is_array($data->users ?? null) || !is_array($data->employees ?? null)) {
            return 0;
        }
        $me = null;
        foreach ($data->users as $u) { if (is_object($u) && ($u->employeeId ?? null) === $employeeId && ($u->active ?? true) !== false) { $me = $u; break; } }
        if (!$me) { return 0; }
        $unit = null;
        foreach ($data->employees as $e) { if (is_object($e) && ($e->id ?? null) === $employeeId) { $unit = $e->unitId ?? null; break; } }
        $convs = [];
        foreach ((is_array($data->chatconv ?? null) ? $data->chatconv : []) as $c) { if (is_object($c) && isset($c->id)) { $convs[] = (string) $c->id; } }
        $rows = \Illuminate\Support\Facades\DB::table('hr_chat_messages')->where(function ($q) use ($me, $unit, $convs) {
            $q->where(function ($a) use ($me, $unit) {
                $a->where('kind', 'ig');
                if (($me->role ?? 'employee') === 'employee') { $a->where('unit', (string) $unit)->whereNotNull('unit'); }
            });
            if ($convs) { $q->orWhere(function ($b) use ($convs) { $b->where('kind', 'conv')->whereIn('conv_id', $convs); }); }
        })->orderBy('sent_at')->get(['id', 'kind', 'payload']);
        if (!count($rows)) { return 0; }
        $have = [];
        foreach (['igmsg', 'chatmsg'] as $t) {
            if (!is_array($data->$t ?? null)) { $data->$t = []; }
            foreach ($data->$t as $r) { if (is_object($r) && isset($r->id)) { $have[(string) $r->id] = true; } }
        }
        $added = 0;
        foreach ($rows as $row) {
            if (isset($have[$row->id])) { continue; }
            $obj = json_decode((string) $row->payload, false);
            if (!is_object($obj)) { continue; }
            if ($row->kind === 'ig') { $data->igmsg[] = $obj; } else { $data->chatmsg[] = $obj; }
            $added++;
        }

        return $added;
    }

    // ძრავის წესების ასლი (simulation-access.mjs: simulationVisible): ადმინი — ყველაფერი; მენეჯერი — საკუთარი და გუნდის;
    // თანამშრომელი — საკუთარი, გრაფიკში დამატებით საკუთარი ობიექტის კოლეგები. სხვა (მორგებული) როლი — როგორც თანამშრომელი.
    private function gmArchive(\stdClass $out, \stdClass $view, string $me, string $from, string $to): void
    {
        if ($me === '' || !is_array($view->users ?? null) || !is_array($view->employees ?? null)) { return; }
        $user = null;
        foreach ($view->users as $u) { if (is_object($u) && ($u->employeeId ?? null) === $me && ($u->active ?? true) !== false) { $user = $u; break; } }
        if (!$user) { return; }
        $rows = \Illuminate\Support\Facades\DB::table('hr_archive_rows')->whereIn('tbl', self::GM_DATED)->whereBetween('day', [$from, $to])->orderBy('day')->get(['tbl', 'id', 'emp', 'unit', 'by_emp', 'payload']);
        if (!count($rows)) { return; }
        $role = (string) ($user->role ?? 'employee');
        $admin = $role === 'admin'; $can = $role === 'manager';
        $myUnit = null; $team = []; $mates = []; $teamUnits = [];
        foreach ($view->employees as $e) { if (is_object($e) && ($e->id ?? null) === $me) { $myUnit = $e->unitId ?? null; } }
        foreach ($view->employees as $e) {
            if (!is_object($e) || !isset($e->id)) { continue; }
            if ($can && ($e->managerId ?? null) === $me) { $team[$e->id] = true; if (isset($e->unitId)) { $teamUnits[$e->unitId] = true; } }
            if ($myUnit !== null && $myUnit !== '' && ($e->unitId ?? null) === $myUnit) { $mates[$e->id] = true; }
        }
        $have = [];
        foreach (self::GM_DATED as $t) { foreach ($out->$t as $r) { if (is_object($r) && isset($r->id)) { $have[$t . '|' . $r->id] = true; } } }
        foreach ($rows as $row) {
            if (isset($have[$row->tbl . '|' . $row->id])) { continue; }
            $ok = $admin;
            if (!$ok) {
                if ($row->tbl === 'audit') { $ok = $row->by_emp === $me || isset($team[(string) $row->by_emp]); }
                else {
                    $ok = $row->emp === $me || isset($team[(string) $row->emp]);
                    if (!$ok && $row->tbl === 'shifts') { $ok = ($myUnit !== null && $myUnit !== '' && $row->unit === $myUnit) || isset($teamUnits[(string) $row->unit]) || isset($mates[(string) $row->emp]); }
                }
            }
            if (!$ok) { continue; }
            $obj = json_decode((string) $row->payload, false);
            if (is_object($obj)) { $out->{$row->tbl}[] = $obj; }
        }
    }

    private function refuse(int $status, string $message): Response
    {
        return response($message, $status, ['Content-Type' => 'text/plain; charset=utf-8', 'Cache-Control' => 'private, no-store']);
    }
}
