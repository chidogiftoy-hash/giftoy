<?php

namespace App\Services\Chat;

use Illuminate\Support\Str;

/**
 * 2026-12-14: ჩატის ფოტოები ფაილებად (storage/app/gm-chat/წელი/თვე/...).
 * ინახება ორი ასლი: დიდი (მაქს. 1600px, JPEG) და პატარა (360px) სიისთვის.
 * GD-ის გარეშე ან ამოუცნობ ფორმატზე ორიგინალი ინახება ზომის შეცვლის გარეშე.
 */
class ChatPhotos
{
    public const MAX_BYTES = 15 * 1024 * 1024;
    private const BIG = 1600;
    private const SMALL = 360;
    private const MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    /** 2026-12-14: ამაზე დიდ სურათს (პიქსელებში) სერვერი არ ხსნის — მეხსიერება არ ეყოფა; ინახება როგორც არის */
    private const MAX_PIXELS = 24000000;

    public static function root(): string
    {
        return storage_path('app/gm-chat');
    }

    /** ბაიტებიდან: ['path','thumb','mime','width','height','bytes'] ან null (არ არის სურათი). */
    public static function storeBytes(string $bytes): ?array
    {
        if ($bytes === '' || strlen($bytes) > self::MAX_BYTES) {
            return null;
        }
        $info = @getimagesizefromstring($bytes);
        if (!$info || !in_array($info['mime'] ?? '', self::MIMES, true)) {
            return null;
        }
        $dir = date('Y/m');
        $name = Str::random(24);
        @mkdir(self::root() . '/' . $dir, 0775, true);

        $huge = (int) $info[0] * (int) $info[1] > self::MAX_PIXELS;
        $img = !$huge && function_exists('imagecreatefromstring') ? @imagecreatefromstring($bytes) : false;
        // 2026-12-14: GIF ორიგინალად ინახება (მოძრაობა არ იკარგება); პატარა ასლი — პირველი კადრი
        if ($img && $info['mime'] === 'image/gif') {
            $rel = $dir . '/' . $name . '.gif';
            $relT = $dir . '/' . $name . '_s.jpg';
            file_put_contents(self::root() . '/' . $rel, $bytes);
            $small = self::fit($img, self::SMALL);
            $okT = @imagejpeg($small, self::root() . '/' . $relT, 74);
            @imagedestroy($small);
            @imagedestroy($img);
            return ['path' => $rel, 'thumb' => $okT ? $relT : null, 'mime' => 'image/gif', 'width' => (int) $info[0], 'height' => (int) $info[1], 'bytes' => strlen($bytes)];
        }
        if (!$img) {
            $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'][$info['mime']];
            $rel = $dir . '/' . $name . '.' . $ext;
            file_put_contents(self::root() . '/' . $rel, $bytes);
            return ['path' => $rel, 'thumb' => null, 'mime' => $info['mime'], 'width' => (int) $info[0], 'height' => (int) $info[1], 'bytes' => strlen($bytes)];
        }
        $img = self::orient($img, $bytes, $info['mime']);
        $big = self::fit($img, self::BIG);
        $small = self::fit($img, self::SMALL);
        $rel = $dir . '/' . $name . '.jpg';
        $relT = $dir . '/' . $name . '_s.jpg';
        imagejpeg($big, self::root() . '/' . $rel, 82);
        imagejpeg($small, self::root() . '/' . $relT, 74);
        $w = imagesx($big);
        $h = imagesy($big);
        @imagedestroy($big);
        @imagedestroy($small);
        @imagedestroy($img);
        return ['path' => $rel, 'thumb' => $relT, 'mime' => 'image/jpeg', 'width' => $w, 'height' => $h, 'bytes' => (int) @filesize(self::root() . '/' . $rel)];
    }

    /** 2026-12-14: ვერ გაგზავნილი შეტყობინების ფაილები (storeBytes-ის შედეგი) — დისკიდან იშლება */
    public static function forget(array $p): void
    {
        foreach ([$p['path'] ?? null, $p['thumb'] ?? null] as $rel) {
            $f = $rel ? self::file((string) $rel) : null;
            if ($f) {
                @unlink($f);
            }
        }
    }

    /** data:image/...;base64,... (ძველი ჩატიდან). */
    public static function storeDataUrl(string $url): ?array
    {
        if (!preg_match('#^data:(image/[a-z+.-]+);base64,#i', $url, $m)) {
            return null;
        }
        $bytes = base64_decode(substr($url, strlen($m[0])), true);
        return $bytes === false ? null : self::storeBytes($bytes);
    }

    public static function file(string $rel): ?string
    {
        if ($rel === '' || str_contains($rel, '..') || str_starts_with($rel, '/')) {
            return null;
        }
        $f = self::root() . '/' . $rel;
        return is_file($f) ? $f : null;
    }

    private static function orient($img, string $bytes, string $mime)
    {
        if ($mime !== 'image/jpeg' || !function_exists('exif_read_data')) {
            return $img;
        }
        $exif = @exif_read_data('data://image/jpeg;base64,' . base64_encode($bytes));
        $o = (int) ($exif['Orientation'] ?? 1);
        $deg = [3 => 180, 6 => -90, 8 => 90][$o] ?? 0;
        if ($deg) {
            $r = @imagerotate($img, $deg, 0);
            if ($r) {
                imagedestroy($img);
                return $r;
            }
        }
        return $img;
    }

    private static function fit($img, int $max)
    {
        $w = imagesx($img);
        $h = imagesy($img);
        $k = min(1, $max / max($w, $h));
        $nw = max(1, (int) round($w * $k));
        $nh = max(1, (int) round($h * $k));
        $out = imagecreatetruecolor($nw, $nh);
        imagefill($out, 0, 0, imagecolorallocate($out, 255, 255, 255));
        imagecopyresampled($out, $img, 0, 0, 0, 0, $nw, $nh, $w, $h);
        return $out;
    }
}
