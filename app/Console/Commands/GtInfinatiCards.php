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
    protected $signature = 'gt:infinati-cards {--dry : only report}';
    protected $description = 'Attach missing Infinati discount cards to customers registered in the last 48 hours';

    public function handle(): int
    {
        $users = DB::table('users')->whereNull('acc_id')->where('created_at', '>=', now()->subHours(48))
            ->whereNotNull('personal_num')->orderBy('id')->limit(20)->get(['id', 'name', 'surname', 'personal_num', 'address']);
        $s = new InfinatiIntegrationService();
        $http = Http::withoutVerifying()->timeout(30)->withOptions(['base_uri' => 'http://93.177.157.189:8385/infapi/']);
        $done = 0;
        foreach ($users as $u) {
            $pn = preg_replace('/\D/', '', (string) $u->personal_num);
            if (strlen($pn) !== 11) {
                continue;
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
        $this->line('checked ' . count($users) . ', fixed ' . $done);

        return self::SUCCESS;
    }

    private function log(int $uid, string $msg): void
    {
        @file_put_contents(storage_path('logs/gt-infinati-cards.log'), date('Y-m-d H:i:s') . ' u' . $uid . ' ' . $msg . "\n", FILE_APPEND | LOCK_EX);
        $this->line('u' . $uid . ' ' . $msg);
    }
}
