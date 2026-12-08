<?php

namespace App\Services\Hr;

use RuntimeException;

/**
 * CHIDO HR v102-ის წესები მუშაობს უცვლელად Node-ში (hr-engine/engine.mjs -> worker.mjs).
 * ეს კლასი მხოლოდ გადასცემს მოთხოვნას ძრავას და აბრუნებს მის პასუხს.
 * ჯერ ცდის მუდმივად ჩართულ ძრავას (hr-engine/daemon.mjs, socket: data_dir/engine.sock) — ასე ყოველ მოთხოვნაზე
 * Node აღარ ირთვება თავიდან. თუ ის არ პასუხობს, იყენებს ძველ გზას (hr-engine/run.mjs, ერთი პროცესი ერთ მოთხოვნაზე)
 * და მუდმივ ძრავას თავიდან რთავს.
 * მონაცემები ინახება config('hr.data_dir')-ში; ერთდროულ ჩაწერებს ძრავა თავად ათანხმებს (ETag).
 */
class HrEngine
{
    /**
     * @return array{status:int, headers:array<string,string>, body:string}
     */
    public function handle(array $input): array
    {
        $dataDir = config('hr.data_dir');
        if (!is_dir($dataDir) && !@mkdir($dataDir, 0775, true) && !is_dir($dataDir)) {
            throw new RuntimeException('HR storage directory is not writable: ' . $dataDir);
        }
        $input += ['dataDir' => $dataDir, 'prefix' => '/hr', 'assetPrefix' => '/hr-app'];
        $out = $this->warm($input) ?? $this->run($input);

        return [
            'status' => (int) $out['status'],
            'headers' => array_map('strval', (array) ($out['headers'] ?? [])),
            'body' => base64_decode((string) ($out['bodyBase64'] ?? ''), true) ?: '',
        ];
    }

    /**
     * მუდმივად ჩართული ძრავა. null ნიშნავს: ძველი გზით (run) გაგრძელება.
     * ჩაწერის მოთხოვნა ძველ გზაზე გადადის მხოლოდ მაშინ, როცა ძრავამდე საერთოდ ვერ მივიდა;
     * თუ მივიდა და პასუხი არ მოვიდა, შეცდომა ბრუნდება (ორჯერ რომ არ ჩაიწეროს).
     */
    private function warm(array $input): ?array
    {
        $script = dirname((string) config('hr.engine_script')) . '/daemon.mjs';
        if (!is_file($script) || !function_exists('stream_socket_client')) {
            return null;
        }
        $sock = rtrim((string) $input['dataDir'], '/') . '/engine.sock';
        $conn = file_exists($sock) ? @stream_socket_client('unix://' . $sock, $errno, $errstr, 0.5) : false;
        if (!$conn) {
            $this->start($script, $sock);
            return null;
        }
        $read = in_array(strtoupper((string) ($input['method'] ?? 'GET')), ['GET', 'HEAD'], true);
        $limit = max(5, (int) config('hr.engine_timeout'));
        stream_set_timeout($conn, $read ? min($limit, 30) : $limit);
        $payload = json_encode($input, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
        // ნაწილობრივ გაგზავნილ მოთხოვნას ძრავა არ ასრულებს (JSON ბოლომდე არ იკითხება), ამიტომ აქ ძველ გზაზე გადასვლა უსაფრთხოა
        for ($sent = 0, $length = strlen($payload); $sent < $length; $sent += $n) {
            $n = @fwrite($conn, substr($payload, $sent, 262144));
            if ($n === false || $n === 0) {
                fclose($conn);
                return null;
            }
        }
        stream_socket_shutdown($conn, STREAM_SHUT_WR);
        $reply = stream_get_contents($conn);
        $timedOut = (bool) (stream_get_meta_data($conn)['timed_out'] ?? false);
        fclose($conn);
        $out = is_string($reply) && $reply !== '' ? json_decode($reply, true) : null;
        if (is_array($out) && isset($out['status']) && !isset($out['engineError'])) {
            return $out;
        }
        $why = $timedOut ? 'timed out' : (is_array($out) && isset($out['engineError']) ? substr((string) $out['engineError'], 0, 500) : 'no answer');
        \Illuminate\Support\Facades\Log::warning('HR warm engine: ' . $why);
        if ($read) {
            return null;
        }
        throw new RuntimeException($timedOut ? 'HR engine timed out.' : 'HR engine failed: ' . $why);
    }

    // მუდმივი ძრავის ჩართვა ფონურად; 20 წამში მაქსიმუმ ერთხელ, რომ შეცდომისას ერთმანეთს არ მიჰყვეს.
    private function start(string $script, string $sock): void
    {
        $mark = @fopen(dirname($sock) . '/engine.start', 'c+');
        if (!$mark) {
            return;
        }
        try {
            if (!flock($mark, LOCK_EX | LOCK_NB) || time() - (int) stream_get_contents($mark) < 20) {
                return;
            }
            ftruncate($mark, 0);
            rewind($mark);
            fwrite($mark, (string) time());
            fflush($mark);
        } finally {
            flock($mark, LOCK_UN);
            fclose($mark);
        }
        $line = 'S=; command -v setsid >/dev/null 2>&1 && S=setsid; ($S ' . escapeshellarg((string) config('hr.node_binary')) . ' '
            . escapeshellarg($script) . ' ' . escapeshellarg($sock) . ' </dev/null >/dev/null 2>&1 &)';
        $null = ['file', '/dev/null', 'r'];
        $process = @proc_open(['sh', '-c', $line], [0 => $null, 1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes, base_path(), $this->env());
        if (is_resource($process)) {
            proc_close($process);
        }
    }

    private function env(): array
    {
        return ['PATH' => getenv('PATH') ?: '/usr/local/bin:/usr/bin:/bin', 'HOME' => sys_get_temp_dir(), 'NODE_COMPILE_CACHE' => sys_get_temp_dir().'/hr-cc'];
    }

    private function run(array $input): array
    {
        $process = proc_open(
            [config('hr.node_binary'), config('hr.engine_script')],
            [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']],
            $pipes,
            base_path(),
            $this->env()
        );
        if (!is_resource($process)) {
            throw new RuntimeException('HR engine could not be started (is Node.js installed?).');
        }

        // stdin/stdout ერთდროულად, რომ დიდმა მოთხოვნამ ან პასუხმა pipe არ დაბლოკოს.
        stream_set_blocking($pipes[0], false);
        stream_set_blocking($pipes[1], false);
        stream_set_blocking($pipes[2], false);
        $payload = json_encode($input, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
        $written = 0;
        $length = strlen($payload);
        $stdout = $stderr = '';
        $deadline = time() + (int) config('hr.engine_timeout');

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
                    if ($chunk !== '' && $chunk !== false) {
                        \Illuminate\Support\Facades\Log::warning("HR engine stderr: " . substr($chunk, 0, 1500));
                    }
                }
            }
            if (feof($pipes[1]) && feof($pipes[2])) {
                break;
            }
            if (time() > $deadline) {
                proc_terminate($process, 9);
                throw new RuntimeException('HR engine timed out.');
            }
        }
        foreach ($pipes as $pipe) {
            if (is_resource($pipe)) {
                fclose($pipe);
            }
        }
        $code = proc_close($process);

        $out = json_decode($stdout, true);
        if ($code !== 0 || !is_array($out) || !isset($out['status'])) {
            throw new RuntimeException('HR engine failed (exit ' . $code . '): ' . substr($stderr ?: $stdout, 0, 500));
        }
        return $out;
    }
}
