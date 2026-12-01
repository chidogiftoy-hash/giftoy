<?php

namespace App\Services\Cash;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;
use Throwable;

/**
 * სალაროს ბიზნეს-ლოგიკა (Cash v44) მუშაობს უცვლელად Node-ში (cash-engine/run.mjs).
 * ეს კლასი ინახავს ledger-ს ბაზაში, ამოწმებს ვერსიას ერთდროული ჩაწერებისას
 * და გადასცემს მოთხოვნას ძრავას.
 */
class CashEngine
{
    // ყველა ჩაწერა რიგდება ledger-ის ვერსიით; ერთდროული ჩაწერისას მოთხოვნა თავიდან სრულდება.
    private const ATTEMPTS = 8;

    /**
     * @return array{status:int, contentType:string, body:string}
     */
    /** ბოლო მოთხოვნის დროები მილიწამებში (ნელი მოთხოვნის მიზეზის საპოვნელად): tables, read, node, save, runs, ledgerKb. */
    public array $timing = [];

    private function clock(string $key, float $from): void
    {
        $this->timing[$key] = round(($this->timing[$key] ?? 0) + (microtime(true) - $from) * 1000, 1);
    }

    public function handle(string $method, string $path, string $body, array $actor, array $directory): array
    {
        $this->timing = [];
        $dataDir = $this->dataDir();
        $t = microtime(true);
        $this->prepareTables($dataDir);
        $this->clock('tables', $t);
        try {
            return $this->serve($method, $path, $body, $actor, $directory, $dataDir);
        } catch (\Illuminate\Database\QueryException $e) {
            // დამახსოვრებული ცხრილები აღარ შეესაბამება ბაზას (მაგ. ბაზა შეიცვალა): ვამოწმებთ თავიდან და ვიმეორებთ ერთხელ.
            @unlink($this->tablesFile($dataDir));
            $this->prepareTables($dataDir);
            return $this->serve($method, $path, $body, $actor, $directory, $dataDir);
        }
    }

    private function dataDir(): string
    {
        $dataDir = (string) config('cash.data_dir');
        if (!is_dir($dataDir) && !@mkdir($dataDir, 0775, true) && !is_dir($dataDir)) {
            throw new RuntimeException('Cash storage directory is not writable: ' . $dataDir);
        }
        return $dataDir;
    }

    private function tablesFile(string $dataDir): string
    {
        return rtrim($dataDir, '/') . '/tables.json';
    }

    /**
     * ცხრილების შემოწმება (information_schema) დიდ ბაზაზე ძვირია, ამიტომ ყოველ მოთხოვნაზე აღარ კეთდება:
     * ერთხელ შემოწმებული სახელები ინახება ფაილში და შემდეგ პირდაპირ გამოიყენება.
     */
    private function prepareTables(string $dataDir): void
    {
        $file = $this->tablesFile($dataDir);
        $key = (string) config('database.default') . ':' . (string) DB::connection()->getDatabaseName();
        $kept = is_file($file) ? json_decode((string) @file_get_contents($file), true) : null;
        if (is_array($kept) && ($kept['key'] ?? '') === $key && !empty($kept['events']) && !empty($kept['archive'])) {
            $this->events = (string) $kept['events'];
            $this->archive = (string) $kept['archive'];
            return;
        }
        $this->ensureTables();
        DB::table('cash_ledgers')->insertOrIgnore(['id' => 1, 'revision' => 0, 'ledger' => null]);
        @file_put_contents($file, json_encode(['key' => $key, 'events' => $this->events, 'archive' => $this->archive]), LOCK_EX);
    }

