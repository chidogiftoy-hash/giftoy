<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\GmFunctions;
use Illuminate\Http\Request;

class AdminFunctionController extends Controller
{
    public function index()
    {
        abort_unless(GmFunctions::isDirector(auth()->user()), 403, 'ფუნქციების ჩართვა/გამორთვა მხოლოდ დირექტორს შეუძლია.');
        $rows = [];
        foreach (GmFunctions::registry() as $f) {
            $cells = [];
            foreach (GmFunctions::ROLES as $role) {
                $cells[$role] = GmFunctions::roleHas($role, $f[0], $f[6]);
            }
            $rows[$f[1]][] = ['key' => $f[0], 'label' => $f[2], 'cells' => $cells];
        }
        return view('admin.pages.functions.index', ['rows' => $rows, 'roles' => GmFunctions::ROLES]);
    }

    public function toggle(Request $request)
    {
        abort_unless(GmFunctions::isDirector(auth()->user()), 403);
        $ok = GmFunctions::set((string) $request->input('key'), (string) $request->input('role'), $request->boolean('on'));
        return response()->json(['status' => $ok ? 1 : 0], $ok ? 200 : 422);
    }

    public function board()
    {
        $user = auth()->user();
        abort_unless(GmFunctions::isDirector($user), 403, 'დაფა მხოლოდ დირექტორისთვისაა.');
        $pins = GmFunctions::pins($user);
        $groups = [];
        $pinned = [];
        foreach (GmFunctions::registry() as [$key, $group, $label, $icon, $kind, $target, $base]) {
            $url = '/hr';
            $view = null;
            if ($kind === 'hr') {
                $view = $target;
            } else {
                try {
                    $url = route($target[0], $target[1]);
                } catch (\Throwable $e) {
                    continue;
                }
            }
            $item = ['key' => $key, 'label' => $label, 'url' => $url, 'view' => $view, 'pinned' => in_array($key, $pins, true)];
            if ($item['pinned']) {
                [$item['color'], $item['note']] = GmFunctions::status($key);
                $pinned[array_search($key, $pins, true)] = $item;
            }
            $groups[$group][] = $item;
        }
        ksort($pinned);
        return view('admin.pages.functions.board', ['groups' => $groups, 'pinned' => array_values($pinned)]);
    }

    /** მთავარ გვერდზე გარეთ გამოტანილი ღილაკების ფერები */
    public function status()
    {
        // ფერებს ხედავს დირექტორი, ადმინისტრატორი და მენეჯერი (hasRole('ადმინისტრატორი') სამივეს მოიცავს)
        $user = auth()->user();
        abort_unless($user, 403);
        // ჯგუფი და ხატულა ყველა როლს სჭირდება (ფილების ახალი სახე); პრობლემის ფერებს კი მხოლოდ მართვის როლები ხედავენ
        $seesStatus = GmFunctions::isDirector($user) || $user->hasRole('ადმინისტრატორი');
        $v = [];
        $h = [];
        foreach (GmFunctions::registry() as [$key, $group, $label, $icon, $kind, $target, $base]) {
            $st = $seesStatus ? GmFunctions::status($key) : ['none', ''];
            $st[] = $group;
            $st[] = $key;
            if ($kind === 'hr') {
                $v[$target] = $st;
            } else {
                try {
                    $h[rtrim((string) parse_url(route($target[0], $target[1]), PHP_URL_PATH), '/')] = $st;
                } catch (\Throwable $e) {
                }
            }
        }
        return response()->json(['v' => $v, 'h' => $h]);
    }

    public function pin(Request $request)
    {
        $user = auth()->user();
        abort_unless(GmFunctions::isDirector($user), 403);
        $on = GmFunctions::togglePin($user, (string) $request->input('key'));
        return response()->json(['status' => $on === null ? 0 : 1, 'on' => (bool) $on], $on === null ? 422 : 200);
    }
}
