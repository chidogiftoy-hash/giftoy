<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\InfinatiIntegrationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Throwable;

class SyncUserCardBonus extends Command
{
    protected $signature = 'app:sync-user-card-bonus';

    protected $description = 'Sync users bonus balance from Infinati';

    public function handle(InfinatiIntegrationService $infinatiIntegrationService)
    {
        $updated = 0;
        $reset = 0;
        $errors = 0;

        User::query()
            ->select(['id', 'personal_num'])
            ->whereNotNull('personal_num')
            ->where('personal_num', '!=', '')
            ->chunkById(100, function ($users) use (
                $infinatiIntegrationService,
                &$updated,
                &$reset,
                &$errors
            ) {
                foreach ($users as $user) {
                    try {
                        $response = $infinatiIntegrationService
                            ->getCard($user->personal_num);

                        // თუ API აბრუნებს JSON string-ს
                        if (is_string($response)) {
                            $response = json_decode(
                                $response,
                                true,
                                512,
                                JSON_THROW_ON_ERROR
                            );
                        }

                        // თუ API აბრუნებს object-ს
                        if (is_object($response)) {
                            $response = json_decode(
                                json_encode($response, JSON_THROW_ON_ERROR),
                                true,
                                512,
                                JSON_THROW_ON_ERROR
                            );
                        }

                        if (!is_array($response)) {
                            $errors++;
                            continue;
                        }

                        $resultId = $response['ResultId'] ?? null;
                        $success = $response['Successed'] ?? null;

                        // ბარათი არ არის რეგისტრირებული
                        if ($resultId === -1 && $success === false) {
                            User::whereKey($user->id)->update([
                                'bonus_balance' => 0,
                            ]);

                            $reset++;
                            continue;
                        }

                        // ბარათი წარმატებით მოიძებნა
                        if ($resultId === 0 && $success === true) {
                            $cards = $response['Result'] ?? [];

                            if (
                                !is_array($cards) ||
                                !isset($cards[0]) ||
                                !is_array($cards[0]) ||
                                !isset($cards[0]['P']) ||
                                !is_numeric($cards[0]['P'])
                            ) {
                                $errors++;
                                continue;
                            }

                            $bonusBalance = $cards[0]['P'];

                            User::whereKey($user->id)->update([
                                'bonus_balance' => $bonusBalance,
                            ]);

                            $updated++;
                            continue;
                        }

                        // გაუთვალისწინებელი API პასუხი
                        $errors++;

                        Log::warning('Unexpected card API response', [
                            'user_id' => $user->id,
                            'response' => $response,
                        ]);

                    } catch (Throwable $e) {
                        $errors++;

                        Log::error('Sync user card bonus failed', [
                            'user_id' => $user->id,
                            'error' => $e->getMessage(),
                        ]);

                        continue;
                    }
                }
            });

        $this->info('Bonus balance synchronization completed.');
        $this->info("Updated: {$updated}");
        $this->info("Reset to zero: {$reset}");
        $this->info("Errors: {$errors}");

        return self::SUCCESS;
    }
}