    private function serve(string $method, string $path, string $body, array $actor, array $directory, string $dataDir): array
    {

        [$events, $auditPaged] = $this->historyFor($method, $path, $body);

        for ($attempt = 0; $attempt < self::ATTEMPTS; $attempt++) {
            $t = microtime(true);
            $head = DB::table('cash_ledgers')->where('id', 1)->first(['revision', 'ledger']);
            if ($head === null) {
                DB::table('cash_ledgers')->insertOrIgnore(['id' => 1, 'revision' => 0, 'ledger' => null]);
                $head = DB::table('cash_ledgers')->where('id', 1)->first(['revision', 'ledger']);
            }
            $this->clock('read', $t);
            $this->timing['ledgerKb'] = (int) round(strlen((string) $head->ledger) / 1024);
            $out = $this->answer([
                'method' => $method, 'path' => $path, 'body' => $body, 'actor' => $actor,
                'directory' => $directory, 'ledger' => $head->ledger, 'dataDir' => $dataDir,
            ], $events, $auditPaged);

            if (empty($out['dirty'])) {
                // წარუმატებელი მოთხოვნის დროს ატვირთული ფაილები ledger-ში არ მოხვდა.
                $this->forget($dataDir, $out['staged'] ?? []);
                return $this->response($out);
            }

            // ledger, ისტორიის ახალი სტრიქონები და არქივი ერთად იწერება ან საერთოდ არ იწერება.
            $t = microtime(true);
            $saved = DB::transaction(function () use ($head, $out) {
                $changed = DB::table('cash_ledgers')
                    ->where('id', 1)->where('revision', $head->revision)
                    ->update(['ledger' => $out['ledger'], 'revision' => $head->revision + 1, 'updated_at' => now()]);
                if ($changed !== 1) {
                    return false;
                }
                foreach (array_chunk($out['events'] ?? [], 40) as $rows) {
                    DB::table($this->events)->insertOrIgnore(array_map(fn ($row) => [
                        'event_id' => (string) $row['id'], 'shift_id' => $row['shift'] ?? null,
                        'day' => (string) ($row['day'] ?? ''), 'at' => (string) ($row['at'] ?? ''), 'payload' => (string) $row['payload'],
                    ], $rows));
                }
                foreach (array_chunk($out['archivePut'] ?? [], 20) as $rows) {
                    DB::table($this->archive)->upsert(array_map(fn ($row) => [
                        'shift_id' => (string) $row['id'], 'branch_id' => (string) ($row['branch'] ?? ''), 'employee_id' => (string) ($row['employee'] ?? ''),
                        'day' => (string) ($row['day'] ?? ''), 'photo_ids' => (string) ($row['photos'] ?? ''), 'payload' => (string) $row['payload'],
                    ], $rows), ['shift_id'], ['branch_id', 'employee_id', 'day', 'photo_ids', 'payload']);
                }
                if (!empty($out['archiveDelete'])) {
                    DB::table($this->archive)->whereIn('shift_id', $out['archiveDelete'])->delete();
                }
                return true;
            });

            $this->clock('save', $t);
            if ($saved) {
                $this->forget($dataDir, $out['retired'] ?? []);
                return $this->response($out);
            }
            // სხვა მოთხოვნამ ledger ამ დროს შეცვალა: დროებითი ფაილები ვშლით და ცოტა ხანში ვიმეორებთ.
            $this->forget($dataDir, $out['staged'] ?? []);
            usleep(random_int(5, 40) * 1000 * ($attempt + 1));
        }

        return ['status' => 409, 'contentType' => 'application/json',
            'body' => json_encode(['error' => 'სალარო ამავე დროს შეიცვალა. სცადეთ ხელახლა.'], JSON_UNESCAPED_UNICODE)];
    }

    /**
     * ისტორიის სტრიქონები, რომლებიც ამ მოთხოვნას სჭირდება: ერთი სმენის ისტორია ან ისტორიის გვერდი.
     * @return array{0: array<int, mixed>, 1: bool}
     */
    private function historyFor(string $method, string $path, string $body): array
    {
        $query = [];
        parse_str((string) parse_url($path, PHP_URL_QUERY), $query);
        $route = (string) parse_url($path, PHP_URL_PATH);
        // სტრიქონები ძრავას გადაეცემა ისე, როგორც ბაზაშია (JSON ტექსტად) — PHP-ში არ იშლება, რომ მეხსიერება არ დაიხარჯოს.
        $decode = fn ($rows) => array_values($rows->all());

        if ($route === '/api/control/audit') {
            $month = preg_match('/^20\d{2}-\d{2}$/', (string) ($query['month'] ?? '')) ? $query['month'] : now('Asia/Tbilisi')->format('Y-m');
            $page = max(0, (int) ($query['page'] ?? 0));
            $rows = DB::table($this->events)->where('day', 'like', $month . '-%')
                ->orderByDesc('at')->orderByDesc('id')->offset($page * 50)->limit(51)->pluck('payload');
            return [$decode($rows), true];
        }

        // ერთი სმენის ისტორია სჭირდება მხოლოდ ჩანაწერის გახსნას (მენეჯერი) და ჩარიცხვის დასრულებას; სხვა მოთხოვნები მას არ კითხულობს.
        $id = null;
        if ($method === 'GET' && $route === '/api/control/shift') {
            $id = $query['id'] ?? null;
        } elseif ($method === 'POST' && $route === '/api/employee/deposit') {
            $data = json_decode($body, true);
            $id = is_array($data) ? ($data['id'] ?? null) : null;
        }
        if (!is_string($id) || $id === '' || strlen($id) > 120) {
            return [[], false];
        }
        return [$decode(DB::table($this->events)->where('shift_id', $id)->orderBy('id')->pluck('payload')), false];
    }

