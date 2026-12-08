<?php

namespace App\Services\Hr;

use Illuminate\Support\Facades\Cache;

/**
 * HR-ის შეტყობინებებზე მიმაგრებული ფოტოები.
 *
 * ფოტოები HR-ის მონაცემებში base64 ტექსტად ინახება და ადრე ყოველ გახსნაზე და ყოველ განახლებაზე
 * მთლიანად ჩამოდიოდა (5 ფოტო ≈ 430 KB, მთელი მონაცემის 60%). ახლა ბრაუზერი ფოტოს ნაცვლად იღებს
 * მოკლე მისამართს (/hr/media/<კოლექცია>/<id>?h=<ანაბეჭდი>) და ფოტოს მხოლოდ მაშინ ჩამოტვირთავს,
 * როცა ის ეკრანზე ჩანს; შემდეგ ბრაუზერი მას იმახსოვრებს.
 *
 * შენახული მონაცემი არ იცვლება: ფოტო ისევ base64-ად რჩება. შენახვისას (PATCH) ბრაუზერიდან მოსული
 * მოკლე მისამართი ნამდვილ ფოტოთი იცვლება, რომ ძრავამ ჩანაწერი უცვლელად დაინახოს.
 */
class HrMedia
{
    /** კოლექციები, რომელთა ჩანაწერებს ფოტო (pic) შეიძლება ჰქონდეს. */
    public const COLS = ['igmsg', 'chatmsg', 'dmsgs', 'hrmsgs', 'dpics'];

    private const MIN = 2048;           // ამაზე პატარა ფოტო ადგილზე რჩება
    private const PREFIX = '/hr/media/';
    private const TTL = 86400 * 7;

    public static function hash(string $pic): string
    {
        return substr(hash('sha256', $pic), 0, 16);
    }

    public static function url(string $col, string $id, string $pic): string
    {
        return self::PREFIX . $col . '/' . rawurlencode($id) . '?h=' . self::hash($pic);
    }

    private static function big($pic): bool
    {
        return is_string($pic) && strlen($pic) >= self::MIN && strncmp($pic, 'data:image/', 11) === 0;
    }

    /** GET /api/simulation/workspace-ის პასუხი: დიდი ფოტოები მოკლე მისამართით იცვლება. */
    public static function shrink(string $json): string
    {
        if (!str_contains($json, 'data:image') || !preg_match('#"pic"\s*:\s*"data:image\\\\?/#', $json)) {
            return $json;
        }
        $data = json_decode($json, false);
        if (!is_object($data)) {
            return $json;
        }
        $changed = false;
        foreach (self::COLS as $col) {
            if (!isset($data->$col) || !is_array($data->$col)) {
                continue;
            }
            foreach ($data->$col as $row) {
                if (!is_object($row) || !isset($row->id) || !is_scalar($row->id) || !self::big($row->pic ?? null)) {
                    continue;
                }
                $h = self::hash($row->pic);
                try {
                    Cache::add('hr.media.' . $h, $row->pic, self::TTL);
                } catch (\Throwable $e) {
                }
                $row->pic = self::PREFIX . $col . '/' . rawurlencode((string) $row->id) . '?h=' . $h;
                $changed = true;
            }
        }
        if (!$changed) {
            return $json;
        }
        $out = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);

        return is_string($out) ? $out : $json;
    }

    /**
     * შენახვა (PATCH): ბრაუზერი აგზავნის [კოლექცია, id, ძველი, ახალი] ჩანაწერებს. სადაც ფოტოს ადგილას მოკლე
     * მისამართია, ვაბრუნებთ ნამდვილ ფოტოს. $fresh აბრუნებს სერვერზე შენახულ მონაცემს (JSON).
     */
    public static function restore(string $body, callable $fresh): string
    {
        if (!str_contains($body, self::PREFIX)) {
            return $body;
        }
        $edits = json_decode($body, false);
        if (!is_array($edits)) {
            return $body;
        }
        $real = null;
        $changed = false;
        foreach ($edits as $edit) {
            if (!is_array($edit) || count($edit) < 4 || !in_array($edit[0], self::COLS, true)) {
                continue;
            }
            foreach ([2, 3] as $slot) {
                $row = $edit[$slot];
                if (!is_object($row) || !isset($row->pic) || !is_string($row->pic) || !str_starts_with($row->pic, self::PREFIX)) {
                    continue;
                }
                $real ??= self::pictures($fresh());
                $key = $edit[0] . '/' . (string) ($row->id ?? $edit[1]);
                if (isset($real[$key]) && $row->pic === self::url($edit[0], (string) ($row->id ?? $edit[1]), $real[$key])) {
                    $row->pic = $real[$key];
                    $changed = true;
                }
            }
        }
        if (!$changed) {
            return $body;
        }
        $out = json_encode($edits, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);

        return is_string($out) ? $out : $body;
    }

    /** /hr/media/<კოლექცია>/<id>?h=... — [mime, ბაიტები] ან null. */
    public static function picture(string $col, string $id, string $h, callable $fresh): ?array
    {
        if (!in_array($col, self::COLS, true) || !preg_match('/^[0-9a-f]{16}$/', $h)) {
            return null;
        }
        $pic = null;
        try {
            $pic = Cache::get('hr.media.' . $h);
        } catch (\Throwable $e) {
        }
        if (!is_string($pic) || self::hash($pic) !== $h) {
            $pic = self::pictures($fresh())[$col . '/' . $id] ?? null;
            if (!is_string($pic) || self::hash($pic) !== $h) {
                return null;
            }
        }
        if (!preg_match('#^data:(image/(?:jpeg|jpg|png|webp|gif));base64,#', $pic, $m)) {
            return null;
        }
        $bytes = base64_decode(substr($pic, strlen($m[0])), true);

        return $bytes === false ? null : [$m[1] === 'image/jpg' ? 'image/jpeg' : $m[1], $bytes];
    }

    /** სერვერის მონაცემიდან: "კოლექცია/id" => ფოტო. */
    private static function pictures(string $json): array
    {
        $data = json_decode($json, false);
        $map = [];
        if (!is_object($data)) {
            return $map;
        }
        foreach (self::COLS as $col) {
            foreach ((is_array($data->$col ?? null) ? $data->$col : []) as $row) {
                if (is_object($row) && isset($row->id) && is_scalar($row->id) && self::big($row->pic ?? null)) {
                    $map[$col . '/' . $row->id] = $row->pic;
                }
            }
        }

        return $map;
    }
}
