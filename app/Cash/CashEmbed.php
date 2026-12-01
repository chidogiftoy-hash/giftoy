<?php

namespace App\Cash;

/**
 * სალაროს ეკრანების ჩაშენება ადმინ პანელის Blade-ში (iframe-ის გარეშე).
 *
 * წყარო ისევ v44-ის ფაილებია (resources/cash-ui/cash/*.html და public/cash-ui/cash/*.css|js) და ისინი არ იცვლება.
 * აქედან ავტომატურად გამოდის:
 *   - markup   — HTML-ის body ნაწილი (სკრიპტების, link/meta/title-ის გარეშე), ფარდობითი ბმულები → აბსოლუტური;
 *   - scripts  — სკრიპტები იმავე თანმიმდევრობით (chido-roster/chido-history-ს გარეშე, როგორც v44 build-ში);
 *   - css      — ყველა stylesheet ერთ ფაილად, scoped: ყოველი წესი მხოლოდ #gcash / #gcash-portal-ის შიგნით მოქმედებს,
 *                ამიტომ ადმინ პანელის Bootstrap/Skote დიზაინი და სალაროს დიზაინი ერთმანეთს არ ეხება.
 * v44-ის ფაილების განახლებისას (ახალი ვერსია) არაფრის ხელით გადაწერა არ არის საჭირო — ყველაფერი თავიდან გენერირდება.
 */
class CashEmbed
{
    /** ფესვი: გვერდის კონტეინერი და body-ში ჩასმული დიალოგების კონტეინერი */
    public const ROOT = ':is(#gcash,#gcash-portal)';

    public const PAGES = ['employee' => 'employee.html', 'admin' => 'admin.html'];

    /** Laravel-ის დამატებითი სტილები (v44 ფაილების შეუცვლელად): ვიწრო ეკრანზე კუპიურის ბარათი ვერტიკალურად */
    public const EXTRA_STYLES = ['employee' => ['cash-responsive.css']];

    private const SKIP_SCRIPTS = '/(?:chido-roster|chido-history)\.js$/i';

    public function __construct(private ?string $htmlDir = null, private ?string $publicDir = null, private ?string $publicUrl = null)
    {
        $this->htmlDir ??= resource_path('cash-ui/cash');
        $this->publicDir ??= public_path(config('cash.prefix', 'cash-ui'));
        $this->publicUrl ??= rtrim(parse_url(url(config('cash.prefix', 'cash-ui')), PHP_URL_PATH) ?: '', '/');
    }

    /* ------------------------------------------------------------------ HTML */

    /**
     * @param array $links ['employee' => URL, 'admin' => URL] — სად გადავიდეს employee.html / admin.html ბმული
     * @return array{markup:string, scripts:array<array{src?:string,code?:string}>, styles:string[], inlineStyles:string[]}
     */
    public function page(string $page, array $links = []): array
    {
        $file = self::PAGES[$page] ?? throw new \InvalidArgumentException('უცნობი გვერდი');
        $html = (string) file_get_contents($this->htmlDir . '/' . $file);

        $scripts = [];
        $html = preg_replace_callback('/<script\b([^>]*)>(.*?)<\/script>/is', function ($m) use (&$scripts) {
            if (preg_match('/\bsrc=["\']([^"\']+)["\']/i', $m[1], $src)) {
                if (!preg_match(self::SKIP_SCRIPTS, $src[1])) {
                    $scripts[] = ['src' => $this->asset($src[1])];
                }
            } elseif (!preg_match('/data-suite-presentation/i', $m[1]) && trim($m[2]) !== '') {
                $scripts[] = ['code' => $m[2]];   // გვერდის საკუთარი inline სკრიპტი — იმავე ადგილას რიგში
            }
            return '';   // suite-embedded სკრიპტი აღარ გვჭირდება — კლასს Blade სვამს
        }, $html);

        // inline <style> — scoped CSS-ში გადადის (css() კითხულობს page()-ის 'inlineStyles'-ს)
        $inlineStyles = [];
        $html = preg_replace_callback('/<style\b[^>]*>(.*?)<\/style>/is', function ($m) use (&$inlineStyles) {
            $inlineStyles[] = $m[1];
            return '';
        }, $html);

        $styles = [];
        $html = preg_replace_callback('/<link\b[^>]*>/i', function ($m) use (&$styles) {
            if (preg_match('/rel=["\']stylesheet["\']/i', $m[0]) && preg_match('/href=["\']([^"\']+)["\']/i', $m[0], $h)) {
                $styles[] = $h[1];
            }
            return '';
        }, $html);

        $html = preg_replace([
            '/<!doctype[^>]*>/i', '/<\/?html\b[^>]*>/i', '/<\/?head\b[^>]*>/i', '/<\/?body\b[^>]*>/i',
            '/<meta\b[^>]*>/i', '/<title\b[^>]*>.*?<\/title>/is',
        ], '', $html);

        return ['markup' => trim($this->rewriteMarkup($html, $links)), 'scripts' => $scripts, 'styles' => $styles, 'inlineStyles' => $inlineStyles];
    }