    /** ძრავა ამბობს, არქივიდან რა სჭირდება; ვაწვდით და ვუშვებთ თავიდან. */
    private function answer(array $input, array $events, bool $auditPaged): array
    {
        $loaded = ['ids' => [], 'ranges' => [], 'photos' => [], 'all' => false];
        $archived = [];
        $take = function ($rows) use (&$archived) {
            foreach ($rows as $row) {
                $archived[$row->shift_id] = $row->payload;
            }
        };
        for ($round = 0; $round < 6; $round++) {
            $out = $this->run($input + ['events' => $events, 'archived' => array_values($archived), 'loaded' => $loaded, 'auditPaged' => $auditPaged]);
            if (empty($out['need'])) {
                return $out;
            }
            $need = $out['need'];
            if (!empty($need['all'])) {
                $loaded['all'] = true;
                $auditPaged = false;
                $take(DB::table($this->archive)->get(['shift_id', 'payload']));
                $events = DB::table($this->events)->orderBy('id')->pluck('payload')->all();
            }
            if (!empty($need['ids'])) {
                $ids = array_values(array_filter((array) $need['ids'], 'is_string'));
                $loaded['ids'] = array_merge($loaded['ids'], $ids);
                $take(DB::table($this->archive)->whereIn('shift_id', $ids)->get(['shift_id', 'payload']));
            }
            if (!empty($need['range']) && is_array($need['range']) && count($need['range']) === 2) {
                $loaded['ranges'][] = $need['range'];
                $take(DB::table($this->archive)->whereBetween('day', [(string) $need['range'][0], (string) $need['range'][1]])->get(['shift_id', 'payload']));
            }
            if (!empty($need['photo']) && is_string($need['photo'])) {
                $loaded['photos'][] = $need['photo'];
                $take(DB::table($this->archive)->where('photo_ids', 'like', '%' . addcslashes($need['photo'], '%_\\') . '%')->get(['shift_id', 'payload']));
            }
        }
        throw new RuntimeException('Cash engine kept asking for archived rows.');
    }

    // ---- ერთი საწყობის ჩანაწერები: წაშლა ასლის შენახვით და ასლიდან დაბრუნება -------------------------------
    // მხოლოდ სერვერის ბრძანებიდან (php artisan cash:delete-warehouse); გვერდიდან ამ ნაწილამდე გზა არ არის.
    // ledger-ს ცვლის ძრავა (run.mjs → maintain), აქ კი იშლება ისტორიის და არქივის სტრიქონები და გადადის ფოტოები.

    private const ARCHIVE_COLUMNS = ['shift_id', 'branch_id', 'employee_id', 'day', 'photo_ids', 'payload'];

    private const EVENT_COLUMNS = ['event_id', 'shift_id', 'day', 'at', 'payload'];

    /** საწყობები და რამდენი სმენა აქვს თითოს (ბოლო სმენები + არქივი). */
    public function warehouses(): array
    {
        $dataDir = $this->dataDir();
        $this->prepareTables($dataDir);
        $head = DB::table('cash_ledgers')->where('id', 1)->first(['ledger']);
        $old = DB::table($this->archive)->selectRaw('branch_id, count(*) as n')->groupBy('branch_id')->pluck('n', 'branch_id');
        return array_map(fn ($row) => ['id' => $row['id'], 'name' => $row['name'], 'shifts' => $row['shifts'] + (int) ($old[$row['id']] ?? 0)],
            $this->maintain(['op' => 'list'], $head?->ledger)['branches']);
    }

    /** შენახული ასლები (საქაღალდის სახელი => info.json), ახლიდან ძველისკენ. */
    public function warehouseCopies(): array
    {
        $copies = [];
        foreach (glob($this->dataDir() . '/deleted/*/info.json') ?: [] as $file) {
            $info = json_decode((string) @file_get_contents($file), true);
            if (is_array($info)) {
                $copies[basename(dirname($file))] = $info;
            }
        }
        krsort($copies);
        return $copies;
    }

