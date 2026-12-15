<?php
namespace App\Http\Controllers\Admin;
use App\Models\Ticket;
use App\Models\TicketSubject;
use App\Models\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Carbon\Carbon;
use App\Services\MessageService;
use Illuminate\Support\Str;
class AdminTicketController extends Controller
{
    public function index()
    {
        return view('admin.pages.tickets.index');
    }
    /** ჩატის ობიექტის (s123) თანამშრომლები; null — ფილტრი არ ვრცელდება (უცნობი ან სხვისი ობიექტი) */
    private function gmChatMembers(string $unit): ?array
    {
        if (!preg_match('/^s\d+$/', $unit)) {
            return null;
        }
        try {
            $a = \App\Services\Chat\ChatAccess::for(auth()->user());
            return $a->staff() && $a->can($unit) ? array_map('intval', $a->members($unit)) : null;
        } catch (\Throwable $e) {
            return null;
        }
    }

    public function getProductsForAjax(Request $request)
    {
        $tickets = Ticket::query()->with('users','subject','ticket_messages.user.stock')->latest();
        Ticket::gmNotBug($tickets); // „პრობლემის დაფიქსირება“ — მხოლოდ HR-ის „პრობლემებში“
        if(currentUser()->hasRole('თანამშრომელი')  || currentUser()->hasRole('საწყობის თანამშრომელი')){
            $tickets->whereHas('users', function ($q) {
                $q->where('users.id', currentUser()->id);
            });
        }
        // 2026-12-15: ჩატიდან „მიმდინარე საკითხი“ → მხოლოდ ამ ობიექტის თანამშრომლების საკითხები
        if ($request->filled('chat') && ($ids = $this->gmChatMembers((string) $request->input('chat'))) !== null) {
            $tickets->whereHas('users', fn ($u) => $u->whereIn('users.id', $ids ?: [0]));
        }
        if ($request->boolean('funnel_options')) {
            return $this->ticketFunnelOptions($request, clone $tickets);
        }
        if ($request->status && !$request->input('columns.5.search.value')) {
            $tickets->whereIn('status', $request->status);
        }
        return Datatables()->of($tickets)
            ->filterColumn('id', fn ($q, $term) => $q->where('tickets.id', $term))
            ->filterColumn('formatted_sender_user', function ($q, $term) {
                $q->whereHas('ticket_messages', function ($messages) use ($term) {
                    $relation = (new Ticket)->ticket_messages();
                    $table = $relation->getRelated()->getTable();
                    $foreign = $relation->getQualifiedForeignKeyName();
                    $parent = (new Ticket)->qualifyColumn($relation->getLocalKeyName());
                    $messages->where($table.'.id', function ($first) use ($table, $foreign, $parent) {
                        $first->selectRaw('MIN('.$table.'.id)')->from($table)->whereColumn($foreign, $parent);
                    })->whereHas('user', fn ($users) => str_starts_with($term, 'user:') ? $users->where('users.id', substr($term, 5)) : $this->filterTicketPerson($users, $term));
                });
            })
            ->filterColumn('formatted_text', function ($q, $term) {
                $q->whereHas('ticket_messages', fn ($m) => str_starts_with($term, 'message:') ? $m->where('id', substr($term, 8)) : $m->where('message', 'like', '%'.$term.'%'));
            })
            ->filterColumn('formatted_title', function ($q, $term) {
                if (str_starts_with($term, 'subject:')) { $q->where('subject_id', substr($term, 8)); return; }
                if (str_starts_with($term, 'title:')) { $q->whereDoesntHave('subject')->where('title', substr($term, 6)); return; }
                $q->where(function ($title) use ($term) {
                    $title->whereHas('subject', fn ($subject) => $subject->where('title', 'like', '%'.$term.'%'))
                        ->orWhere(function ($custom) use ($term) {
                            $custom->whereDoesntHave('subject')->where('title', 'like', '%'.$term.'%');
                        });
                });
            })
            ->filterColumn('user_full_name', fn ($q, $term) => $q->whereHas('users', fn ($users) => str_starts_with($term, 'user:') ? $users->where('users.id', substr($term, 5)) : $this->filterTicketPerson($users, $term)))
            ->filterColumn('formatted_status', function ($q, $term) {
                $labels = ['cancel'=>'გაუქმებული','pending'=>'მიმდინარე','preparing'=>'მუშავდება','done'=>'შესრულებული','completed'=>'დასრულებული','show_user'=>'შენიშვნა'];
                $matches = array_keys(array_filter($labels, fn ($label, $key) => mb_stripos($label, $term) !== false || stripos($key, $term) !== false, ARRAY_FILTER_USE_BOTH));
                $q->whereIn('status', $matches);
            })
            ->filterColumn('formatted_date', function ($q, $term) {
                if (str_starts_with($term, 'range:')) {
                    $dates = explode('|', substr($term, 6));
                    foreach ([0 => '>=', 1 => '<='] as $i => $operator) {
                        $value = $dates[$i] ?? '';
                        if ($value !== '') {
                            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) { $q->whereRaw('1 = 0'); return; }
                            try { $date = Carbon::createFromFormat('!Y-m-d', $value); }
                            catch (\Throwable $e) { $q->whereRaw('1 = 0'); return; }
                            if ($date->format('Y-m-d') !== $value) { $q->whereRaw('1 = 0'); return; }
                            $q->whereDate('created_at', $operator, $value);
                        }
                    }
                } else {
                    $q->whereRaw("DATE_FORMAT(created_at, '%d.%m.%Y %H:%i') LIKE ?", ['%'.$term.'%']);
                }
            })
            ->addIndexColumn()
            ->addColumn('user_full_name', function ($data) {
                // სტრიქონი რომ ძალიან მაღალი არ იყოს: პირველი სამი სახელი, დანარჩენი — მინიშნებაში
                $names = $data->users->map(fn ($user) => e($user->full_name))->values();
                $html = $names->take(3)->implode('<br>');
                if ($names->count() > 3) {
                    $html .= '<br><span class="text-muted" title="' . $names->slice(3)->implode(', ') . '">+ ' . ($names->count() - 3) . ' სხვა</span>';
                }
                return $html;
            })
            ->addColumn('formatted_date', function ($data) {
               $html = Carbon::parse($data->created_at)->format('d.m.Y H:i');
                return $html;
            })
            ->addColumn('formatted_title', function ($data) {
               $html = e($data->title);
              if($data->subject_id){
                $html = e($data->subject?->title ?? $data->title);
              }
               if($data->status == 'show_user'){
                $html.= ' <i style="color:red;font-size:21px" class="fa fa-exclamation-triangle" aria-hidden="true"></i>';
               }
                return $html;
            })
            ->addColumn('formatted_sender_user', function ($data) {
                $sender = $data->ticket_messages->sortBy('id')->first()?->user;
                $html = e($sender?->full_name ?? '—').'<br>'.e($sender?->stock?->address ?? '').'<br>'.e($sender?->tel ?? '');
                return $html;
            })
            ->addColumn('formatted_text', function ($data) {
                $userPivot = $data->users()
                    ->where('users.id', auth()->id())
                    ->first();
                $isUnread = $userPivot && $userPivot->pivot->is_unread == 1;
                $html = '<span style="'.($isUnread ? 'font-weight:bold;' : '').'">'.e(Str::words(strip_tags($data->ticket_messages()->latest()->first()?->message ?? ''), 10, '...')).'</span>';
                return $html;
            })
            ->addColumn('formatted_status', function ($data) {
                $labels = ['cancel'=>'გაუქმებული','pending'=>'მიმდინარე','preparing'=>'მუშავდება','done'=>'შესრულებული','completed'=>'დასრულებული','show_user'=>'შენიშვნა'];
                $badge  = ['pending'=>'bg-warning','done'=>'bg-info','preparing'=>'bg-info','completed'=>'bg-success','show_user'=>'bg-success','cancel'=>'bg-danger'];
                return '<span id="status-badge"
                                            class="badge '.$badge[$data->status].' me-3">
                                            '.$labels[$data->status].'
                                        </span>';
            })
            ->addColumn('action', function ($data) {
//                $html = '';
                $html = $btn = '';
                $html = $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1 product-show" data-bs-toggle="tooltip" data-bs-placement="top" title="დათვალიერება" href="'.route('admin.tickets.show',$data->id).'"><i class="fa fa-eye"></i></a>';
                return $html;
            })
//             ->addColumn('action', function ($data) {
// //                $html = '';
//                 $html = $btn = '';
//                 $html = $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1 product-show" data-bs-toggle="tooltip" data-bs-placement="top" title="დათვალიერება" href="'.route('admin.tickets.show',$data->id).'"><i class="fa fa-eye"></i></a>';
//                 return $html;
//             })
            ->rawColumns(['seo_status','formatted_status', 'action','formatted_sender_user','user_full_name','formatted_text','formatted_title'])
            ->make(true);
    }
    public function create()
    {
        $users = User::role([2,5,7,8])->get();
      $ticketSubjects = TicketSubject::all();
        return view('admin.pages.tickets.create',compact('users','ticketSubjects'));
    }
    public function createAdmin()
    {
        $users = User::role([2,5,7,8])->get();
        $ticketSubjects = TicketSubject::all();
        return view('admin.pages.tickets.create_admin',compact('users','ticketSubjects'));
    }
    public function store(Request $request,MessageService $messageService)
    {
        $data = $request->validate([
             'title' => '',
            'message'  => 'required',
            'subject_id' => '',
            'image'   => 'nullable|image|max:10240',
            'communication' => 'required|in:text,call,private',
            'phone'         => '',
            'priority'      => '',
            'user_ids' => ''
        ]);
        $userId = 229;
        $data['user_ids'] = [$userId,currentUser()->id];
        // if(currentUser()->hasRole('ადმინისტრატორი')){
        //     $userId = $data['user_ids'][0];
        // }
        // return $data['user_ids'];
        $user = User::findOrFail($userId);
        $ticket = Ticket::create([
            'title' => $request->title,
            'subject_id' => $request->subject_id,
            'phone' => $data['phone'],
            'communication' => $data['communication'],
            'priority' => $data['priority'],
            //'title' => $data['title']
        ]);
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')
                ->store('ticket_messages', 'public'); // storage/app/public/ticket_messages/…
        }
        $ticket->ticket_messages()->create([
            'message' => $request->message,
            'image'   => $data['image']  ?? null,
            'user_id' => currentUser()->id
        ]);
        $ticket->ticket_status_logs()->create([
            'user_id' => currentUser()->id,
            'status' => 'pending'
        ]);
        if($request->subject_id){
            $subject = TicketSubject::with('users')->findOrFail($request->subject_id);
            $text = 'თქვენ დაგემატათ საკითხი, '.route('admin.tickets.show',$ticket->id);
            foreach ($subject->users as $user) {
                $ticket->users()->syncWithoutDetaching([$user->id]);
                $messageService->sms($user->tel, $text);
            }
        }
      $ticket->users()->syncWithoutDetaching([currentUser()->id]);
        // if(currentUser()->hasRole('ადმინისტრატორი')){
            //$ticket->users()->sync($data['user_ids']);
        // }
        $text = 'თქვენ დაგემატათ საკითხი, '.route('admin.tickets.show',$ticket->id);
        User::whereIn('id', $data['user_ids'])
        ->pluck('tel')                 // მხოლოდ ტელეფონები
        ->filter()                     // გაუქრს null / ''
        ->each(fn ($tel) => $messageService->sms($tel, $text));
        return redirect()->to(route('admin.tickets.index'))->with('success','საკითხი წარმატებით დარეგისტრირდა!');
    }
    public function show($id)
    {
        $ticket = Ticket::findOrFail($id);
        $ticket->users()
        ->updateExistingPivot(auth()->id(), ['is_unread' => 0]);
        // return $ticket;
        // if($ticket->status == 'pending' && $ticket->users->contains(currentUser()->id)){
        //     tap($ticket->update(['status' => 'preparing']));
        //     tap($ticket->ticket_status_logs()->create([
        //         'user_id' => currentUser()->id,
        //         'status' => 'preparing'
        //     ]));
        // }
        $ticket->ticket_view_logs()->create([
            'user_id' => currentUser()->id,
        ]);
        $allUsers = User::role([2,5,7,8,9])->get();
        return view('admin.pages.tickets.show',compact('ticket','allUsers'));
    }
    public function messageStore(Request $request,MessageService $messageService,$id)
    {
        $data = $request->validate([
            'message'  => 'required',
        ]);
        $ticket = Ticket::findOrFail($id);
        $data['image'] = null;
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')
                ->store('ticket_messages', 'public'); // storage/app/public/ticket_messages/…
        }
        // return $userIds;
        $ticket->ticket_messages()->create([
            'message' => $request->message,
            'user_id' => currentUser()->id,
            'image' => $data['image']
        ]);
        $text = 'ახალი შეტყობინება საკითხზე, '.route('admin.tickets.show',$ticket->id);
        $ticket->users()
        ->update(['is_unread' => 1]);
        $userIds = $ticket->users()
            ->where('users.id', '!=', currentUser()->id) // ← აქ დავაკონკრეტეთ
            ->pluck('users.id') // ← აქაც
            ->all();
        User::whereIn('id', $userIds)
        ->pluck('tel')                 // მხოლოდ ტელეფონები
        ->filter()                     // გაუქრს null / ''
        ->each(fn ($tel) => $messageService->sms($tel, $text));
        return redirect()->back();
    }
    public function update(Request $request, Ticket $ticket)
    {
        $data = $request->validate([
            'status' => 'required|in:pending,completed,done,preparing,cancel,show_user',
        ]);
        $ticket->ticket_status_logs()->create([
            'user_id' => currentUser()->id,
            'status' => $data['status']
        ]);
        $ticket->update($data);
        $badge  = ['pending'=>'bg-warning','done'=>'bg-info','preparing'=>'bg-info','completed'=>'bg-success','show_user'=>'bg-success','cancel'=>'bg-danger'];
        // თუ JSON‑ს ითხოვს (AJAX), დავაბრუნოთ ახალი label‑ი და badge‑ის კლასი
        // if ($request->wantsJson()) {
            return response()->json([
                'status'      => $data['status'],
                'redirect_url'      => route('admin.tickets.index'),
                'label'       => __('tickets.status.'.$data['status']),
                'badge_class' => [
                    'pending'        => 'bg-warning',
                    'completed' => 'bg-success',
                    'show_user' => 'bg-success',
                    'cancel'=>'bg-danger',
                    'done'=>'bg-info',
                    'preparing'=>'bg-info'
                ][$data['status']],
            ]);
        // }
        return back()->with('success', 'სტატუსი შეიცვალა!');
    }
    public function userStore(Request $request, Ticket $ticket,MessageService $messageService)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);
        $userId = $request->input('user_id');
        $user = User::findOrFail($userId);
        if (!$ticket->users->contains($userId)) {
            $ticket->users()->attach($userId);
        }
        $text = 'თქვენ დაგემატათ საკითხი, '.route('admin.tickets.show',$ticket->id);
        $messageService->sms($user->tel,$text);
        return response()->json(['success' => true]);
    }
    public function userDestroy(Ticket $ticket, User $user)
    {
        $ticket->users()->detach($user->id);
        return response()->json(['success' => true]);
    }
    private function ticketFunnelOptions(Request $request, $tickets): \Illuminate\Http\JsonResponse
    {
        $field = (string) $request->input('field', '');
        $term = mb_substr(trim((string) $request->input('q', '')), 0, 150);
        $page = max(1, (int) $request->input('page', 1));
        $ids = $tickets->reorder()->select((new Ticket)->qualifyColumn('id'));
        $relation = (new Ticket)->ticket_messages();
        $messageModel = $relation->getRelated();
        $messages = $messageModel->newQuery()->whereIn($relation->getForeignKeyName(), clone $ids);
        if ($field === 'id') {
            $query = Ticket::query()->whereIn('id', clone $ids)->where('id', 'like', '%'.$term.'%')->orderByDesc('id');
            $map = fn ($row) => ['id' => (string) $row->id, 'text' => '#'.$row->id];
        } elseif ($field === 'user_full_name' || $field === 'formatted_sender_user') {
            if ($field === 'user_full_name') {
                $users = (new Ticket)->users();
                $userIds = \Illuminate\Support\Facades\DB::table($users->getTable())
                    ->whereIn($users->getForeignPivotKeyName(), clone $ids)->select($users->getRelatedPivotKeyName());
            } else {
                $firstIds = (clone $messages)->selectRaw('MIN(id)')->groupBy($relation->getForeignKeyName());
                $userIds = $messageModel->newQuery()->whereIn('id', $firstIds)->select('user_id');
            }
            $query = User::query()->with('stock')->whereIn('id', $userIds);
            $this->filterTicketPerson($query, $term);
            $query->orderBy('name')->orderBy('id');
            $map = fn ($row) => ['id' => 'user:'.$row->id, 'text' => $row->full_name.' · '.($row->stock?->address ?? '—').' · '.($row->tel ?? '')];
        } elseif ($field === 'formatted_text') {
            $query = $messages->where('message', 'like', '%'.$term.'%')->orderByDesc('id');
            $map = fn ($row) => ['id' => 'message:'.$row->id, 'text' => '#'.$row->getAttribute($relation->getForeignKeyName()).' · '.Str::limit(strip_tags($row->message ?? ''), 180)];
        } elseif ($field === 'formatted_title') {
            $query = TicketSubject::query()
                ->where('title', 'like', '%'.$term.'%')
                ->orderBy('title')->orderBy('id');
            $map = fn ($row) => ['id' => 'subject:'.$row->id, 'text' => $row->title];
        } else {
            return response()->json(['results' => [], 'pagination' => ['more' => false]]);
        }
        $rows = $query->offset(($page - 1) * 30)->limit(31)->get();
        return response()->json(['results' => $rows->take(30)->map($map)->values(), 'pagination' => ['more' => $rows->count() > 30]]);
    }

    private function filterTicketPerson($query, string $term): void
    {
        foreach (preg_split('/\s+/u', trim($term), -1, PREG_SPLIT_NO_EMPTY) as $word) {
            $query->where(function ($person) use ($word) {
                $person->where('name', 'like', '%'.$word.'%')
                    ->orWhere('surname', 'like', '%'.$word.'%')
                    ->orWhere('tel', 'like', '%'.$word.'%')
                    ->orWhereHas('stock', fn ($stock) => $stock->where('address', 'like', '%'.$word.'%'));
            });
        }
    }
}
