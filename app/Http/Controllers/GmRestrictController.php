<?php

namespace App\Http\Controllers;

use App\Services\GmRestrict;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GmRestrictController extends Controller
{
    /* ---------------- მომხმარებლის მხარე ---------------- */

    protected function uid(Request $request): ?int
    {
        $id = auth()->id() ?: $request->session()->get('gm_restrict_uid');
        return $id ? (int) $id : null;
    }

    protected function current(int $uid)
    {
        return GmRestrict::active($uid)->first() ?: GmRestrict::recentWarning($uid);
    }

    public function page(Request $request)
    {
        $uid = $this->uid($request);
        $r = $uid ? $this->current($uid) : null;
        if (!$r) {
            return redirect('/');
        }
        if (auth()->id() && !$r->acknowledged_at) {
            DB::table(GmRestrict::T)->where('id', $r->id)->update(['acknowledged_at' => now()]);
        }
        $appeal = DB::table(GmRestrict::A)->where('restriction_id', $r->id)->orderByDesc('id')->first();
        return view('gm.restrict.page', ['r' => $r, 'appeal' => $appeal, 'mode' => 'status']);
    }

    public function appealForm(Request $request)
    {
        $uid = $this->uid($request);
        $r = $uid ? $this->current($uid) : null;
        if (!$r) {
            return redirect('/');
        }
        if (DB::table(GmRestrict::A)->where('restriction_id', $r->id)->exists()) {
            return redirect('/account-restricted');
        }
        $tel = optional(DB::table('users')->where('id', $uid)->first())->tel;
        return view('gm.restrict.page', ['r' => $r, 'appeal' => null, 'mode' => 'appeal', 'tel' => $tel]);
    }

    public function appealStore(Request $request)
    {
        $uid = $this->uid($request);
        $r = $uid ? $this->current($uid) : null;
        if (!$r) {
            return redirect('/');
        }
        $data = $request->validate([
            'text'  => 'required|string|min:10|max:1000',
            'phone' => 'nullable|string|max:40',
        ], [
            'text.required' => 'დაწერეთ, რატომ არ ეთანხმებით.',
            'text.min' => 'ტექსტი ძალიან მოკლეა (მინიმუმ 10 სიმბოლო).',
        ]);
        if (!DB::table(GmRestrict::A)->where('restriction_id', $r->id)->exists()) {
            DB::table(GmRestrict::A)->insert([
                'restriction_id' => $r->id, 'user_id' => $uid, 'text' => $data['text'],
                'phone' => $data['phone'] ?? null, 'status' => 'pending',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        return redirect('/account-restricted')->with('gmr_ok', 'გასაჩივრება მიღებულია.');
    }

    public function ack(Request $request, $id)
    {
        if (auth()->id()) {
            DB::table(GmRestrict::T)->where('id', (int) $id)->where('user_id', auth()->id())->update(['acknowledged_at' => now()]);
        }
        return response()->json(['ok' => 1]);
    }

    public function myWarnings(Request $request)
    {
        $uid = (int) auth()->id();
        $rows = DB::table(GmRestrict::T)->where('user_id', $uid)->where('created_at', '>', now()->subDays(365))
            ->orderByDesc('id')->get(['id', 'type', 'scope', 'ends_at', 'acknowledged_at', 'lifted_at', 'lift_reason', 'created_at']);
        $appeals = DB::table(GmRestrict::A)->whereIn('restriction_id', $rows->pluck('id'))->get()->keyBy('restriction_id');
        $current = $this->current($uid);
        return view('gm.restrict.mine', ['rows' => $rows, 'appeals' => $appeals, 'currentId' => $current->id ?? null]);
    }

    /* ---------------- ადმინის მხარე ---------------- */

    public function adminIndex(Request $request)
    {
        $tab = in_array($request->get('tab'), ['appeals', 'active', 'history', 'new'], true) ? $request->get('tab') : 'appeals';
        $u = fn ($q) => $q->leftJoin('users as u', 'u.id', '=', 'r.user_id')->leftJoin('users as c', 'c.id', '=', 'r.created_by');
        $cols = ['r.*', 'u.name as u_name', 'u.surname as u_surname', 'u.tel as u_tel', 'c.name as c_name', 'c.surname as c_surname'];

        $appeals = DB::table(GmRestrict::A . ' as a')
            ->join(GmRestrict::T . ' as r', 'r.id', '=', 'a.restriction_id')
            ->leftJoin('users as u', 'u.id', '=', 'a.user_id')->leftJoin('users as c', 'c.id', '=', 'r.created_by')
            ->where('a.status', 'pending')->orderBy('a.id')
            ->get(['a.*', 'r.type', 'r.scope', 'r.reason_code', 'r.internal_note', 'r.ends_at', 'r.created_at as r_created',
                'u.name as u_name', 'u.surname as u_surname', 'u.tel as u_tel', 'c.name as c_name', 'c.surname as c_surname']);
        foreach ($appeals as $a) {
            $a->prior = DB::table(GmRestrict::T)->where('user_id', $a->user_id)->count();
        }
        $now = now();
        $active = $u(DB::table(GmRestrict::T . ' as r'))->where('r.type', '!=', 'warning')->whereNull('r.lifted_at')
            ->where(function ($q) use ($now) { $q->whereNull('r.ends_at')->orWhere('r.ends_at', '>', $now); })
            ->orderByDesc('r.id')->limit(300)->get($cols);
        $history = $u(DB::table(GmRestrict::T . ' as r'))->orderByDesc('r.id')->limit(200)->get($cols);
        $prefill = null;
        $pid = $request->get('user') ?: $request->session()->getOldInput('user_id');
        if ($pid) {
            $prefill = DB::table('users')->where('id', (int) $pid)->first(['id', 'name', 'surname', 'tel']);
            if ($prefill) { $tab = 'new'; }
        }
        return view('gm.restrict.admin', [
            'tab' => $tab, 'appeals' => $appeals, 'active' => $active, 'history' => $history, 'prefill' => $prefill,
            'reasons' => GmRestrict::reasons(), 'scopes' => GmRestrict::scopes(), 'types' => GmRestrict::types(),
        ]);
    }

    public function adminUsers(Request $request)
    {
        $q = trim((string) $request->get('q'));
        if (mb_strlen($q) < 3) {
            return response()->json([]);
        }
        $digits = preg_replace('/\D+/', '', $q);
        $rows = DB::table('users')->where(function ($w) use ($q, $digits) {
            if (strlen($digits) >= 3) { $w->orWhere('tel', 'like', '%' . $digits . '%'); }
            $w->orWhere(DB::raw("CONCAT(COALESCE(name,''),' ',COALESCE(surname,''))"), 'like', '%' . $q . '%');
        })->orderByDesc('id')->limit(15)->get(['id', 'name', 'surname', 'tel']);
        foreach ($rows as $row) {
            $row->orders = DB::table('orders')->where('user_id', $row->id)->count();
            $row->prior = DB::table(GmRestrict::T)->where('user_id', $row->id)->count();
            $row->active = GmRestrict::active((int) $row->id)->count();
            $row->staff = GmRestrict::isStaff(\App\Models\User::find($row->id)) ? 1 : 0;
        }
        return response()->json($rows);
    }

    public function adminStore(Request $request)
    {
        $data = $request->validate([
            'user_id' => 'required|integer|exists:users,id',
            'type' => 'required|in:warning,temporary,full',
            'scope' => 'nullable|in:order,review,card,login',
            'days' => 'nullable|in:1,3,7,30,date',
            'until' => 'nullable|date',
            'reason_code' => 'required|in:' . implode(',', array_keys(GmRestrict::reasons())),
            'internal_note' => 'required|string|min:5|max:3000',
            'sms' => 'nullable',
        ], [
            'user_id.required' => 'აირჩიეთ მომხმარებელი.',
            'internal_note.required' => 'აღწერეთ, რა მოხდა.',
            'internal_note.min' => 'აღწერა ძალიან მოკლეა.',
        ]);
        $user = \App\Models\User::find($data['user_id']);
        if ((int) $user->id === (int) auth()->id()) {
            return back()->withInput()->withErrors(['user_id' => 'საკუთარ ანგარიშზე შეზღუდვის დადება არ შეიძლება.']);
        }
        $isStaff = GmRestrict::isStaff($user);
        $scope = null; $ends = null;
        if ($data['type'] === 'full') {
            $scope = $isStaff ? 'card' : 'login';
        } elseif ($data['type'] === 'temporary') {
            $scope = $data['scope'] ?? 'order';
            if ($isStaff && $scope === 'login') {
                $scope = 'card'; // თანამშრომელი მუშაობას აგრძელებს
            }
            if (($data['days'] ?? '') === 'date') {
                if (empty($data['until'])) {
                    return back()->withInput()->withErrors(['until' => 'მიუთითეთ თარიღი.']);
                }
                $ends = \Carbon\Carbon::parse($data['until'])->endOfDay();
                if ($ends->isPast()) {
                    return back()->withInput()->withErrors(['until' => 'თარიღი წარსულშია.']);
                }
            } else {
                $ends = now()->addDays((int) ($data['days'] ?? 7));
            }
        }
        $id = DB::table(GmRestrict::T)->insertGetId([
            'user_id' => $user->id, 'type' => $data['type'], 'scope' => $scope, 'reason_code' => $data['reason_code'],
            'internal_note' => $data['internal_note'], 'created_by' => auth()->id(), 'ends_at' => $ends,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        if ($request->boolean('sms')) {
            if ($data['type'] === 'warning') {
                $t = 'giftoy.ge: თქვენს ანგარიშზე დაფიქსირდა საიტის წესების შესაძლო დარღვევა. ანგარიში არ არის შეზღუდული. დეტალები: giftoy.ge/account-restricted';
            } else {
                $t = 'giftoy.ge: საიტის წესების შესაძლო დარღვევის გამო ' . GmRestrict::scopeText($scope) . ' შეზღუდულია'
                    . ($ends ? ' ' . $ends->format('d.m.Y') . '-მდე' : '') . '. გასაჩივრება: giftoy.ge/account-restricted';
            }
            GmRestrict::sms($user->id, $t);
        }
        $label = $data['type'] === 'warning' ? 'გაფრთხილება მიეცა' : 'ანგარიში შეიზღუდა';
        return redirect()->route('admin.customer_restrictions.index', ['tab' => $data['type'] === 'warning' ? 'history' : 'active'])
            ->with('success', $label . ': ' . trim($user->name . ' ' . $user->surname) . ' (#' . $id . ')');
    }

    public function adminLift(Request $request, $id)
    {
        $r = DB::table(GmRestrict::T)->where('id', (int) $id)->first();
        abort_unless($r, 404);
        if (!$r->lifted_at) {
            DB::table(GmRestrict::T)->where('id', $r->id)->update([
                'lifted_at' => now(), 'lifted_by' => auth()->id(),
                'lift_reason' => mb_substr((string) $request->get('reason', 'ადმინისტრატორმა მოხსნა'), 0, 500), 'updated_at' => now(),
            ]);
            if ($r->type !== 'warning') {
                GmRestrict::sms($r->user_id, 'giftoy.ge: თქვენს ანგარიშზე შეზღუდვა მოხსნილია.');
            }
        }
        return back()->with('success', 'შეზღუდვა მოიხსნა.');
    }

    public function adminDecide(Request $request, $id)
    {
        $a = DB::table(GmRestrict::A)->where('id', (int) $id)->first();
        abort_unless($a, 404);
        $data = $request->validate([
            'action' => 'required|in:accept,reject',
            'note' => 'nullable|string|max:1000',
        ]);
        if ($data['action'] === 'reject' && trim((string) ($data['note'] ?? '')) === '') {
            return back()->withErrors(['note' => 'უარის მიზეზი აუცილებელია.']);
        }
        if ($a->status === 'pending') {
            DB::table(GmRestrict::A)->where('id', $a->id)->update([
                'status' => $data['action'] === 'accept' ? 'accepted' : 'rejected', 'decided_by' => auth()->id(),
                'decision_note' => $data['note'] ?? null, 'decided_at' => now(), 'updated_at' => now(),
            ]);
            if ($data['action'] === 'accept') {
                DB::table(GmRestrict::T)->where('id', $a->restriction_id)->whereNull('lifted_at')->update([
                    'lifted_at' => now(), 'lifted_by' => auth()->id(), 'lift_reason' => 'გასაჩივრება დაკმაყოფილდა', 'updated_at' => now(),
                ]);
                GmRestrict::sms($a->user_id, 'giftoy.ge: თქვენი გასაჩივრება დაკმაყოფილდა, შეზღუდვა მოხსნილია.');
            } else {
                GmRestrict::sms($a->user_id, 'giftoy.ge: თქვენი გასაჩივრება განხილულია. გადაწყვეტილება ძალაში რჩება. დეტალები: giftoy.ge/account-restricted');
            }
        }
        return back()->with('success', $data['action'] === 'accept' ? 'გასაჩივრება დაკმაყოფილდა, შეზღუდვა მოიხსნა.' : 'გასაჩივრებაზე უარი ეთქვა.');
    }
}