    /**
     * ერთი საწყობის ყველა სმენა, მათი ისტორია და ფოტოები.
     * $apply = false: მხოლოდ ითვლის, რა წაიშლებოდა. $apply = true: ჯერ ინახავს ასლს, შემდეგ შლის.
     */
    public function removeWarehouse(string $branchId, bool $apply): array
    {
        $dataDir = $this->dataDir();
        $this->prepareTables($dataDir);
        for ($attempt = 0; $attempt < self::ATTEMPTS; $attempt++) {
            $head = DB::table('cash_ledgers')->where('id', 1)->first(['revision', 'ledger']);
            $archived = DB::table($this->archive)->where('branch_id', $branchId)->orderBy('day')->get(self::ARCHIVE_COLUMNS);
            $out = $this->maintain(['op' => 'remove', 'branchId' => $branchId], $head?->ledger, $archived->pluck('payload')->all());
            $ids = array_chunk($out['shiftIds'], 200);
            $summary = $out['summary'];
            $summary['history'] = array_sum(array_map(fn ($chunk) => DB::table($this->events)->whereIn('shift_id', $chunk)->count(), $ids));
            if (!$apply || !$out['shiftIds']) {
                return ['branch' => $out['branch'], 'summary' => $summary, 'folder' => null];
            }

            // 1. ასლი: ყველაფერი, რაც წაიშლება, ჯერ ფაილებში იწერება.
            $folder = $stamp = now('Asia/Tbilisi')->format('Y-m-d_His') . '_' . preg_replace('/[^A-Za-z0-9_-]/', '', $branchId);
            for ($n = 2; is_dir($dataDir . '/deleted/' . $folder); $n++) {
                $folder = $stamp . '-' . $n;   // იმავე წამში მეორე ასლი
            }
            $dir = $dataDir . '/deleted/' . $folder;
            if (!@mkdir($dir . '/photos', 0775, true)) {
                throw new RuntimeException('ასლის საქაღალდე ვერ შეიქმნა: ' . $dir);
            }
            $info = ['branch' => $out['branch'], 'summary' => $summary, 'revision' => (int) $head->revision, 'preparedAt' => now()->toIso8601String()];
            $this->put($dir . '/ledger-before.json', (string) $head->ledger);
            $this->put($dir . '/ledger-part.json', (string) $out['part']);
            $this->lines($dir . '/archive.jsonl', $archived->whereIn('shift_id', $out['shiftIds'])->map(fn ($row) => (array) $row));
            $this->lines($dir . '/events.jsonl', (function () use ($ids) {
                foreach ($ids as $chunk) {
                    yield from DB::table($this->events)->whereIn('shift_id', $chunk)->orderBy('id')->cursor()->map(fn ($row) => array_intersect_key((array) $row, array_flip(self::EVENT_COLUMNS)));
                }
            })());
            $this->put($dir . '/info.json', json_encode($info, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

            // 2. წაშლა: ledger, არქივი და ისტორია ერთად, ან საერთოდ არაფერი.
            $saved = DB::transaction(function () use ($head, $out, $ids) {
                $changed = DB::table('cash_ledgers')->where('id', 1)->where('revision', $head->revision)
                    ->update(['ledger' => $out['ledger'], 'revision' => $head->revision + 1, 'updated_at' => now()]);
                if ($changed !== 1) {
                    return false;
                }
                foreach ($ids as $chunk) {
                    DB::table($this->archive)->whereIn('shift_id', $chunk)->delete();
                    DB::table($this->events)->whereIn('shift_id', $chunk)->delete();
                }
                return true;
            });
            if (!$saved) {
                // ამასობაში სალარო შეიცვალა: ეს ასლი აღარ ვარგა, თავიდან ვიწყებთ.
                array_map('unlink', glob($dir . '/*.json*') ?: []);
                @rmdir($dir . '/photos');
                @rmdir($dir);
                usleep(random_int(5, 40) * 1000 * ($attempt + 1));
                continue;
            }

            // 3. ფოტოები აღარაფერს ეკუთვნის: გადადის ასლში (არ იშლება).
            $moved = $this->movePhotos($dataDir . '/photos', $dir . '/photos', $out['files']);
            $this->put($dir . '/info.json', json_encode($info + ['deletedAt' => now()->toIso8601String(), 'photosMoved' => $moved], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
            $left = count(array_filter($out['files'], fn ($name) => is_file($dataDir . '/photos/' . $name)));
            return ['branch' => $out['branch'], 'summary' => $summary, 'folder' => $folder, 'photosLeft' => $left];
        }
        throw new \DomainException('სალარო ამ დროს სულ იცვლებოდა და წაშლა ვერ მოხერხდა. არაფერი წაშლილა. სცადეთ ხელახლა.');
    }

    /** removeWarehouse()-ის შენახული ასლის დაბრუნება სალაროში. */
    public function restoreWarehouse(string $folder): array
    {
        $dataDir = $this->dataDir();
        $this->prepareTables($dataDir);
        $dir = $dataDir . '/deleted/' . $folder;
        $info = preg_match('/^[A-Za-z0-9_-]+$/', $folder) ? json_decode((string) @file_get_contents($dir . '/info.json'), true) : null;
        if (!is_array($info) || !is_file($dir . '/ledger-part.json')) {
            throw new \DomainException('ასეთი ასლი ვერ მოიძებნა.');
        }
        if (isset($info['restoredAt'])) {
            throw new \DomainException('ეს ასლი უკვე დაბრუნებულია. თუ ჩანაწერები მას შემდეგ ხელახლა წაიშალა, გამოიყენეთ უფრო ახალი ასლი.');
        }
        $branchId = (string) $info['branch']['id'];
        for ($attempt = 0; $attempt < self::ATTEMPTS; $attempt++) {
            $head = DB::table('cash_ledgers')->where('id', 1)->first(['revision', 'ledger']);
            if (DB::table($this->archive)->where('branch_id', $branchId)->exists()) {
                throw new \DomainException('ამ საწყობში წაშლის შემდეგ უკვე გაიხსნა ახალი სალარო. ძველი ჩანაწერები მათ ვეღარ შეერწყმება, ამიტომ არაფერი დაბრუნებულა.');
            }
            $out = $this->maintain(['op' => 'restore', 'branchId' => $branchId, 'part' => (string) file_get_contents($dir . '/ledger-part.json')], $head?->ledger);
            $saved = DB::transaction(function () use ($head, $out, $dir) {
                $changed = DB::table('cash_ledgers')->where('id', 1)->where('revision', $head->revision)
                    ->update(['ledger' => $out['ledger'], 'revision' => $head->revision + 1, 'updated_at' => now()]);
                if ($changed !== 1) {
                    return false;
                }
                foreach ([[$this->archive, 'archive.jsonl', 20], [$this->events, 'events.jsonl', 40]] as [$table, $file, $size]) {
                    $rows = [];
                    $lines = fopen($dir . '/' . $file, 'rb');
                    while ($lines !== false && ($line = fgets($lines)) !== false) {
                        $rows[] = json_decode($line, true, 512, JSON_THROW_ON_ERROR);
                        if (count($rows) === $size) {
                            DB::table($table)->insertOrIgnore($rows);
                            $rows = [];
                        }
                    }
                    if ($lines === false || !feof($lines)) {
                        throw new RuntimeException('ასლის წაკითხვა ვერ მოხერხდა: ' . $file);
                    }
                    fclose($lines);
                    if ($rows) {
                        DB::table($table)->insertOrIgnore($rows);
                    }
                }
                return true;
            });
            if (!$saved) {
                usleep(random_int(5, 40) * 1000 * ($attempt + 1));
                continue;
            }
            $names = array_map('basename', array_filter(glob($dir . '/photos/*') ?: [], fn ($file) => !str_ends_with($file, '.json')));
            $moved = $this->movePhotos($dir . '/photos', $dataDir . '/photos', $names);
            $this->put($dir . '/info.json', json_encode($info + ['restoredAt' => now()->toIso8601String()], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
            return ['branch' => $out['branch'], 'shifts' => (int) $info['summary']['shifts'], 'photos' => $moved];
        }
        throw new \DomainException('სალარო ამ დროს სულ იცვლებოდა და დაბრუნება ვერ მოხერხდა. არაფერი შეცვლილა. სცადეთ ხელახლა.');
    }

    /** ძრავის უარი (მაგ. საწყობი ვერ მოიძებნა) ბრძანებამდე მიდის ჩვეულებრივი შეტყობინებით. */
    private function maintain(array $task, ?string $ledger, array $archived = []): array
    {
        $out = $this->spawn(['maintenance' => $task, 'ledger' => $ledger, 'archived' => $archived]);
        if (isset($out['error'])) {
            throw new \DomainException((string) $out['error']);
        }
        return $out;
    }

    private function put(string $file, string $text): void
    {
        if (file_put_contents($file, $text, LOCK_EX) !== strlen($text)) {
            throw new RuntimeException('ასლი ვერ ჩაიწერა: ' . $file);
        }
    }

    /** თითო სტრიქონი ცალკე ხაზზე (JSON), რომ დიდი ისტორია მეხსიერებაში არ დაგროვდეს. */
    private function lines(string $file, iterable $rows): void
    {
        $handle = fopen($file, 'wb');
        foreach ($rows as $row) {
            $line = json_encode($row, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR) . "\n";
            if ($handle === false || fwrite($handle, $line) !== strlen($line)) {
                throw new RuntimeException('ასლი ვერ ჩაიწერა: ' . $file);
            }
        }
        if ($handle === false || !fclose($handle)) {
            throw new RuntimeException('ასლი ვერ ჩაიწერა: ' . $file);
        }
    }

    /** ფოტოს ფაილები (UUID სახელი და მისი .json) ერთი საქაღალდიდან მეორეში; აბრუნებს გადატანილი ფოტოების რაოდენობას. */
    private function movePhotos(string $from, string $to, array $names): int
    {
        $moved = 0;
        if ($names && !is_dir($to) && !@mkdir($to, 0775, true) && !is_dir($to)) {
            throw new RuntimeException('ფოტოების საქაღალდე ვერ შეიქმნა: ' . $to);
        }
        foreach ($names as $name) {
            if (!is_string($name) || !preg_match('/^[a-f0-9-]{36}$/', $name) || !is_file($from . '/' . $name) || file_exists($to . '/' . $name)) {
                continue;
            }
            if (@rename($from . '/' . $name, $to . '/' . $name)) {
                $moved++;
                @rename($from . '/' . $name . '.json', $to . '/' . $name . '.json');
            }
        }
        return $moved;
    }

    /** ისტორიის და არქივის ცხრილის სახელები; იხ. ensureTables(). */
    private string $events = 'cash_events';

    private string $archive = 'cash_shift_archive';

    /**
     * ცხრილები თავისით იქმნება — ხელით ჩარევა საჭირო არ არის.
     *
     * საიტის ბაზაში შეიძლება უკვე არსებობდეს სხვა პროგრამის ცხრილი იმავე სახელით (giftoy.ge-ზე `cash_events` ასეთია).
     * სხვის ცხრილს სალარო არ ეხება: თუ `cash_events` / `cash_shift_archive` ჩვენი სვეტებით არ არის, გამოიყენება
     * ცალკე ცხრილები `cash_engine_events` / `cash_engine_archive`.
     */
    private function ensureTables(): void
    {
        $this->events = $this->ownTable('cash_events', ['event_id', 'shift_id', 'day', 'at', 'payload'], 'cash_engine_events');
        $this->archive = $this->ownTable('cash_shift_archive', ['shift_id', 'branch_id', 'employee_id', 'day', 'photo_ids', 'payload'], 'cash_engine_archive');
        try {
            if (!Schema::hasTable('cash_ledgers')) {
                Schema::create('cash_ledgers', function (Blueprint $table) {
                    $table->unsignedTinyInteger('id')->primary();
                    $table->unsignedBigInteger('revision')->default(0);
                    $table->longText('ledger')->nullable();
                    $table->timestamp('updated_at')->nullable();
                });
            }
            if (!Schema::hasTable($this->events)) {
                Schema::create($this->events, function (Blueprint $table) {
                    $table->bigIncrements('id');
                    $table->string('event_id', 120)->unique();
                    $table->string('shift_id', 120)->nullable()->index();
                    $table->string('day', 10)->default('')->index();
                    $table->string('at', 40)->default('');
                    $table->longText('payload');
                });
            }
            if (!Schema::hasTable($this->archive)) {
                Schema::create($this->archive, function (Blueprint $table) {
                    $table->string('shift_id', 120)->primary();
                    $table->string('branch_id', 120)->default('')->index();
                    $table->string('employee_id', 120)->default('')->index();
                    $table->string('day', 10)->default('')->index();
                    $table->text('photo_ids')->nullable();
                    $table->longText('payload');
                });
            }
        } catch (Throwable $e) {
            // ორი მოთხოვნა ერთდროულად: მეორემ უკვე შექმნა.
            if (!Schema::hasTable($this->events) || !Schema::hasTable($this->archive) || !Schema::hasTable('cash_ledgers')) {
                throw $e;
            }
        }
    }

    /** ჩვეულებრივი სახელი, თუ ცხრილი არ არსებობს ან ჩვენია; სხვისი ცხრილის შემთხვევაში — სათადარიგო სახელი. */
    private function ownTable(string $name, array $columns, string $fallback): string
    {
        if (Schema::hasTable($fallback)) {
            return $fallback;
        }
        return !Schema::hasTable($name) || Schema::hasColumns($name, $columns) ? $name : $fallback;
    }

    private function run(array $input): array
    {
        $t = microtime(true);
        try {
            return $this->spawn($input);
        } finally {
            $this->clock('node', $t);
            $this->timing['runs'] = ($this->timing['runs'] ?? 0) + 1;
        }
    }

    private function spawn(array $input): array
    {
        $process = proc_open(
            [config('cash.node_binary'), config('cash.engine_script')],
            [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']],
            $pipes,
            base_path(),
            ['PATH' => getenv('PATH') ?: '/usr/local/bin:/usr/bin:/bin', 'HOME' => sys_get_temp_dir()]
        );
        if (!is_resource($process)) {
            throw new RuntimeException('Cash engine could not be started (is Node.js installed?).');
        }

        // stdin/stdout ერთდროულად, რომ დიდმა ledger-მა pipe არ დაბლოკოს.
        stream_set_blocking($pipes[0], false);
        stream_set_blocking($pipes[1], false);
        stream_set_blocking($pipes[2], false);
        $payload = json_encode($input, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
        $written = 0;
        $length = strlen($payload);
        $stdout = $stderr = '';
        $deadline = time() + (int) config('cash.engine_timeout');

        while (true) {
            $read = array_filter([$pipes[1] ?? null, $pipes[2] ?? null]);
            $write = $written < $length && isset($pipes[0]) ? [$pipes[0]] : [];
            if (!$read && !$write) {
                break;
            }
            $except = null;
            if (@stream_select($read, $write, $except, 1) === false) {
                break;
            }
            foreach ($write as $_) {
                $n = @fwrite($pipes[0], substr($payload, $written, 65536));
                if ($n === false || $n === 0) {
                    continue;
                }
                $written += $n;
                if ($written >= $length) {
                    fclose($pipes[0]);
                    unset($pipes[0]);
                }
            }
            foreach ($read as $stream) {
                $chunk = fread($stream, 65536);
                if ($stream === $pipes[1]) {
                    $stdout .= $chunk;
                } else {
                    $stderr .= $chunk;
                    \Illuminate\Support\Facades\Log::warning("Cash engine stderr: " . substr($chunk, 0, 1500));
                }
            }
            if (feof($pipes[1]) && feof($pipes[2])) {
                break;
            }
            if (time() > $deadline) {
                proc_terminate($process, 9);
                throw new RuntimeException('Cash engine timed out.');
            }
        }
        foreach ($pipes as $pipe) {
            if (is_resource($pipe)) {
                fclose($pipe);
            }
        }
        $code = proc_close($process);

        $out = json_decode($stdout, true);
        if ($code !== 0 || !is_array($out)) {
            throw new RuntimeException('Cash engine failed (exit ' . $code . '): ' . substr($stderr ?: $stdout, 0, 500));
        }
        return $out;
    }

    private function response(array $out): array
    {
        $body = $out['body'] ?? base64_decode($out['bodyBase64'] ?? '', true) ?: '';
        return ['status' => (int) $out['status'], 'contentType' => (string) ($out['contentType'] ?? 'application/json'), 'body' => $body];
    }

    private function forget(string $dataDir, array $names): void
    {
        foreach ($names as $name) {
            // ძრავა მხოლოდ UUID სახელებს ქმნის; სხვა არაფერს ვშლით.
            if (is_string($name) && preg_match('/^[a-f0-9-]{36}$/', $name)) {
                @unlink($dataDir . '/photos/' . $name);
                @unlink($dataDir . '/photos/' . $name . '.json');
            }
        }
    }
}
