<?php

namespace App\Services\Hr;

use RuntimeException;

/**
 * CHIDO HR v102-ის წესები მუშაობს უცვლელად Node-ში (hr-engine/run.mjs -> worker.mjs).
 * ეს კლასი მხოლოდ გადასცემს მოთხოვნას ძრავას და აბრუნებს მის პასუხს.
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
        $out = $this->run($input + ['dataDir' => $dataDir, 'prefix' => '/hr', 'assetPrefix' => '/hr-app']);

        return [
            'status' => (int) $out['status'],
            'headers' => array_map('strval', (array) ($out['headers'] ?? [])),
            'body' => base64_decode((string) ($out['bodyBase64'] ?? ''), true) ?: '',
        ];
    }

    private function run(array $input): array
    {
        $process = proc_open(
            [config('hr.node_binary'), config('hr.engine_script')],
            [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']],
            $pipes,
            base_path(),
            ['PATH' => getenv('PATH') ?: '/usr/local/bin:/usr/bin:/bin', 'HOME' => sys_get_temp_dir(), 'NODE_COMPILE_CACHE' => sys_get_temp_dir().'/hr-cc']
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
                    \Illuminate\Support\Facades\Log::warning("HR engine stderr: " . substr($chunk, 0, 1500));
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
