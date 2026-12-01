<?php

namespace App\Console\Commands;

use App\Services\Cash\CashEngine;
use DomainException;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

/**
 * სალარო (Giftoy Cash): ერთი საწყობის ჩანაწერების წაშლა. სხვა საწყობებს არ ეხება.
 *
 *   php artisan cash:delete-warehouse                                   საწყობების სია
 *   php artisan cash:delete-warehouse "ცენტრალური საწყობი"              აჩვენებს, რა წაიშლება (არაფერს შლის)
 *   php artisan cash:delete-warehouse "ცენტრალური საწყობი" --confirm    ინახავს ასლს და შლის
 *   php artisan cash:delete-warehouse --restore=<ასლის სახელი>          წაშლილს აბრუნებს
 */
class CashDeleteWarehouse extends Command
{
    protected $signature = 'cash:delete-warehouse
        {warehouse? : საწყობის სახელი, სახელის ნაწილი ან კოდი სიიდან}
        {--confirm : ნამდვილად წაშლა; ამის გარეშე ბრძანება მხოლოდ აჩვენებს, რა წაიშლება}
        {--restore= : ასლის სახელი, საიდანაც წაშლილი ჩანაწერები უნდა დაბრუნდეს}';

    protected $description = 'სალარო: ერთი საწყობის ჩანაწერების წაშლა (ასლის შენახვით) ან ასლიდან დაბრუნება';

    public function handle(CashEngine $engine): int
    {
        @ini_set('memory_limit', '1024M');   // დიდი არქივიც რომ დაეტიოს; ეხება მხოლოდ ამ ბრძანებას
        try {
            if ($this->option('restore') !== null) {
                return $this->restore($engine, (string) $this->option('restore'));
            }
            $asked = trim((string) $this->argument('warehouse'));
            $all = $engine->warehouses();
            $found = $asked === '' ? [] : $this->matching($all, $asked);
            if (count($found) !== 1) {
                if ($asked !== '') {
                    $this->error($found ? 'ამ სახელს რამდენიმე საწყობი შეესაბამება. დაწერეთ სრული სახელი ან კოდი.' : 'ასეთი საწყობი სალაროში ვერ მოიძებნა.');
                }
                $this->table(['კოდი', 'საწყობი', 'სმენა'], array_map(fn ($row) => [$row['id'], $row['name'], $row['shifts']], $found ?: $all));
                $this->line('გამოყენება: php artisan cash:delete-warehouse "საწყობის სახელი"');
                return $asked === '' ? self::SUCCESS : self::FAILURE;
            }
            return $this->remove($engine, $found[0]);
        } catch (DomainException $e) {
            $this->error($e->getMessage());
            return self::FAILURE;
        }
    }

    /** კოდი ან სრული სახელი ზუსტად; თუ არა — სახელის ნაწილი. */
    private function matching(array $all, string $asked): array
    {
        $same = fn (string $a, string $b) => mb_strtolower($a) === mb_strtolower($b);
        $exact = array_values(array_filter($all, fn ($row) => $row['id'] === $asked || $same($row['name'], $asked)));
        return $exact ?: array_values(array_filter($all, fn ($row) => mb_stripos($row['name'], $asked) !== false));
    }

    private function remove(CashEngine $engine, array $warehouse): int
    {
        $apply = (bool) $this->option('confirm');
        $done = $engine->removeWarehouse($warehouse['id'], $apply);
        $sum = $done['summary'];
        $this->line('საწყობი: ' . $done['branch']['name'] . ' (' . $done['branch']['id'] . ')');
        if (!$sum['shifts']) {
            $this->info('ამ საწყობში სალაროს ჩანაწერები არ არის. წასაშლელი არაფერია.');
            return self::SUCCESS;
        }
        $this->line($done['folder'] ? 'წაიშალა:' : 'წაიშლება:');
        $this->line('  სმენა: ' . $sum['shifts'] . ' (' . $sum['from'] . ($sum['to'] === $sum['from'] ? '' : ' — ' . $sum['to']) . ')');
        $this->line('  ისტორიის ჩანაწერი: ' . $sum['history']);
        $this->line('  ფოტო: ' . $sum['photos']);
        $this->line('  მენეჯერის შემოწმება: ' . $sum['cases'] . ', მოთხოვნა: ' . $sum['requests'] . ', დახურული თვე: ' . $sum['months']);
        $this->line('  თანამშრომლები: ' . implode(', ', $sum['people']));
        if ($sum['open']) {
            $this->warn('  ყურადღება: ' . $sum['open'] . ' სალარო ახლა ღიაა. წაშლის შემდეგ თანამშრომელს ახალი სალაროს გახსნა მოუწევს.');
        }
        if ($sum['deposits']) {
            $this->warn('  ყურადღება: ' . $sum['deposits'] . ' სმენის ჩარიცხვა დაუსრულებელია. წაშლის შემდეგ სალარო მას აღარ მოითხოვს.');
        }
        $this->line('რჩება: სხვა საწყობების ყველა ჩანაწერი, თანამშრომლები, თვითონ საწყობი და მისი პარამეტრები.');
        if (!$done['folder']) {
            $this->line('');
            $this->info('ჯერ არაფერი წაშლილა. წასაშლელად:');
            $this->line('  php artisan cash:delete-warehouse "' . $done['branch']['name'] . '" --confirm');
            return self::SUCCESS;
        }
        Log::warning('cash: warehouse records deleted', ['warehouse' => $done['branch'], 'summary' => $sum, 'copy' => $done['folder']]);
        $this->line('');
        $this->info('წაშლილია. ასლი: storage/app/cash/deleted/' . $done['folder']);
        if ($done['photosLeft']) {
            $this->warn($done['photosLeft'] . ' ფოტოს ფაილი ასლში ვერ გადავიდა და ძველ ადგილზე დარჩა (სალაროში აღარ ჩანს). შეამოწმეთ storage/app/cash-ის უფლებები.');
        }
        $this->line('დასაბრუნებლად (სანამ ამ საწყობში ახალი სალარო არ გახსნილა):');
        $this->line('  php artisan cash:delete-warehouse --restore=' . $done['folder']);
        return self::SUCCESS;
    }

    private function restore(CashEngine $engine, string $folder): int
    {
        $copies = $engine->warehouseCopies();
        if (!isset($copies[$folder])) {
            $this->error($folder === '' ? 'მიუთითეთ ასლის სახელი: --restore=<ასლის სახელი>' : 'ასეთი ასლი ვერ მოიძებნა.');
            $this->table(['ასლის სახელი', 'საწყობი', 'სმენა', 'მდგომარეობა'], array_map(fn ($name, $info) => [$name, $info['branch']['name'] ?? '', $info['summary']['shifts'] ?? '',
                isset($info['restoredAt']) ? 'დაბრუნებულია' : (isset($info['deletedAt']) ? 'წაშლილია' : 'დაუსრულებელი')], array_keys($copies), $copies));
            return self::FAILURE;
        }
        $done = $engine->restoreWarehouse($folder);
        Log::warning('cash: warehouse records restored', ['warehouse' => $done['branch'], 'copy' => $folder]);
        $this->info('დაბრუნდა: ' . $done['branch']['name'] . ' — ' . $done['shifts'] . ' სმენა, ' . $done['photos'] . ' ფოტო.');
        return self::SUCCESS;
    }
}
