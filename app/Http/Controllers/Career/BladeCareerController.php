<?php
namespace App\Http\Controllers\Career;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/** Blade-native career module. Uses the same career_states data as the previous patch. */
class BladeCareerController extends Controller
{
    private function blank(): array { return ['nid'=>100,'role'=>'admin','templates'=>[],'vacancies'=>[],'cands'=>[],'stats'=>[],'sms'=>[],'log'=>[],'questions'=>[]]; }
    private function data(): array
    {
        $row=DB::table('career_states')->where('id',1)->first();
        if (!$row) return $this->blank();
        return array_replace($this->blank(),json_decode($row->state,true) ?: []);
    }
    private function mutate(Request $request,string $action, callable $callback)
    {
        return DB::transaction(function() use($request,$action,$callback) {
            $row=DB::table('career_states')->where('id',1)->lockForUpdate()->first();
            if (!$row) {
                DB::table('career_states')->insertOrIgnore(['id'=>1,'state'=>json_encode($this->blank(),JSON_UNESCAPED_UNICODE),'revision'=>0,'created_at'=>now(),'updated_at'=>now()]);
                $row=DB::table('career_states')->where('id',1)->lockForUpdate()->first();
            }
            $state=array_replace($this->blank(),json_decode($row->state,true)?:[]);
            $answer=$callback($state);
            DB::table('career_states')->where('id',1)->update(['state'=>json_encode($state,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE),'revision'=>(int)$row->revision+1,'updated_at'=>now()]);
            DB::table('career_action_logs')->insert(['user_id'=>$request->user()?->id,'action'=>$action,'detail'=>is_string($answer)?$answer:null,'created_at'=>now(),'updated_at'=>now()]);
            return $answer;
        });
    }
    private function requireStaff(Request $request): void
    {
        abort_unless($request->user() && $request->user()->is_admin && ($request->user()->hasRole('ადმინისტრატორი') || $request->user()->hasRole('მენეჯერი') || $request->user()->hasRole('თანამშრომელი')),403);
    }
    private function visibleState(Request $request): array
    {
        $s=$this->data();
        if (!$request->user()->hasRole('ადმინისტრატორი')) {
            $s['cands']=array_values(array_filter($s['cands'],fn($c)=>($c['share']??'director')==='managers'));
        }
        return $s;
    }
    private function canEdit(Request $request): bool
    {
        // Use the existing Giftoy admin flag and Spatie roles, not the demo app's role selector.
        return (bool) ($request->user()?->is_admin)
            && $request->user()->hasAnyRole(['ადმინისტრატორი', 'მენეჯერი']);
    }
    private function requireEditor(Request $request): void
    {
        $this->requireStaff($request);
        abort_unless($this->canEdit($request),403,'ამ მოქმედების უფლება არ გაქვს');
    }
    private function branches(): array
    {
        $cities1=[]; $cities2=[];
        foreach(DB::table('cities')->select('delivo_id','trackings_city_id','city_ka')->get() as $city) {
            if ($city->delivo_id!==null) $cities1[(string)$city->delivo_id]=$city->city_ka;
            if ($city->trackings_city_id!==null) $cities2[(string)$city->trackings_city_id]=$city->city_ka;
        }
        $out=[];
        foreach(DB::table('stocks')->select('id','title','address','delivo_city_id','trackings_city_id','is_published')->where('is_published',1)->orderBy('id')->get() as $stock) {
            $city=$cities1[(string)$stock->delivo_city_id]??$cities2[(string)$stock->trackings_city_id]??(string)$stock->title;
            $out['b'.$stock->id]=['id'=>'b'.$stock->id,'city'=>$city,'name'=>$stock->title,'address'=>$stock->address,'stock_id'=>$stock->id];
        }
        return $out;
    }
    private function vacancy(array $state,$id): array
    {
        foreach($state['vacancies'] as $v) if((string)($v['id']??'')===(string)$id) return $v;
        abort(404,'ვაკანსია ვერ მოიძებნა');
    }
    private function candidate(array $state,$id): array
    {
        foreach($state['cands'] as $c) if((string)($c['id']??'')===(string)$id) return $c;
        abort(404,'კანდიდატი ვერ მოიძებნა');
    }
    private function template(array $state,$id): array
    {
        foreach($state['templates'] as $t) if((string)($t['id']??'')===(string)$id) return $t;
        abort(404,'შაბლონი ვერ მოიძებნა');
    }
    /** Keep original archive template conditions, extras and questions intact. */
    private function resolveVacancy(array $state, array $vacancy): array
    {
        $template = null;
        foreach ($state['templates'] ?? [] as $row) {
            if ((string)($row['id'] ?? '') === (string)($vacancy['tplId'] ?? '')) { $template = $row; break; }
        }
        if ($template && empty($vacancy['custom'])) {
            $vacancy['d'] = array_replace($template['d'] ?? [], $vacancy['d_override'] ?? []);
            $vacancy['extra'] = $template['extra'] ?? [];
            $vacancy['qs'] = $template['qs'] ?? [];
        }
        if (empty($vacancy['salary'])) $vacancy['salary'] = $vacancy['d']['salary'] ?? ($template['d']['salary'] ?? '');
        return $vacancy;
    }
    private function resolvedState(): array
    {
        $state = $this->data();
        foreach ($state['vacancies'] as &$vacancy) $vacancy = $this->resolveVacancy($state, $vacancy);
        unset($vacancy);
        return $state;
    }
    private function publicVacancies(): array
    {
        return array_values(array_filter($this->resolvedState()['vacancies'],fn($v)=>($v['status']??'')==='published' && empty($v['hidden'])));
    }
    public function home() {return view('career.public.index',['vacancies'=>$this->publicVacancies(),'branches'=>$this->branches()]);}
    public function detail($id) {
        abort(404); // 2026-12-13: მფლობელის თხოვნით კარიერა გარედან დახურულია (ვაკანსიები და განაცხადი არ ჩანს)
        $v=$this->vacancy($this->resolvedState(),$id);
        abort_unless(($v['status']??'')==='published' && empty($v['hidden']),404);
        return view('career.public.detail',['vacancy'=>$v,'branches'=>$this->branches()]);
    }
    public function applicationForm($id) {
        abort(404); // 2026-12-13: მფლობელის თხოვნით კარიერა გარედან დახურულია (ვაკანსიები და განაცხადი არ ჩანს)
        $v=$this->vacancy($this->resolvedState(),$id);
        abort_unless(($v['status']??'')==='published' && empty($v['hidden']),404);
        return view('career.public.apply',['vacancy'=>$v,'branches'=>$this->branches()]);
    }
    public function apply(Request $request,$id)
    {
        $v=$this->vacancy($this->resolvedState(),$id);
        abort_unless(($v['status']??'')==='published' && empty($v['hidden']),404);
        $valid=array_values(array_intersect($v['branches']??[],array_keys($this->branches())));
        $input=$request->validate([
            'first'=>'required|string|max:120','last'=>'nullable|string|max:120','phone'=>'required|string|max:30',
            'email'=>'nullable|email|max:190','branch'=>'required|string','city'=>'nullable|string|max:120',
            'year'=>'nullable|integer|min:1940|max:'.now()->year,'edu'=>'nullable|string|max:250','spec'=>'nullable|string|max:250',
            'exp_text'=>'nullable|string|max:3000','langs'=>'nullable|string|max:500','skills'=>'nullable|string|max:1000',
            'about'=>'nullable|string|max:3000','start'=>'nullable|string|max:120','consentData'=>'accepted',
            'consentSms'=>'nullable|boolean','cv_file'=>'nullable|file|mimes:pdf,doc,docx|max:5120',
        ]);
        if (!in_array($input['branch'],$valid,true)) throw ValidationException::withMessages(['branch'=>'აირჩიე ამ ვაკანსიის აქტიური ფილიალი']);
        $phone=substr(preg_replace('/\D+/','',$input['phone']),-9);
        if(strlen($phone)!==9) throw ValidationException::withMessages(['phone'=>'მიუთითე სწორი 9-ნიშნა ნომერი']);
        // Store private file; never expose public storage links to candidate CVs.
        $cvPath = null;
        $cvOriginalName = null;
        $cvSize = null;
        $cvMime = null;
        if ($request->hasFile('cv_file')) {
            $uploadedCv = $request->file('cv_file');
            $cvOriginalName = $uploadedCv->getClientOriginalName();
            $cvSize = $uploadedCv->getSize();
            $cvMime = $uploadedCv->getMimeType();
            $cvPath = $uploadedCv->store('career-cvs', 'local');
            if (!$cvPath || !Storage::disk('local')->exists($cvPath)) {
                throw ValidationException::withMessages(['cv_file' => 'CV ფაილის შენახვა ვერ მოხერხდა. სცადე ხელახლა.']);
            }
        }
        try {
            $this->mutate($request,'application',function(&$state)use($input,$id,$phone,$cvPath,$cvOriginalName,$cvSize,$cvMime){
                $v=$this->vacancy($state,$id);
                if(($v['status']??'')!=='published' || !empty($v['hidden'])) throw ValidationException::withMessages(['vacancy'=>'ვაკანსია აღარ არის აქტიური']);
                if (!in_array($input['branch'],array_intersect($v['branches']??[],array_keys($this->branches())),true)) throw ValidationException::withMessages(['branch'=>'ფილიალი აღარ არის აქტიური']);
                foreach($state['cands'] as $c) {
                    if ((string)($c['vid']??'')===(string)$id && substr(preg_replace('/\D+/','',$c['phone']??''),-9)===$phone && in_array($c['status']??'', ['new','interview'],true))
                        throw ValidationException::withMessages(['phone'=>'ამ ვაკანსიაზე აქტიური განაცხადი უკვე გაქვს']);
                }
                $state['nid']=max((int)($state['nid']??100),...array_map(fn($x)=>(int)($x['id']??0),$state['cands']?:[['id'=>100]]))+1;
                $state['cands'][]=['id'=>$state['nid'],'vid'=>(int)$id,'first'=>$input['first'],'last'=>$input['last']??'','phone'=>$phone,'email'=>$input['email']??'',
                    'branch'=>$input['branch'],'city'=>$input['city']??'','year'=>$input['year']??null,'edu'=>$input['edu']??'','spec'=>$input['spec']??'','exp'=>[],'exp_text'=>$input['exp_text']??'',
                    'langs'=>$input['langs']??'','skills'=>$input['skills']??'','about'=>$input['about']??'','start'=>$input['start']??'','cv_file'=>$cvPath,'cv_original_name'=>$cvOriginalName,'cv_size'=>$cvSize,'cv_mime'=>$cvMime,
                    'consentData'=>true,'consentSms'=>(bool)($input['consentSms']??false),'status'=>'new','at'=>now()->toDateString(),'interview'=>null,
                    'ev'=>['answers'=>[],'character'=>'','rec'=>'','sent'=>false],'dec'=>null,'dtoken'=>null,'rv'=>['state'=>'none'],'share'=>'director'];
                return 'ვაკანსია '.$id;
            });
        } catch(\Throwable $e) {if($cvPath) Storage::disk('local')->delete($cvPath);throw $e;}
        return redirect()->route('career.done')->with('career_success',true);
    }
    public function done(Request $request) { abort(404); // 2026-12-13: მფლობელის თხოვნით კარიერა გარედან დახურულია (ვაკანსიები და განაცხადი არ ჩანს)
        if (!$request->session()->get('career_success')) return redirect()->route('career.index'); return view('career.public.done'); }
    public function dashboard(Request $request) {
        $this->requireStaff($request);$s=$this->visibleState($request);foreach($s['vacancies'] as &$vv){$vv=$this->resolveVacancy($s,$vv);}unset($vv);
        return view('career.admin.dashboard',['state'=>$s,'branches'=>$this->branches(),'editor'=>$this->canEdit($request)]);
    }
    public function vacancies(Request $request) {
        $this->requireStaff($request);$s=$this->visibleState($request);foreach($s['vacancies'] as &$vv){$vv=$this->resolveVacancy($s,$vv);}unset($vv);
        return view('career.admin.vacancies',['state'=>$s,'branches'=>$this->branches(),'editor'=>$this->canEdit($request)]);
    }
    /** Vacancy detail, grouped candidates, visible only to authorized staff. */
    public function vacancyShow(Request $request, $id)
    {
        $this->requireStaff($request);
        $state = $this->visibleState($request);
        $vacancy = $this->resolveVacancy($state, $this->vacancy($state, $id));
        $candidates = array_values(array_filter($state['cands'],
            fn($candidate) => (string)($candidate['vid'] ?? '') === (string)$id));
        usort($candidates, fn($a, $b) => strcmp($b['at'] ?? '', $a['at'] ?? ''));
        return view('career.admin.vacancy-show', [
            'vacancy' => $vacancy, 'candidates' => $candidates,
            'branches' => $this->branches(), 'editor' => $this->canEdit($request)
        ]);
    }
    /** Switch a vacancy on/off without deleting its applications or history. */
    public function toggleVacancy(Request $request, $id)
    {
        $this->requireEditor($request);
        $input = $request->validate(['active' => 'required|in:0,1']);
        $active = $input['active'] === '1';
        $availableBranches = array_keys($this->branches());
        $this->mutate($request, 'vacancy_toggle', function (&$state) use ($id, $active, $availableBranches) {
            foreach ($state['vacancies'] as &$vacancy) {
                if ((string) ($vacancy['id'] ?? '') !== (string) $id) continue;
                if ($active && count(array_intersect($vacancy['branches'] ?? [], $availableBranches)) === 0) {
                    throw ValidationException::withMessages(['branches' => 'გასააქტიურებლად ვაკანსიას უნდა ჰქონდეს მინიმუმ ერთი მოქმედი ფილიალი.']);
                }
                $vacancy['status'] = $active ? 'published' : 'finished';
                $vacancy['hidden'] = !$active;
                if ($active) $vacancy['pub'] = now()->toDateString();
                return 'ვაკანსია #' . $id . ($active ? ' გააქტიურდა' : ' გამოირთო');
            }
            unset($vacancy);
            abort(404, 'ვაკანსია ვერ მოიძებნა');
        });
        return redirect()->route('admin.career.vacancies')->with('success', $active ? 'ვაკანსია გააქტიურებულია და საჯარო გვერდზე ჩანს.' : 'ვაკანსია გამორთულია და ახალი განაცხადები აღარ მიიღება.');
    }
    public function vacancyForm(Request $request,$id=null) {
        $this->requireEditor($request);$s=$this->data();
        $v=$id?$this->vacancy($s,$id):['title'=>'','status'=>'published','branches'=>[],'salary'=>'','tplId'=>'','d'=>[],'hidden'=>false];
        return view('career.admin.vacancy-form',['vacancy'=>$v,'templates'=>$s['templates'],'branches'=>$this->branches()]);
    }
    public function saveVacancy(Request $request,$id=null) {
        $this->requireEditor($request);
        $input=$request->validate([
            'title'=>'required|string|max:190','status'=>'required|in:published,finished','hidden'=>'nullable|boolean',
            'branches'=>'nullable|array','branches.*'=>'string','salary'=>'nullable|string|max:100','tplId'=>'nullable|string|max:80',
            'custom'=>'nullable|boolean', 'd'=>'nullable|array','extra'=>'nullable|array|max:60',
            'extra.*.title'=>'nullable|string|max:190','extra.*.text'=>'nullable|string|max:15000',
        ]);
        $allowed=['desc','duties','notDuties','schedule','breaks','requirements','training','probation','stages','salary','salaryType','bonus','payTime'];
        foreach($input['d']??[] as $key=>$value){
            if(!in_array($key,$allowed,true) || (!is_string($value) && $value!==null) || mb_strlen((string)$value)>15000)
                throw ValidationException::withMessages(['d'=>'პოზიციის აღწერის ველი არასწორია']);
        }
        $selected=$input['branches']??[];
        if(count(array_diff($selected,array_keys($this->branches()))))throw ValidationException::withMessages(['branches'=>'ერთ-ერთი ფილიალი არ არსებობს']);
        if($input['status']==='published' && !$selected)throw ValidationException::withMessages(['branches'=>'აირჩიე მინიმუმ ერთი ფილიალი']);
        $this->mutate($request,'vacancy_save',function(&$state)use($input,$id,$selected){
            $old=$id?$this->vacancy($state,$id):null;
            $t=null;foreach($state['templates'] as $row){if((string)($row['id']??'')===(string)($input['tplId']??'')){$t=$row;break;}}
            if(!empty($input['tplId']) && !$t) throw ValidationException::withMessages(['tplId'=>'შაბლონი ვერ მოიძებნა']);
            $v=$old??['id'=>0,'extra'=>[],'custom'=>false,'pub'=>now()->toDateString()];
            $v['title']=$input['title'];$v['status']=$input['status'];$v['hidden']=!empty($input['hidden']);
            $v['branches']=$selected;$v['tplId']=$input['tplId']??'';
            $v['custom']=!empty($input['custom']) || !$t;
            if($v['custom']){
                $v['d']=array_replace($t['d']??[],$old['d']??[],$input['d']??[]);
                $v['extra']=array_values(array_filter($input['extra']??($old['extra']??[]),fn($x)=>trim(($x['title']??'').($x['text']??''))!==''));
            }else{
                $v['d']=$t['d']??[];$v['extra']=$t['extra']??[];
            }
            $v['salary']=trim((string)($input['salary']??''));
            if($v['salary']==='')$v['salary']=$v['d']['salary']??'';
            if($id){foreach($state['vacancies'] as &$item)if((string)$item['id']===(string)$id){$item=$v;break;}unset($item);}
            else{$v['id']=max((int)($state['nid']??100),...array_map(fn($x)=>(int)($x['id']??0),$state['vacancies']?:[['id'=>100]]))+1;$state['nid']=$v['id'];$state['vacancies'][]=$v;}
            return 'ვაკანსია #'.$v['id'];
        });
        return redirect()->route('admin.career.vacancies')->with('success','ვაკანსია შენახულია');
    }
    public function templates(Request $request) {$this->requireStaff($request);return view('career.admin.templates',['templates'=>$this->data()['templates'],'editor'=>$this->canEdit($request)]);}
    public function templateForm(Request $request,$id=null)
    {
        $this->requireEditor($request);
        $t=$id?$this->template($this->data(),$id):['title'=>'','name'=>'','d'=>[],'extra'=>[],'qs'=>[]];
        return view('career.admin.template-form',['template'=>$t]);
    }
    public function saveTemplate(Request $request,$id=null)
    {
        $this->requireEditor($request);
        $fields=['desc','duties','notDuties','schedule','breaks','requirements','training','probation','stages','salary','salaryType','bonus','payTime'];
        $rules=['name'=>'required|string|max:190','title'=>'nullable|string|max:190',
            'd'=>'required|array','extra'=>'nullable|array|max:60','qs'=>'nullable|array|max:150'];
        foreach($fields as $field) $rules['d.'.$field]=$field==='salaryType'?'nullable|in:net,gross':'nullable|string|max:15000';
        $rules += ['extra.*.title'=>'nullable|string|max:190','extra.*.text'=>'nullable|string|max:15000',
            'qs.*.id'=>'nullable|string|max:120','qs.*.t'=>'nullable|string|max:2000',
            'qs.*.ot'=>'nullable|string|max:40','qs.*.s'=>'nullable|boolean',
            'qs.*.g'=>'nullable|string|max:190','qs.*.gh'=>'nullable|string|max:190','qs.*.h'=>'nullable|string|max:500'];
        $input=$request->validate($rules);
        $this->mutate($request,'template_save',function(&$state)use($input,$id,$fields){
            $t=$id?$this->template($state,$id):['id'=>'t'.Str::lower(Str::random(10)),'d'=>[],'extra'=>[],'qs'=>[]];
            $t['name']=$input['name'];$t['title']=$input['name'];
            foreach($fields as $field) $t['d'][$field]=$input['d'][$field]??'';
            $t['d']['salaryType']=in_array(($input['d']['salaryType']??''),['net','gross'],true)?$input['d']['salaryType']:'net';
            $t['extra']=array_values(array_filter(array_map(fn($x)=>['title'=>trim($x['title']??''),'text'=>trim($x['text']??'')],$input['extra']??[]),fn($x)=>$x['title']!=='' || $x['text']!==''));
            $t['qs']=[];
            foreach($input['qs']??[] as $q) {
                $question=trim($q['t']??''); if($question==='')continue;
                $ot=$q['ot']??''; if(!in_array($ot,['','yn','r5','ok3','scale','ok','text','yesno','rating','accept','free','bool','1-5'],true))$ot='';
                $t['qs'][]=['id'=>$q['id']??'q'.Str::lower(Str::random(8)), 't'=>$question,'text'=>$question,'title'=>$question,
                    'ot'=>$ot,'s'=>!empty($q['s']),'g'=>$q['g']??'','gh'=>$q['gh']??'','h'=>$q['h']??''];
            }
            if ($id) {
                foreach($state['templates'] as &$current) if ((string)($current['id']??'')===(string)$id){$current=$t;break;} unset($current);
            } else $state['templates'][]=$t;
            return 'შაბლონი '.$t['name'];
        });
        return redirect()->route('admin.career.templates')->with('success','შაბლონის ყველა ველი და შეფასების კითხვები შენახულია');
    }
    public function candidates(Request $request) {
        $this->requireStaff($request);$s=$this->visibleState($request);foreach($s['vacancies'] as &$vv){$vv=$this->resolveVacancy($s,$vv);}unset($vv);$status=$request->query('status','all');$search=mb_strtolower(trim($request->query('q','')));
        $cands=array_values(array_filter($s['cands'],function($c)use($status,$search){if($status!=='all' && ($c['status']??'new')!==$status)return false;
            return !$search || mb_strpos(mb_strtolower(($c['first']??'').' '.($c['last']??'').' '.($c['phone']??'')),$search)!==false;}));
        usort($cands,fn($a,$b)=>strcmp(($b['at']??''),($a['at']??'')));
        return view('career.admin.candidates',['candidates'=>$cands,'vacancies'=>array_column($s['vacancies'],null,'id'),'branches'=>$this->branches(),'status'=>$status,'search'=>$request->query('q','')]);
    }
    public function candidateDetail(Request $request,$id) {
        $this->requireStaff($request);$s=$this->visibleState($request);foreach($s['vacancies'] as &$vv){$vv=$this->resolveVacancy($s,$vv);}unset($vv);$c=$this->candidate($s,$id);$v=$this->vacancy($s,$c['vid']);
        $previous=array_values(array_filter($s['cands'],fn($x)=>$x['id']!=$c['id'] && substr(preg_replace('/\D+/','',$x['phone']??''),-9)===substr(preg_replace('/\D+/','',$c['phone']??''),-9)));
        $cvPath = $c['cv_file'] ?? null;
        // Keep the CV tile visible even when the file is absent, so staff can diagnose old submissions.
        $cvAvailable = is_string($cvPath) && str_starts_with($cvPath, 'career-cvs/')
            && Storage::disk('local')->exists($cvPath);
        $cvName = trim((string) ($c['cv_original_name'] ?? ''));
        if ($cvName === '' && is_string($cvPath) && $cvPath !== '') $cvName = basename($cvPath);
        $cvBytes = $cvAvailable ? Storage::disk('local')->size($cvPath) : null;
        return view('career.admin.candidate',['candidate'=>$c,'vacancy'=>$v,'previous'=>$previous,'branches'=>$this->branches(),
            'editor'=>$this->canEdit($request),'templates'=>array_column($s['templates'],null,'id'),
            'cvAvailable'=>$cvAvailable,'cvName'=>$cvName,'cvBytes'=>$cvBytes]);
    }
    public function updateCandidate(Request $request,$id) {
        $this->requireEditor($request);
        $input=$request->validate(['status'=>'required|in:new,interview,hired,rejected,reserve','interview_date'=>'nullable|date','interview_time'=>'nullable|date_format:H:i',
            'interview_place'=>'nullable|string|max:255','interview_who'=>'nullable|string|max:190','interview_phone'=>'nullable|string|max:40',
            'decision_note'=>'nullable|string|max:3000','evaluation_note'=>'nullable|string|max:5000','evaluation_answers'=>'nullable|array|max:150','evaluation_answers.*'=>'nullable|string|max:2500','share'=>'required|in:director,managers']);
        if($input['status']==='interview' && (empty($input['interview_date']) || empty($input['interview_time']) || empty($input['interview_place'])))
            throw ValidationException::withMessages(['interview_date'=>'გასაუბრებას სჭირდება თარიღი, დრო და ადგილი']);
        $this->mutate($request,'candidate_update',function(&$s)use($id,$input){
            $existing=$this->candidate($s,$id);
            foreach($s['cands'] as &$c) if((string)$c['id']===(string)$id){
                $c['status']=$input['status'];$c['share']=$input['share'];
                if($c['status']==='interview'){$c['interview']=array_merge($c['interview']??[],['date'=>$input['interview_date'],'time'=>$input['interview_time'],
                    'place'=>$input['interview_place'],'who'=>$input['interview_who']??'','whoPhone'=>$input['interview_phone']??'','token'=>($c['interview']['token']??Str::random(48)),
                    'notif'=>'blocked','reply'=>$c['interview']['reply']??null]);}
                if(in_array($c['status'],['hired','reserve','rejected'],true)){$c['dec']=['v'=>['hired'=>'hire','reserve'=>'reserve','rejected'=>'reject'][$c['status']],'note'=>$input['decision_note']??'','at'=>now()->toDateString()];}
                $answers=$c['ev']['answers']??[];
                $vacancy=$this->vacancy($s,$c['vid']);
                $template=null;foreach($s['templates'] as $record){if((string)($record['id']??'')===(string)($vacancy['tplId']??'')){$template=$record;break;}}
                foreach(($template['qs']??[]) as $index=>$q){
                    if(array_key_exists($index,$input['evaluation_answers']??[])){
                        $answers[$q['id']??('q'.($index+1))]=$input['evaluation_answers'][$index]??'';
                    }
                }
                $c['ev']=array_merge($c['ev']??[],['character'=>$input['evaluation_note']??'','answers'=>$answers]);
                break;
            }unset($c);return 'კანდიდატი #'.$existing['id'];
        });return redirect()->route('admin.career.candidate',$id)->with('success','კანდიდატის მონაცემები განახლდა');
    }
    public function reserve(Request $request) {$this->requireStaff($request);$s=$this->visibleState($request);foreach($s['vacancies'] as &$vv){$vv=$this->resolveVacancy($s,$vv);}unset($vv);return view('career.admin.reserve',['candidates'=>array_values(array_filter($s['cands'],fn($x)=>($x['status']??'')==='reserve')),'vacancies'=>array_column($s['vacancies'],null,'id')]);}
    public function logs(Request $request) {$this->requireStaff($request);$rows=DB::table('career_action_logs')->orderByDesc('id')->limit(150)->get();return view('career.admin.logs',['rows'=>$rows]);}
    public function cv(Request $request,$id)
    {
        $this->requireStaff($request);
        $candidate = $this->candidate($this->visibleState($request), $id);
        $path = $candidate['cv_file'] ?? null;
        abort_unless(is_string($path) && str_starts_with($path, 'career-cvs/')
            && !str_contains($path, '..') && Storage::disk('local')->exists($path), 404, 'CV ფაილი ვერ მოიძებნა');
        $original = (string) ($candidate['cv_original_name'] ?? '');
        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        $allowed = ['pdf', 'doc', 'docx'];
        if (!in_array($ext, $allowed, true)) {
            $ext = strtolower(pathinfo($original, PATHINFO_EXTENSION));
        }
        abort_unless(in_array($ext, $allowed, true), 404);
        // Never trust raw original names in Content-Disposition.
        $filename = 'Giftoy-CV-' . (int) $id . '.' . $ext;
        return Storage::disk('local')->download($path, $filename);
    }
    public function branchCheck(Request $request) {$this->requireStaff($request);return response()->json(['source'=>'stocks','count'=>count($this->branches()),'branches'=>array_values($this->branches())]);}
}
