<?php

namespace App\Console\Commands;

use App\Services\InfinatiIntegrationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

/**
 * 2026-12-10: registration sends the customer to Infinati in two steps (customer, then discount card).
 * When Infinati does not answer in time the second step is lost and the card cannot be found at the till.
 * Every hour: customers registered in the last 48 hours without an Infinati account get the missing steps done.
 * Only the steps that are missing are run; the log is storage/logs/gt-infinati-cards.log.
 */
class GtInfinatiCards extends Command
{
    // 2026-12-25 (cg248): --watch=N: N წამის განმავლობაში ყოველ 3 წამში ამოწმებს ახალ რეგისტრაციებს (ბარათი რეგისტრაციისთანავე იხსნება,
    // როგორც ძველ საიტზე; ახალი საიტი რეგისტრაციისას Infinati-ს თვითონ არ მიმართავს). --hours=N: რამდენი საათის რეგისტრაციებს უყურებს.
    protected $signature = 'gt:infinati-cards {--dry : only report} {--watch=0 : keep checking for this many seconds} {--hours=48 : look back this many hours}';
    protected $description = 'Attach missing Infinati discount cards to customers registered in the last 48 hours';

    public function handle(): int
    {
        $watch = $this->option('dry') ? 0 : max(0, min(58, (int) $this->option('watch')));
        $until = time() + $watch;
        $checked = 0;
        $done = 0;
        do {
            [$c, $d] = $this->pass();
            $checked += $c;
            $done += $d;
            if (time() + 3 > $until) {
                break;
            }
            sleep(3);
        } while (true);
        $this->line('checked ' . $checked . ', fixed ' . $done);

        return self::SUCCESS;
    }

    /** One look at the recent registrations without an Infinati account. A customer whose step failed waits 10 minutes before the next try. */
    private function pass(): array
    {
        $hours = max(1, min(24 * 30, (int) $this->option('hours')));
        $users = DB::table('users')->whereNull('acc_id')->where('created_at', '>=', now()->subHours($hours))
            ->whereNotNull('personal_num')->orderByDesc('id')->limit(60)->get(['id', 'name', 'surname', 'personal_num', 'address'])
            ->filter(fn ($u) => ! $this->waiting((int) $u->id))->take(20)->values();
        if (! count($users)) {
            return [0, 0];
        }
        $s = new InfinatiIntegrationService();
        $http = Http::withoutVerifying()->timeout(30)->withOptions(['base_uri' => 'http://93.177.157.189:8385/infapi/']);
        $done = 0;
        foreach ($users as $u) {
            $pn = preg_replace('/\D/', '', (string) $u->personal_num);
            if (strlen($pn) !== 11) {
                $this->wait((int) $u->id, 3600);
                continue;
            }
            if (! $this->option('dry')) {
                $this->wait((int) $u->id, 600);
            }
            try {
                $card = $s->getCard($pn);
                $hasCard = count((array) ($card->Result ?? [])) > 0;
                $c = $s->getCustomer($pn);
                $org = $c->Result[0]->OrgID ?? null;
                if (! $org) {
                    $this->log($u->id, 'no Infinati customer' . ($this->option('dry') ? '' : ', creating'));
                    if (! $this->option('dry')) {
                        $full = trim($u->name . ' ' . $u->surname);
                        $r = $http->asForm()->post('api.ashx?p=1031&o=', ['OrgTaxID' => $pn, 'OrgNameJ' => $full, 'OrgNameF' => $full,
                            'OrgAddressJ' => (string) $u->address, 'OrgAddressF' => (string) $u->address])->object();
                        $org = ($r->Successed ?? false) ? ($r->ResultId ?? null) : null;
                    }
                    if (! $org) {
                        continue;
                    }
                }
                if ($this->option('dry')) {
                    $this->log($u->id, 'would attach (card ' . ($hasCard ? 'exists' : 'missing') . ')');
                    continue;
                }
                $r0 = $http->asForm()->post('api.ashx?p=1063&o=' . $org, ['AccID' => 389134])->object();
                if (! $hasCard) {
                    $http->asForm()->post('api.ashx?p=1306', ['CardTypeID' => 656503, 'CardOwnerID' => $org, 'CardID' => $pn]);
                    $http->asForm()->post('api.ashx?p=1306', ['CardTypeID' => 1899238, 'CardOwnerID' => $org, 'CardID' => $pn . '_x']);
                }
                $acc = ($r0->Successed ?? false) ? ($r0->Result[0]->AccID ?? null) : null;
                if ($acc) {
                    DB::table('users')->where('id', $u->id)->whereNull('acc_id')->update(['acc_id' => $acc]);
                }
                $after = count((array) ($s->getCard($pn)->Result ?? [])) > 0;
                $this->log($u->id, 'attached: account ' . ($acc ? 'ok' : 'no') . ', card ' . ($after ? 'ok' : 'missing'));
                $done++;
            } catch (\Throwable $e) {
                $this->log($u->id, 'error: ' . substr($e->getMessage(), 0, 150));
            }
        }
        return [count($users), $done];
    }

    // who was tried and until when the next try waits; kept next to the log (the scheduler can write there)
    private ?array $waits = null;

    private function waitFile(): string
    {
        return storage_path('logs/gt-infinati-cards.wait.json');
    }

    private function waiting(int $uid): bool
    {
        if ($this->waits === null) {
            $this->waits = (array) json_decode((string) @file_get_contents($this->waitFile()), true);
        }

        return (int) ($this->waits[$uid] ?? 0) > time();
    }

    private function wait(int $uid, int $seconds): void
    {
        $this->waiting($uid);
        $now = time();
        $this->waits = array_filter($this->waits, fn ($t) => (int) $t > $now);
        $this->waits[$uid] = $now + $seconds;
        @file_put_contents($this->waitFile(), json_encode($this->waits), LOCK_EX);
        @chmod($this->waitFile(), 0666);
    }

    private function log(int $uid, string $msg): void
    {
        @file_put_contents(storage_path('logs/gt-infinati-cards.log'), date('Y-m-d H:i:s') . ' u' . $uid . ' ' . $msg . "\n", FILE_APPEND | LOCK_EX);
        $this->line('u' . $uid . ' ' . $msg);
    }
}
