<?php
namespace App\Http\Controllers\Career;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;
use Carbon\Carbon;

/** The original HTML's visual UI backed by the existing Giftoy career_states row. */
class OriginalExactCareerController extends BladeCareerController
{
    private function stored(): array
    {
        $row = DB::table('career_states')->where('id', 1)->first();
        $defaults = ['nid'=>100, 'role'=>'manager', 'templates'=>[], 'vacancies'=>[], 'cands'=>[], 'stats'=>[], 'sms'=>[], 'log'=>[]];
        $state = array_replace($defaults, json_decode($row->state ?? '{}', true) ?: []);
        foreach (['templates','vacancies','cands','log'] as $key) {
            if (!is_array($state[$key] ?? null)) $state[$key] = [];
            $state[$key] = array_values($state[$key]);
        }
        foreach (['stats','sms'] as $key) if (!is_array($state[$key] ?? null)) $state[$key] = [];
        $state['nid'] = max(100, (int)($state['nid'] ?? 100));
        return [$state, (int)($row->revision ?? 0)];
    }

    private function liveBranches(): array
    {
        $cities1=[]; $cities2=[];
        foreach (DB::table('cities')->select('delivo_id','trackings_city_id','city_ka')->get() as $c) {
            if ($c->delivo_id !== null) $cities1[(string)$c->delivo_id]=$c->city_ka;
            if ($c->trackings_city_id !== null) $cities2[(string)$c->trackings_city_id]=$c->city_ka;
        }
        $branches=[];
        foreach (DB::table('stocks')->select('id','title','address','delivo_city_id','trackings_city_id')
            ->where('is_published',1)->orderBy('id')->get() as $b) {
            $city=$cities1[(string)$b->delivo_city_id]??$cities2[(string)$b->trackings_city_id]??$b->title;
            $branches[]=['id'=>'b'.$b->id, 'city'=>$city,'name'=>$b->title,'addr'=>$b->address ?: ''];
        }
        return $branches;
    }

    public function originalPublic(Request $request)
    {
        abort(404); // 2026-12-13: მფლობელის თხოვნით კარიერა გარედან დახურულია (ვაკანსიები და განაცხადი არ ჩანს)
        [$s,$revision]=$this->stored();
        // No confidential candidate records or evaluation questions to anonymous browsers.
        $s['cands']=[];
        $s['log']=[];
        $s['sms']=[];
        $s['role']='manager';
        $s['templates']=array_map(function($t){return ['id'=>$t['id']??'', 'name'=>$t['name']??'', 'title'=>$t['title']??'', 'd'=>$t['d']??[], 'extra'=>$t['extra']??[], 'qs'=>[]];}, $s['templates']);
        $s['vacancies']=array_values(array_filter($s['vacancies'], fn($v)=>($v['status']??'')==='published' && empty($v['hidden']) && empty($v['linkOff'])));
        return view('career.original-shell', ['adminMode'=>false,'careerState'=>$s,'careerRevision'=>$revision,
            'careerBranches'=>$this->liveBranches(),'userRole'=>'manager']);
    }

    public function originalAdmin(Request $request)
    {
        abort_unless($request->user() && $request->user()->is_admin && $request->user()->hasAnyRole(['ადმინისტრატორი','მენეჯერი','თანამშრომელი','დირექტორი']),403);
        [$s,$revision]=$this->stored();
        $isAdmin=method_exists($request->user(),'hasRole') && $request->user()->hasRole('ადმინისტრატორი');
        $isDirector=$request->user()->hasRole('დირექტორი');
        $s['role']=$isAdmin?'admin':($isDirector?'director':'manager');
        if (!$isAdmin && !$isDirector) $s['cands']=array_values(array_filter($s['cands'],fn($c)=>($c['share']??'director')==='managers'));
        return view('career.original-shell',['adminMode'=>true,'careerState'=>$s,'careerRevision'=>$revision,
            'careerBranches'=>$this->liveBranches(),'userRole'=>$s['role']]);
    }

