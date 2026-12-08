<?php
// გვერდითი მენიუს შემოწმება ატვირთვის შემდეგ: მხოლოდ კითხულობს, ფაილებს არ წერს (Blade-ს თავად აკომპილებს მეხსიერებაში).
require '/var/www/vendor/autoload.php';
$app = require '/var/www/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$users = [];
foreach (['დირექტორი', 'მენეჯერი', 'თანამშრომელი'] as $role) {
    try {
        $x = App\Models\User::role($role)->where('is_admin', 1)->first();
        if ($x) {
            $users[$role] = $x;
        }
    } catch (Throwable $e) {
        echo "ROLE $role: ", get_class($e), "\n";
    }
}
$compiler = new Illuminate\View\Compilers\BladeCompiler(new Illuminate\Filesystem\Filesystem, sys_get_temp_dir());
$php = $compiler->compileString(file_get_contents(resource_path('views/admin/partials/nav.blade.php')));
$ok = false;
foreach ($users as $role => $u) {
    auth()->setUser($u);
    $__env = app('view');
    $render = function () use ($php, $__env) {
        ob_start();
        try {
            eval('?>' . $php);
        } catch (Throwable $e) {
            ob_end_clean();
            throw $e;
        }
        return ob_get_clean();
    };
    $h = $render();
    preg_match_all('#<div class="gn-t"[^>]*>([^<]*)</div>#u', $h, $m);
    $heads = array_map('trim', $m[1]);
    echo $role, ': items=', substr_count($h, 'class="gn-i"'), ' promo=', substr_count($h, 'data-gt-promo="'), "\n  ", implode(' | ', $heads), "\n";
    if (in_array('HR', $heads, true)) {
        $ok = true;
    }
}
echo 'discrepancy model: ', class_exists(\App\Models\OrderDiscrepancy::class) ? 'yes' : 'NO', "\n";
echo $ok ? "MENU_SMOKE_OK\n" : "MENU_SMOKE_FAIL\n";
