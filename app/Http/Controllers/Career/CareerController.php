<?php
namespace App\Http\Controllers\Career;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CareerController extends Controller {
 private function blank(): array {return json_decode(file_get_contents(resource_path('career/empty-state.json')),true);}
 private function stateRow(): object {
  $row=DB::table('career_states')->where('id',1)->first();
  if(!$row){DB::table('career_states')->insertOrIgnore(['id'=>1,'state'=>json_encode($this->blank(),JSON_UNESCAPED_UNICODE),'revision'=>0,'created_at'=>now(),'updated_at'=>now()]);$row=DB::table('career_states')->where('id',1)->first();}
  return $row;
 }
 /** Live Giftoy stock locations; career does not maintain a duplicate branch table. */
 private function branches(): array {
  $citiesByDelivo=[];$citiesByTracking=[];
  foreach(DB::table('cities')->select('delivo_id','trackings_city_id','city_ka')->get() as $city){
   if($city->delivo_id!==null && !isset($citiesByDelivo[(string)$city->delivo_id]))$citiesByDelivo[(string)$city->delivo_id]=$city->city_ka;
   if($city->trackings_city_id!==null && !isset($citiesByTracking[(string)$city->trackings_city_id]))$citiesByTracking[(string)$city->trackings_city_id]=$city->city_ka;
  }
  $result=[];
  foreach(DB::table('stocks')->select('id','title','address','delivo_city_id','trackings_city_id','is_published')->where('is_published',1)->orderBy('sort_order')->orderBy('id')->get() as $branch){
   $city=$citiesByDelivo[(string)$branch->delivo_city_id]??$citiesByTracking[(string)$branch->trackings_city_id]??null;
   // Some Giftoy stocks do not have a city mapping; display the actual stock name in that case.
   if(!$city){$city=trim((string)$branch->title)?:'სხვა ფილიალები';}
   $result[]=['id'=>'b'.$branch->id,'stock_id'=>(int)$branch->id,'city'=>$city,'name'=>$branch->title,'addr'=>$branch->address];
  }
  return $result;
 }
 public function branchCheck(Request $r){
  $this->admin($r);
  $branches=$this->branches();
  return response()->json(['source'=>'stocks','count'=>count($branches),'branches'=>$branches])->header('Cache-Control','no-store');
 }
 private function role(Request $r):string {
  $u=$r->user();if(!$u || !$u->is_admin)return 'public';
  if($u->hasRole('ადმინისტრატორი'))return 'director';
  if($u->hasRole('მენეჯერი'))return 'manager';
  if($u->hasRole('თანამშრომელი'))return 'manager';
  return 'public';
 }
 private function admin(Request $r):void {abort_unless($this->role($r)!=='public',403);}
 public function publicPage(Request $r){return $this->page($r,false);}
 public function adminPage(Request $r){$this->admin($r);return view('career.admin');}
 public function adminApp(Request $r){$this->admin($r);return $this->page($r,true);}
 private function page(Request $r,bool $admin){
  $row=$this->stateRow();$s=json_decode($row->state,true)?:$this->blank();
  if(!$admin){$s['vacancies']=array_values(array_filter($s['vacancies']??[],fn($v)=>($v['status']??'')==='published' && empty($v['hidden'])));$s['cands']=[];$s['log']=[];$s['stats']=[];$s['questions']=[];$s['sms']=[];$s['role']='public';}
  else{$s['role']=$this->role($r);if($s['role']==='manager'){$s['cands']=array_values(array_filter($s['cands']??[],fn($c)=>($c['share']??'director')==='managers'));}}
  return view('career.app',['boot'=>['state'=>$s,'admin'=>$admin,'revision'=>$row->revision,'csrf'=>csrf_token(),'saveUrl'=>route('admin.career.save'),'applyUrl'=>route('career.apply'),'adminUrl'=>route('admin.career.index'),'branches'=>$this->branches(),'publicPath'=>route('career.index',[],false),'tokenUrl'=>route('career.token',['token'=>'__TOKEN__']),'replyUrl'=>route('career.reply',['token'=>'__TOKEN__'])]]);
 }
 public function save(Request $r){
  $this->admin($r);abort_unless($this->role($r)==='director',403,'მონაცემების შეცვლის უფლება არ გაქვს');
  $data=$r->validate(['revision'=>'required|integer|min:0','state'=>'required|array','state.vacancies'=>'required|array','state.templates'=>'required|array','state.cands'=>'required|array']);
  $state=$data['state'];unset($state['role']);
  if(strlen(json_encode($state))>12*1024*1024)abort(413,'მონაცემების ზომამ ლიმიტს გადააჭარბა');
  return DB::transaction(function()use($r,$data,$state){
   $row=DB::table('career_states')->where('id',1)->lockForUpdate()->first();abort_unless($row,500);
   if((int)$row->revision!==(int)$data['revision'])return response()->json(['message'=>'მონაცემები შეიცვალა სხვა სესიაში'],409);
   $original=json_decode($row->state,true)?:[];
   $activeBranchIds=array_fill_keys(array_column($this->branches(),'id'),true);
   foreach($state['vacancies'] as $v){
    $branches=$v['branches']??null;
    if(!is_array($branches))abort(422,'ვაკანსიის ფილიალები არასწორია');
    if(($v['status']??'')==='published' && count($branches)===0)abort(422,'გამოქვეყნებულ ვაკანსიას ფილიალი სჭირდება');
    foreach($branches as $branchId){
     if(!is_string($branchId) || !isset($activeBranchIds[$branchId])){
      // Existing finished vacancies can retain historical (unpublished) stock associations.
      $prior=collect($original['vacancies']??[])->first(fn($old)=>(string)($old['id']??'')===(string)($v['id']??''));
      if($prior && ($v['status']??'')==='finished' && in_array($branchId,$prior['branches']??[],true))continue;
      abort(422,'არჩეული ფილიალი არ არსებობს ან გამორთულია: '.(string)$branchId);
     }
    }
   }

   $oldIds=array_column($original['cands']??[],'id');$newIds=array_column($state['cands']??[],'id');
   if(count(array_diff($oldIds,$newIds)))abort(422,'კანდიდატის წაშლა აკრძალულია');
   // Preserve server-controlled candidate identity and public application data.
   $byId=[];foreach($original['cands']??[] as $c)$byId[(string)$c['id']]=$c;
   foreach($state['cands'] as $i=>$candidate){$id=(string)($candidate['id']??'');if(!isset($byId[$id]))abort(422,'კანდიდატის შექმნა მხოლოდ საჯარო ფორმიდან შეიძლება');
    foreach(['id','vid','first','last','phone','consentData','consentSms','at'] as $key){$state['cands'][$i][$key]=$byId[$id][$key]??null;}
   }
   $state['nid']=max((int)($original['nid']??100),(int)($state['nid']??100));$state['role']='admin';
   DB::table('career_states')->where('id',1)->update(['state'=>json_encode($state,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE),'revision'=>$row->revision+1,'updated_at'=>now()]);
   DB::table('career_action_logs')->insert(['user_id'=>$r->user()->id,'action'=>'save','detail'=>'კარიერის მოდულში ცვლილება','created_at'=>now(),'updated_at'=>now()]);
   return response()->json(['ok'=>true,'revision'=>$row->revision+1]);
  });
 }
 public function token(Request $r,string $token){
  $row=$this->stateRow();$s=json_decode($row->state,true)?:[];
  $c=collect($s['cands']??[])->first(fn($c)=>($c['interview']['token']??null)===$token || ($c['rv']['tok']??null)===$token || ($c['dtoken']??null)===$token);
  abort_unless($c,404);
  // Limit disclosure to this single candidate: bearer tokens must be kept private.
  $keys=['id','vid','first','last','status','interview','dec','dtoken','rv'];$c=array_intersect_key($c,array_flip($keys));
  if(isset($c['interview']))unset($c['interview']['contact'],$c['interview']['whoPhone'],$c['interview']['note']);
  return response()->json(['candidate'=>$c])->header('Cache-Control','no-store');
 }
 public function reply(Request $r,string $token){
  $data=$r->validate(['type'=>'required|in:reserve,interview','answer'=>'required|in:yes,no,confirmed,declined']);
  return DB::transaction(function() use($data,$token){
   $row=DB::table('career_states')->where('id',1)->lockForUpdate()->first();abort_unless($row,404);$s=json_decode($row->state,true)?:[];
   $found=false;
   foreach($s['cands']??[] as &$c){
    if($data['type']==='reserve' && ($c['rv']['tok']??null)===$token && ($c['status']??null)==='reserve'){$c['rv']['state']=$data['answer']==='yes'?'ready':'declined';$c['rv']['at']=now()->toDateString();$c['rv']['byLink']=true;$found=true;break;}
    if($data['type']==='interview' && ($c['interview']['token']??null)===$token && ($c['status']??null)==='interview'){$c['interview']['reply']=in_array($data['answer'],['yes','confirmed'],true)?'confirmed':'declined';$found=true;break;}
   }unset($c);abort_unless($found,404);
   DB::table('career_states')->where('id',1)->update(['state'=>json_encode($s,JSON_UNESCAPED_UNICODE),'revision'=>$row->revision+1,'updated_at'=>now()]);
   DB::table('career_action_logs')->insert(['user_id'=>null,'action'=>'candidate_reply','detail'=>$data['type'],'created_at'=>now(),'updated_at'=>now()]);
   return response()->json(['ok'=>true]);
  });
 }
 public function apply(Request $r){
  $input=$r->validate(['candidate'=>'required|array','candidate.vid'=>'required|integer','candidate.first'=>'required|string|max:150','candidate.phone'=>'required|string|min:9|max:32','candidate.last'=>'nullable|string|max:150','candidate.email'=>'nullable|email|max:254','candidate.consentData'=>'accepted']);
  return DB::transaction(function()use($input,$r){
   $row=DB::table('career_states')->where('id',1)->lockForUpdate()->first();abort_unless($row,500);
   $s=json_decode($row->state,true)?:$this->blank();$c=$input['candidate'];$v=collect($s['vacancies']??[])->first(fn($v)=>(int)$v['id']===(int)$c['vid'] && ($v['status']??'')==='published' && empty($v['hidden']));
   if(!$v)throw ValidationException::withMessages(['vacancy'=>'ვაკანსია არ არის აქტიური']);
   $validIds=array_column($this->branches(),'id');$activeVacBranches=array_values(array_intersect($v['branches']??[],$validIds));if(!$activeVacBranches)throw ValidationException::withMessages(['vacancy'=>'ამ ვაკანსიის ფილიალი ამჟამად არ არის აქტიური']);
   $phone=preg_replace('/\D+/','',$c['phone']);$phone=substr($phone,-9);if(strlen($phone)!==9)throw ValidationException::withMessages(['phone'=>'ტელეფონის ნომერი არასწორია']);
   foreach($s['cands']??[] as $old){$prior=substr(preg_replace('/\D+/','',$old['phone']??''),-9);if((int)($old['vid']??0)===(int)$c['vid'] && $prior===$phone && in_array($old['status']??'', ['new','interview'],true))throw ValidationException::withMessages(['phone'=>'ამ ვაკანსიაზე აქტიური განაცხადი უკვე არსებობს']);}
   $s['nid']=max((int)($s['nid']??100),max(array_map(fn($x)=>(int)($x['id']??0),$s['cands']??[])?:[100]))+1;
   $c['id']=$s['nid'];$c['first']=trim($c['first']);$c['last']=trim($c['last']??'');$c['phone']=$phone;$c['status']='new';$c['at']=now()->toDateString();$c['interview']=null;$c['dec']=null;$c['dtoken']=null;$c['rv']=['state'=>'none'];$c['ev']=['answers'=>[],'character'=>'','rec'=>'','sent'=>false];$c['share']='director';$c['consentData']=true;$c['consentSms']=($c['consentSms']??false)===true;
   // Never trust workflow fields supplied by anonymous browser.
   $allowed=['id','vid','first','last','phone','email','year','city','street','branch','start','noExp','exp','edu','spec','langs','skills','about','social','photo','cv','consentData','consentSms','status','at','interview','ev','dec','dtoken','rv','share'];
   $c=array_intersect_key($c,array_flip($allowed));$c['vid']=(int)$c['vid'];$c['branch']=in_array($c['branch']??'', $activeVacBranches,true)?$c['branch']:$activeVacBranches[0];
   $s['cands'][]=$c;
   if(isset($s['stats'][$v['id']]))$s['stats'][$v['id']]['submits']=($s['stats'][$v['id']]['submits']??0)+1;
   DB::table('career_states')->where('id',1)->update(['state'=>json_encode($s,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE),'revision'=>$row->revision+1,'updated_at'=>now()]);
   DB::table('career_action_logs')->insert(['user_id'=>null,'action'=>'application','detail'=>'ვაკანსია #'.$v['id'].', კანდიდატი #'.$c['id'],'created_at'=>now(),'updated_at'=>now()]);
   return response()->json(['ok'=>true,'id'=>$c['id']],201);
  });
 }
}