    /** Persist a complete admin UI transaction to career_states with optimistic concurrency.
     *  The UI renders locally; ONLY a successful 200 response means data were saved.
     */
    public function originalSync(Request $request)
    {
        $user = $request->user();
        abort_unless($user && $user->is_admin && $user->hasAnyRole(['ადმინისტრატორი','მენეჯერი','დირექტორი']),403);
        // 'required|array' rejects an empty list. 'present|array' permits zero templates/candidates.
        $input = $request->validate([
            'revision'=>'required|integer|min:0',
            'state'=>'required|array',
            'state.templates'=>'present|array|max:1500',
            'state.vacancies'=>'present|array|max:1500',
            'state.cands'=>'present|array|max:30000',
            'state.nid'=>'nullable|integer|min:0',
            'state.stats'=>'nullable|array',
            'state.sms'=>'nullable|array',
            'state.questions'=>'nullable|array',
            'state.log'=>'nullable|array|max:250',
        ]);
        return DB::transaction(function () use ($user,$input) {
            $row=DB::table('career_states')->where('id',1)->lockForUpdate()->first();
            if (!$row) return response()->json(['message'=>'career_states ცხრილში #1 ჩანაწერი არ არსებობს. იხილე INSTALL.md.'],409);
            if ((int)$row->revision !== (int)$input['revision']) {
                return response()->json(['message'=>'მონაცემები პარალელურად განახლდა. შენი ცვლილების ჩაწერა შეჩერებულია; განაახლე გვერდი და გაიმეორე.','current_revision'=>(int)$row->revision],409);
            }
            $old=json_decode($row->state,true) ?: [];
            $new=$input['state'];
            $admin=$user->hasRole('ადმინისტრატორი');
            $director=$user->hasRole('დირექტორი');
            $canDecide=$admin;
            $live=array_fill_keys(array_column($this->liveBranches(),'id'),true);
            $oldVac=[];foreach(($old['vacancies']??[]) as $v)if(is_array($v)&&isset($v['id']))$oldVac[(string)$v['id']]=$v;
            $vacancies=[];$seen=[];
            foreach ($new['vacancies'] as $vacancy) {
                if (!is_array($vacancy)||!isset($vacancy['id']))return response()->json(['message'=>'ვაკანსიის ID არასწორია'],422);
                $id=(string)$vacancy['id'];
                if (isset($seen[$id]))return response()->json(['message'=>'ვაკანსიის ID დუბლირებულია'],422);
                $seen[$id]=true;
                $branches=$vacancy['branches']??[];
                if(!is_array($branches))return response()->json(['message'=>'ფილიალების სია არასწორია'],422);
                foreach ($branches as $branch) {
                    // Old vacancy may refer to a branch which was disabled after its creation.
                    if (!isset($live[$branch]) && !in_array($branch,$oldVac[$id]['branches']??[],true))
                        return response()->json(['message'=>'ვაკანსიას მითითებული აქვს უცნობი ფილიალი: '.$branch],422);
                }
                if(($vacancy['status']??'')==='published' && !($vacancy['hidden']??false) && !array_intersect_key(array_fill_keys($branches,true),$live))
                    return response()->json(['message'=>'გამოქვეყნებულ ვაკანსიას აქტიური ფილიალი სჭირდება'],422);
                $vacancies[]=$vacancy;
            }
            // Admin UI owns templates/vacancies; candidates contain sensitive uploaded-file pointers.
            // Preserve fields only the trusted application upload endpoint may write.
            $originals=[];foreach(($old['cands']??[]) as $c)if(is_array($c)&&isset($c['id']))$originals[(string)$c['id']]=$c;
            $candidates=[];$candidateSeen=[];
            foreach ($new['cands'] as $candidate) {
                if (!is_array($candidate)||!isset($candidate['id']))return response()->json(['message'=>'კანდიდატის ID არასწორია'],422);
                $id=(string)$candidate['id'];
                if(isset($candidateSeen[$id]))return response()->json(['message'=>'კანდიდატის ID დუბლირებულია'],422);
                $candidateSeen[$id]=true;
                $oldCandidate=$originals[$id]??null;
                // An administrator may manually enter an applicant; public candidates use the
                // dedicated validated upload endpoint, never arbitrary state-sync creation.
                if ($oldCandidate===null) {
                    if (!$admin) return response()->json(['message'=>'მხოლოდ ადმინისტრატორს შეუძლია კანდიდატის ხელით დამატება'],403);
                    if (!isset($seen[(string)($candidate['vid']??'')]) || trim((string)($candidate['first']??''))==='' || trim((string)($candidate['phone']??''))==='')
                        return response()->json(['message'=>'ახალ კანდიდატს სჭირდება ვაკანსია, სახელი და ტელეფონი'],422);
                    foreach (['cv_file','cv_original_name','cv_mime','cv_size','dtoken'] as $privateField) unset($candidate[$privateField]);
                    $candidate['id']=is_numeric($candidate['id'])?(int)$candidate['id']:$candidate['id'];
                    $candidate['consentData']=(bool)($candidate['consentData']??false);
                    $candidate['consentSms']=(bool)($candidate['consentSms']??false);
                    $candidates[]=$candidate;
                    continue;
                }
                if (!$canDecide && ($oldCandidate['share']??'director')!=='managers')
                    return response()->json(['message'=>'კანდიდატის ნახვის უფლება არ გაქვს'],403);
                foreach (['id','vid','first','last','phone','email','year','city','street','branch','start','noExp','exp','exp_text','edu','spec','langs','skills','about','social','photo','cv','cv_file','cv_original_name','cv_size','cv_mime','consentData','consentSms','at'] as $key) {
                    if(array_key_exists($key,$oldCandidate))$candidate[$key]=$oldCandidate[$key];
                    else unset($candidate[$key]);
                }
                if (!$canDecide) {
                    // Keep evaluation results immutable for any non-administrator user.
                    if (array_key_exists('ev',$oldCandidate)) $candidate['ev']=$oldCandidate['ev'];
                    else unset($candidate['ev']);
                    // Non-admin roles cannot modify final decisions; administration owns evaluations and decisions.
                    foreach (['dec','dtoken','rv','share'] as $key) {
                        if(array_key_exists($key,$oldCandidate))$candidate[$key]=$oldCandidate[$key];
                        else unset($candidate[$key]);
                    }
                    $oldStatus=$oldCandidate['status']??'new';
                    if(!in_array($oldStatus,['new','interview'],true) || !in_array($candidate['status']??'', ['new','interview'],true))
                        $candidate['status']=$oldStatus;
                }
                $candidates[]=$candidate;
            }
            // Manager must not delete hidden records; administrator may explicitly remove records.
            if (!$admin) foreach ($originals as $id=>$candidate) {
                if(!isset($candidateSeen[$id])) $candidates[]=$candidate;
            }
            // All manager actions have server-side guard; no role can be switched from JS.
            // Directors decide on candidates; they must not change vacancy/template configuration.
            if ($director && !$admin) {
                if (json_encode($new['templates'])!==json_encode($old['templates']??[]) || json_encode($new['vacancies'])!==json_encode($old['vacancies']??[]))
                    return response()->json(['message'=>'დირექტორს შეუძლია გადაწყვეტილებების მიღება, მაგრამ არა ვაკანსიებისა და შაბლონების შეცვლა'],403);
            }
            $new['templates']=array_values($new['templates']);
            $new['vacancies']=$vacancies;
            $new['cands']=$candidates;
            $new['role']='admin';
            $new['nid']=max((int)($old['nid']??100),(int)($new['nid']??100));
            // Stats and SMS configuration from admins only; preserve when changed by manager.
            if (!$admin) {
                $new['sms']=$old['sms']??[];
                $new['questions']=$old['questions']??[];
            }
            // Avoid losing other server-owned fields in the stored JSON.
            $state=array_replace($old,$new);
            $encoded=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE|JSON_THROW_ON_ERROR);
            DB::table('career_states')->where('id',1)->update(['state'=>$encoded,'revision'=>(int)$row->revision+1,'updated_at'=>now()]);
            DB::table('career_action_logs')->insert(['user_id'=>$user->id,'action'=>'career_admin_sync','detail'=>'ვაკანსიები: '.count($vacancies).'; შაბლონები: '.count($new['templates']).'; კანდიდატები: '.count($candidates),'created_at'=>now(),'updated_at'=>now()]);
            return response()->json(['ok'=>true,'revision'=>(int)$row->revision+1,'counts'=>['vacancies'=>count($vacancies),'templates'=>count($new['templates']),'candidates'=>count($candidates)]]);
        });
    }

    /** Safe server-side connection status: counts only, no candidate PII. */
    public function originalHealth(Request $request)
    {
        abort_unless($request->user() && $request->user()->is_admin && $request->user()->hasAnyRole(['ადმინისტრატორი','მენეჯერი','დირექტორი']),403);
        abort_unless(DB::table('career_states')->where('id',1)->exists(),409,'career_states #1 ჩანაწერი არ არსებობს');
        [$state,$revision]=$this->stored();
        return response()->json(['database'=>'connected','storage'=>'career_states','revision'=>$revision,
            'counts'=>['vacancies'=>count($state['vacancies']),'templates'=>count($state['templates']),'candidates'=>count($state['cands']),'branches'=>count($this->liveBranches()),
            /* 2026-12-10: მთავარი გვერდის ფილისთვის — ახალი (განუხილავი) განაცხადები, იმავე ხილვადობით, რასაც სია აჩვენებს */
            'new_cands'=>(function()use($state,$request){$u=$request->user();$all=$u->hasRole('ადმინისტრატორი')||$u->hasRole('დირექტორი');
                return count(array_filter($state['cands']??[],fn($c)=>is_array($c)&&($c['status']??'')==='new'&&($all||($c['share']??'director')==='managers')));})()]]);
    }

    /** Public, opaque token links: interview confirmation / reserve response / decision notice. */
    private function findCandidateToken(array $state, string $token): ?array
    {
        foreach (($state['cands']??[]) as $index=>$candidate) {
            if (($candidate['interview']['token']??null)===$token) return [$index,'interview'];
            if (($candidate['rv']['tok']??null)===$token) return [$index,'reserve'];
            if (($candidate['dtoken']??null)===$token) return [$index,'decision'];
        }
        return null;
    }

    public function originalTokenPage(Request $request,string $token)
    {
        abort_unless((bool)preg_match('/^[a-zA-Z0-9_-]{8,96}$/D',$token),404);
        [$state]=$this->stored();
        $found=$this->findCandidateToken($state,$token);
        abort_unless($found!==null,404);
        [$index,$kind]=$found;
        $candidate=$state['cands'][$index];
        $data=['kind'=>$kind,'first'=>$candidate['first']??'','answer'=>null,'token'=>$token];
        if ($kind==='interview') {
            $data['details']=['date'=>$candidate['interview']['date']??'', 'time'=>$candidate['interview']['time']??'', 'place'=>$candidate['interview']['place']??''];
            $data['answer']=$candidate['interview']['reply']??null;
        } elseif ($kind==='reserve') {
            $data['answer']=$candidate['rv']['state']??null;
        } else {
            $data['answer']=$candidate['dec']['v']??null;
        }
        return response()->view('career.token-response',$data)->header('Cache-Control','no-store, private')->header('Referrer-Policy','no-referrer');
    }

    public function originalTokenReply(Request $request,string $token)
    {
        abort_unless((bool)preg_match('/^[a-zA-Z0-9_-]{8,96}$/D',$token),404);
        $answer=$request->validate(['answer'=>'required|in:yes,no,confirmed,declined'])['answer'];
        DB::transaction(function() use($token,$answer){
            $row=DB::table('career_states')->where('id',1)->lockForUpdate()->first();
            abort_unless($row,404);
            $state=json_decode($row->state,true)?:[];
            $found=$this->findCandidateToken($state,$token);
            abort_unless($found!==null,404);
            [$index,$kind]=$found;
            $candidate=&$state['cands'][$index];
            if ($kind==='interview') {
                abort_unless(in_array($answer,['confirmed','declined'],true),422);
                abort_unless(($candidate['status']??'')==='interview',409,'გასაუბრების ეტაპი უკვე დასრულებულია');
                $candidate['interview']['reply']=$answer;
                $candidate['interview']['replied_at']=now()->toIso8601String();
            } elseif ($kind==='reserve') {
                abort_unless(in_array($answer,['yes','no'],true),422);
                abort_unless(($candidate['status']??'')==='reserve',409,'კანდიდატი რეზერვში აღარ არის');
                $candidate['rv']['state']=$answer==='yes'?'ready':'declined';
                $candidate['rv']['at']=now('Asia/Tbilisi')->toDateString();
                $candidate['rv']['byLink']=true;
            } else abort(422,'ეს ბმული მხოლოდ გადაწყვეტილების ნახვისთვისაა');
            $state['log'][]=['t'=>now('Asia/Tbilisi')->format('Y-m-d H:i'),'r'=>'candidate','m'=>'კანდიდატის პასუხი: '.$kind];
            if (count($state['log'])>80)$state['log']=array_slice($state['log'],-80);
            DB::table('career_states')->where('id',1)->update(['state'=>json_encode($state,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE|JSON_THROW_ON_ERROR),'revision'=>(int)$row->revision+1,'updated_at'=>now()]);
            DB::table('career_action_logs')->insert(['user_id'=>null,'action'=>'candidate_token_reply','detail'=>'პასუხის ტიპი: '.$kind,'created_at'=>now(),'updated_at'=>now()]);
        });
        return redirect()->to('/career/respond/'.rawurlencode($token))->with('reply_success',true);
    }

    public function originalApply(Request $request,$id)
    {
        abort(404); // 2026-12-13: მფლობელის თხოვნით კარიერა გარედან დახურულია (ვაკანსიები და განაცხადი არ ჩანს)
        [$s]=$this->stored();
        $v=collect($s['vacancies'])->first(fn($v)=>(string)($v['id']??'')===(string)$id);
        abort_unless($v && ($v['status']??'')==='published' && empty($v['hidden']) && empty($v['linkOff']),404);
        $today=Carbon::now('Asia/Tbilisi')->toDateString();
        if ((!empty($v['startDate']) && $today<$v['startDate']) || (!empty($v['endDate']) && $today>$v['endDate'])) {
            throw ValidationException::withMessages(['vacancy'=>'ვაკანსიის მიღების ვადა დასრულებულია ან ჯერ არ დაწყებულა']);
        }
        return parent::apply($request,$id);
    }
}
