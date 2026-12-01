<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TicketSubject;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminTicketSubjectController extends Controller
{
    public function index()
    {
        if (request()->boolean('funnel_options')) {
            $term = mb_substr(trim((string) request('q', '')), 0, 150);
            $page = max(1, (int) request('page', 1));
            $field = (string) request('field', '');
            if ($field === 'assigned_users') {
                $relation = (new TicketSubject)->users();
                $ids = \Illuminate\Support\Facades\DB::table($relation->getTable())->select($relation->getRelatedPivotKeyName());
                $query = User::with('stock')->whereIn('id', $ids)->where(function ($q) use ($term) {
                    $q->where('name', 'like', '%'.$term.'%')->orWhere('surname','like','%'.$term.'%')->orWhere('tel','like','%'.$term.'%')
                        ->orWhereHas('stock', fn ($stock) => $stock->where('address','like','%'.$term.'%'));
                })->orderBy('name')->orderBy('id');
                $map = fn ($row) => ['id'=>'user:'.$row->id, 'text'=>$row->full_name.' · '.($row->stock?->address ?? '—')];
            } elseif (in_array($field, ['id','title'], true)) {
                $query = TicketSubject::query()->where($field,'like','%'.$term.'%')->orderBy($field)->orderBy('id');
                $map = fn ($row) => ['id'=>$field === 'title' ? 'subject:'.$row->id : (string) $row->id, 'text'=>$field === 'id' ? '#'.$row->id : $row->title];
            } else { return response()->json(['results'=>[], 'pagination'=>['more'=>false]]); }
            $rows = $query->offset(($page-1)*30)->limit(31)->get();
            return response()->json(['results'=>$rows->take(30)->map($map)->values(), 'pagination'=>['more'=>$rows->count()>30]]);
        }
        if (request()->boolean('filters_data')) {
            return $this->getTicketSubjectsForAjax();
        }
        return view('admin.pages.settings.ticket_subjects.index');
    }

    public function getTicketSubjectsForAjax(): JsonResponse
    {
        return Datatables()->of(TicketSubject::query()->with('users.stock')->latest())
            ->addIndexColumn()
            ->filterColumn('id', fn ($q, $term) => $q->where('id', $term))
            ->filterColumn('title', function ($q, $term) {
                if (str_starts_with($term, 'subject:')) { $q->where('id', substr($term, 8)); }
                else { $q->where('title', 'like', '%'.$term.'%'); }
            })
            ->filterColumn('assigned_users', function ($q, $term) {
                if (str_starts_with($term, 'user:')) { $q->whereHas('users', fn ($users) => $users->where('users.id', substr($term, 5))); return; }
                $q->whereHas('users', function ($users) use ($term) {
                    foreach (preg_split('/\s+/u', trim($term), -1, PREG_SPLIT_NO_EMPTY) as $word) {
                        $users->where(function ($person) use ($word) {
                            $person->where('name','like','%'.$word.'%')->orWhere('surname','like','%'.$word.'%')
                                ->orWhere('tel','like','%'.$word.'%')
                                ->orWhereHas('stock', fn ($stock) => $stock->where('address','like','%'.$word.'%'));
                        });
                    }
                });
            })
            ->addColumn('assigned_users', fn ($subject) => $subject->users->map(fn ($user) => e($user->full_name).' — '.e($user->stock?->address ?? ''))->implode('<br>'))
            ->addColumn('action', fn ($data) => '<a class="btn btn-primary btn-sm" href="'.e(route('admin.settings.ticket_subjects.edit', $data->id)).'">რედაქტირება</a>')
            ->rawColumns(['assigned_users','action'])
            ->make(true);
    }

    public function edit($id): View
    {
        $ticketSubject = TicketSubject::findOrFail($id);
        $users = User::role([2,5,7,8,9])->get();
        return view('admin.pages.settings.ticket_subjects.edit', compact('ticketSubject','users'));
    }

    public function update(Request $request, $id)
    {
        $ticketSubject = TicketSubject::findOrFail($id);
        $ticketSubject->update($request->except('user_ids'));
        $ticketSubject->users()->sync($request->user_ids ?? []);
        return redirect()->to(route('admin.settings.ticket_subjects.index'))->with('success','საკითხის სათაური წარმატებით განახლდა!');
    }

    private function extractCoordinates($url)
    {
        if (preg_match('/@(-?\d+\.\d+),(-?\d+\.\d+),/', $url, $matches)) {
            return ['lat' => floatval($matches[1]), 'lng' => floatval($matches[2])];
        }
        return null;
    }

    public function delete(Request $request): JsonResponse
    {
        try {
            Service::findOrFail($request->id)->delete();
            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception) {
            return jsonResponse(['status' => 0]);
        }
    }
}