    /** ფარდობითი src/href → აბსოლუტური (assets/, brand/, ../shared/, *.html) */
    public function rewriteMarkup(string $html, array $links = []): string
    {
        return preg_replace_callback('/\b(src|href)=(["\'])([^"\']*)\2/i', function ($m) use ($links) {
            $v = $m[3];
            if ($v === '' || preg_match('#^(?:[a-z][a-z0-9+.-]*:|/|\#|\{)#i', $v)) {
                return $m[0];
            }
            if (preg_match('#^(?:\.\./)?(employee|admin|index|my-history)\.html(.*)$#', $v, $p)) {
                $target = $links[$p[1] === 'admin' ? 'admin' : 'employee'] ?? null;
                return $target ? $m[1] . '=' . $m[2] . $target . $p[2] . $m[2] : $m[0];
            }
            return $m[1] . '=' . $m[2] . $this->asset($v) . $m[2];
        }, $html);
    }

    /** cash/-ის მიმართ ფარდობითი გზა → /cash-ui/... */
    public function asset(string $relative): string
    {
        if (preg_match('#^(?:[a-z][a-z0-9+.-]*:|/)#i', $relative)) {
            return $relative;
        }
        $path = str_starts_with($relative, '../') ? substr($relative, 3) : 'cash/' . $relative;
        $clean = strtok($path, '?#');
        $file = $this->publicDir . '/' . $clean;
        return $this->publicUrl . '/' . $path . (is_file($file) && !str_contains($path, '?') ? '?v=' . filemtime($file) : '');
    }

    /* ------------------------------------------------------------------- CSS */

    /** გვერდის ყველა CSS — reset + scoped, ერთ ტექსტად. ქეშირდება storage/framework/cash-css-ში */
    public function css(string $page): string
    {
        $parts = $this->page($page);
        $styles = $parts['styles'];
        foreach (self::EXTRA_STYLES[$page] ?? [] as $extra) {
            if (!in_array($extra, $styles, true)) {
                $styles[] = $extra;
            }
        }
        $this->docClasses = $this->documentClasses();
        $files = [];
        foreach ($styles as $href) {
            $rel = str_starts_with($href, '../') ? substr($href, 3) : 'cash/' . $href;
            $path = $this->publicDir . '/' . strtok($rel, '?#');
            if (is_file($path)) {
                $files[$rel] = $path;
            }
        }
        $stamp = md5(self::VERSION . '|' . implode('|', array_map(fn ($p) => $p . filemtime($p), $files)) . '|' . md5(implode('', $parts['inlineStyles'])) . '|' . implode(',', $this->docClasses));

        $cacheDir = function_exists('storage_path') ? storage_path('framework/cash-css') : sys_get_temp_dir() . '/cash-css';
        $cache = $cacheDir . '/' . $page . '-' . $stamp . '.css';
        if (is_file($cache)) {
            return (string) file_get_contents($cache);
        }

        $out = "/* Giftoy სალარო — ავტომატურად გენერირებული (App\\Cash\\CashEmbed). ხელით ნუ შეცვლით. */\n" . $this->reset();
        foreach ($files as $rel => $path) {
            $dir = dirname($rel);
            $out .= "\n/* ---- {$rel} ---- */\n" . $this->scope((string) file_get_contents($path), $this->publicUrl . '/' . ($dir === '.' ? '' : $dir . '/'));
        }
        foreach ($parts['inlineStyles'] as $i => $inline) {
            $out .= "\n/* ---- " . self::PAGES[$page] . " <style> #" . ($i + 1) . " ---- */\n" . $this->scope($inline, $this->publicUrl . '/cash/');
        }

        if (!is_dir($cacheDir)) {
            @mkdir($cacheDir, 0775, true);
        }
        foreach (glob($cacheDir . '/' . $page . '-*.css') ?: [] as $old) {
            @unlink($old);
        }
        @file_put_contents($cache, $out);
        return $out;
    }

