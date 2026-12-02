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
}