    public function cssVersion(string $page): string
    {
        $mt = 0;
        foreach (array_merge(glob($this->publicDir . '/cash/*.css') ?: [], glob($this->publicDir . '/cash/*.js') ?: [], glob($this->publicDir . '/shared/*.js') ?: []) as $f) {
            $mt = max($mt, filemtime($f));
        }
        return substr(md5(self::VERSION . $mt . @filemtime($this->htmlDir . '/' . self::PAGES[$page])), 0, 10);
    }

    /** კლასები, რომლებსაც სალაროს JS <body>/<html>-ზე სვამს (receipt-flow, view-only, fancy-dates...) */
    private array $docClasses = [];

    public function documentClasses(): array
    {
        $found = ['receipt-flow'];
        foreach (array_merge(glob($this->publicDir . '/cash/*.js') ?: [], glob($this->publicDir . '/shared/*.js') ?: [], glob($this->htmlDir . '/*.html') ?: []) as $f) {
            if (preg_match_all('/document\.(?:body|documentElement)\.classList\.(?:add|remove|toggle)\(\s*([\'"])([\w-]+)\1/', (string) file_get_contents($f), $m)) {
                $found = array_merge($found, $m[2]);
            }
        }
        $found = array_values(array_unique(array_diff($found, ['suite-embedded'])));
        sort($found);
        return $found;
    }

    /** ცვლის შემთხვევაში გაზარდეთ — ძველი ქეში გაუქმდება */
    public const VERSION = 'embed-4';

    /**
     * ადმინ პანელის (Bootstrap reboot, Skote) სტილები სალაროს ელემენტებს რომ არ შეეხოს:
     * კონტეინერის შიგნით ყველაფერი ბრუნდება ბრაუზერის საწყის მდგომარეობაზე — ზუსტად ისე, როგორც ცალკე გვერდზე.
     * სურათები/SVG არ ეხება (მათ width/height ატრიბუტები სჭირდებათ).
     */
    public function reset(): string
    {
        $r = self::ROOT;
        return <<<CSS
{$r}{all:revert;display:block;font-size:16px;line-height:normal;font-weight:400;font-style:normal;font-family:serif;color:CanvasText;letter-spacing:normal;word-spacing:normal;text-align:start;text-indent:0;text-transform:none;white-space:normal;visibility:visible;cursor:auto;box-sizing:content-box}
#gcash{container:gcash/inline-size}
#gcash-portal{position:static!important;margin:0!important;padding:0!important;border:0!important;background:none!important;min-height:0!important;height:0!important;overflow:visible!important;box-shadow:none!important}
{$r} :where(:not(svg,svg *,img,picture,video,canvas,iframe,object,embed,math,math *)),{$r} :where(:not(svg,svg *))::before,{$r} :where(:not(svg,svg *))::after{all:revert}

CSS;
    }

    /** CSS-ის scope: ყოველი სელექტორი იწყება ROOT-ით; html/:root/body → ROOT */
    public function scope(string $css, string $urlBase = ''): string
    {
        $css = preg_replace('#/\*.*?\*/#s', '', $css);
        return $this->scopeBlock($css, $urlBase);
    }

    private function scopeBlock(string $css, string $urlBase): string
    {
        $out = '';
        $len = strlen($css);
        $i = 0;
        while ($i < $len) {
            // გამოტოვე whitespace
            while ($i < $len && ctype_space($css[$i])) {
                $i++;
            }
            if ($i >= $len) {
                break;
            }
            $start = $i;
            // prelude: '{'-მდე ან ';'-მდე (ბრჭყალების და ფრჩხილების გათვალისწინებით)
            $depth = 0;
            $quote = null;
            while ($i < $len) {
                $c = $css[$i];
                if ($quote) {
                    if ($c === '\\') { $i += 2; continue; }
                    if ($c === $quote) { $quote = null; }
                } elseif ($c === '"' || $c === "'") {
                    $quote = $c;
                } elseif ($c === '(' || $c === '[') {
                    $depth++;
                } elseif ($c === ')' || $c === ']') {
                    $depth--;
                } elseif ($depth === 0 && ($c === '{' || $c === ';' || $c === '}')) {
                    break;
                }
                $i++;
            }
            $prelude = trim(substr($css, $start, $i - $start));
            if ($i >= $len) {
                break;
            }
            if ($css[$i] === ';' || $css[$i] === '}') {      // @import / @charset / ზედმეტი
                if ($prelude !== '' && $css[$i] === ';') {
                    $out .= $this->urls($prelude, $urlBase) . ";\n";
                }
                $i++;
                continue;
            }
            // ბლოკი
            $bodyStart = ++$i;
            $depth = 1;
            $quote = null;
            while ($i < $len && $depth > 0) {
                $c = $css[$i];
                if ($quote) {
                    if ($c === '\\') { $i += 2; continue; }
                    if ($c === $quote) { $quote = null; }
                } elseif ($c === '"' || $c === "'") {
                    $quote = $c;
                } elseif ($c === '{') {
                    $depth++;
                } elseif ($c === '}') {
                    $depth--;
                }
                $i++;
            }
            $body = substr($css, $bodyStart, $i - $bodyStart - 1);

            if ($prelude !== '' && $prelude[0] === '@') {
                $name = strtolower(preg_replace('/^@([\w-]+).*$/s', '$1', $prelude));
                $query = trim(substr($prelude, 6));
                if ($name === 'media' && $this->mode === null && preg_match('/^\(\s*(?:max|min)-width\s*:[^)]*\)(?:\s*and\s*\(\s*(?:max|min)-width\s*:[^)]*\))*$/i', $query)) {
                    // სიგანის media query → container query (#gcash-ის სიგანე, არა მთელი ფანჯრის — ადმინის sidebar-ს ითვალისწინებს).
                    // body-ში ჩასმული დიალოგებისთვის (#gcash-portal) იგივე წესები ფანჯრის სიგანით რჩება.
                    $this->mode = 'container';
                    $out .= '@container gcash ' . $query . "{\n" . $this->scopeBlock($body, $urlBase) . "}\n";
                    $this->mode = 'portal';
                    $out .= $prelude . "{\n" . $this->scopeBlock($body, $urlBase) . "}\n";
                    $this->mode = null;
                } elseif (in_array($name, ['media', 'supports', 'container', 'layer', 'document'], true)) {
                    $out .= $prelude . "{\n" . $this->scopeBlock($body, $urlBase) . "}\n";
                } else {                                    // font-face, keyframes, page...
                    $out .= $prelude . '{' . $this->urls($body, $urlBase) . "}\n";
                }
                continue;
            }
            $out .= $this->selectors($prelude) . '{' . $this->urls(trim($body), $urlBase) . "}\n";
        }
        return $out;
    }

    /** null | 'container' (მხოლოდ #gcash) | 'portal' (მხოლოდ #gcash-portal + თავად ფესვი) */
    private ?string $mode = null;

    public function selectors(string $list): string
    {
        $parts = $this->split($list, ',');
        $mapped = [];
        foreach ($parts as $p) {
            $p = trim(preg_replace('/\s+/', ' ', $p));
            if ($p === '') {
                continue;
            }
            $sel = $this->selector($p);
            if ($this->mode !== null && str_contains($sel, self::ROOT)) {
                $rootSubject = (bool) preg_match('/' . preg_quote(self::ROOT, '/') . '[^\s>+~]*$/', $sel);
                if ($this->mode === 'container') {
                    $sel = str_replace(self::ROOT, '#gcash', $sel);
                } elseif (!$rootSubject) {
                    $sel = str_replace(self::ROOT, '#gcash-portal', $sel);
                }
            }
            $mapped[] = $sel;
        }
        return implode(',', array_unique($mapped));
    }

    public function selector(string $p): string
    {
        $root = self::ROOT;

        // .suite-embedded X — iframe-ში ჩასმული ვერსიის სტილი; Blade-ში კონტეინერს აქვს ეს კლასი
        if (preg_match('/^\.suite-embedded(?=[\s>+~]|$)\s*(.*)$/s', $p, $m)) {
            $rest = $m[1];
            [$first, $after] = $this->firstCompound($rest);
            if ($rest === '') {
                return $root . '.suite-embedded';
            }
            if (preg_match('/^(?:html|body|:root)$/', $first)) {
                return $root . '.suite-embedded' . $after;
            }
            if (preg_match('/^(?:html|body)([.:\[].*)$/', $first, $q)) {
                return $root . '.suite-embedded' . $q[1] . $after;
            }
            return $root . '.suite-embedded ' . $rest;
        }

        [$first, $after] = $this->firstCompound($p);

        if (preg_match('/^(?::root|html|body|:where\((?:html|body)\))$/', $first)) {
            return $root . $after;
        }
        if (preg_match('/^(html|body)([.:\[].*)$/', $first, $q)) {
            // body:has(...) { overflow:hidden } — თავად body-ის სტილი (მაგ. კამერის გახსნისას) რჩება როგორც არის
            if ($after === '' && str_contains($q[2], ':has(')) {
                return $p;
            }
            return $first . ' ' . $root . $after;          // body.receipt-flow main → body.receipt-flow ROOT main
        }
        // კლასი, რომელსაც JS <body>/<html>-ზე სვამს: .view-only .x → .view-only ROOT .x
        if (preg_match('/^\.([\w-]+)/', $first, $cls) && in_array($cls[1], $this->docClasses ?: ['receipt-flow'], true)) {
            return $first . ' ' . $root . $after;
        }
        if (str_starts_with($first, '::')) {                 // ::selection და მსგ.
            return $root . ' ' . $p;
        }
        return $root . ' ' . $p;
    }

    /** @return array{0:string,1:string} პირველი compound და დანარჩენი (წინ whitespace/კომბინატორით) */
    private function firstCompound(string $s): array
    {
        $s = ltrim($s);
        $depth = 0;
        $n = strlen($s);
        for ($i = 0; $i < $n; $i++) {
            $c = $s[$i];
            if ($c === '(' || $c === '[') {
                $depth++;
            } elseif ($c === ')' || $c === ']') {
                $depth--;
            } elseif ($depth === 0 && (ctype_space($c) || $c === '>' || $c === '+' || $c === '~')) {
                $after = substr($s, $i);
                $trim = ltrim($after);
                // " > x" → ">x", " x" → " x"
                if ($trim !== '' && in_array($trim[0], ['>', '+', '~'], true)) {
                    return [substr($s, 0, $i), $trim[0] . ltrim(substr($trim, 1))];
                }
                return [substr($s, 0, $i), ' ' . $trim];
            }
        }
        return [$s, ''];
    }

    private function split(string $s, string $sep): array
    {
        $parts = [];
        $depth = 0;
        $quote = null;
        $buf = '';
        $n = strlen($s);
        for ($i = 0; $i < $n; $i++) {
            $c = $s[$i];
            if ($quote) {
                if ($c === $quote) { $quote = null; }
            } elseif ($c === '"' || $c === "'") {
                $quote = $c;
            } elseif ($c === '(' || $c === '[') {
                $depth++;
            } elseif ($c === ')' || $c === ']') {
                $depth--;
            } elseif ($c === $sep && $depth === 0) {
                $parts[] = $buf;
                $buf = '';
                continue;
            }
            $buf .= $c;
        }
        $parts[] = $buf;
        return $parts;
    }

    /** url('brand/x.woff') → url('/cash-ui/cash/brand/x.woff') */
    private function urls(string $css, string $base): string
    {
        if ($base === '') {
            return $css;
        }
        return preg_replace_callback('/url\(\s*(["\']?)([^"\')]+)\1\s*\)/i', function ($m) use ($base) {
            $u = trim($m[2]);
            if (preg_match('#^(?:[a-z][a-z0-9+.-]*:|/|\#)#i', $u)) {
                return $m[0];
            }
            while (str_starts_with($u, '../')) {
                $u = substr($u, 3);
                $base = preg_replace('#[^/]+/$#', '', $base);
            }
            return 'url(' . $m[1] . $base . $u . $m[1] . ')';
        }, $css);
    }
}
