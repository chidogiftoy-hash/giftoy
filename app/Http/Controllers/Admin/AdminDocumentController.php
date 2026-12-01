<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\{Document,DocumentCategory,Stock,User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{DB,Storage};
use Illuminate\Validation\Rule;
class AdminDocumentController extends Controller {
 private function authorizeDms(): void {abort_unless(auth()->user()?->hasRole('ადმინისტრატორი'),403);}
 private function eligibleEmployees() {
  // Only accounts with at least one staff/management role; regular shoppers are excluded.
  return User::where('is_active', 1)->whereHas('roles', function ($query) {
   $query->whereNotIn('name', ['მომხმარებელი', 'user', 'User', 'customer', 'Customer', 'კლიენტი']);
  });
 }
 private function employeeRule(): \Closure {
  return function ($attribute, $value, $fail) {
   if ($value !== null && $value !== '' && !$this->eligibleEmployees()->whereKey($value)->exists()) {
    $fail('აირჩიეთ თანამშრომელი, რომელსაც შესაბამისი როლი აქვს.');
   }
  };
 }
 private function choices(): array {return ['branches'=>Stock::orderBy('title')->get(['id','title']),'categories'=>DocumentCategory::orderBy('sort_order')->orderBy('name')->get(),'employees'=>$this->eligibleEmployees()->orderBy('name')->orderBy('surname')->get(['id','name','surname','stock_id'])];}
 public function index(Request $request){
  $this->authorizeDms();
  $filters=$request->validate([
   'branch_id'=>['nullable','integer',Rule::exists('stocks','id')],
   'category_id'=>['nullable','integer',Rule::exists('document_categories','id')],
   'employee_id'=>['nullable','integer',Rule::exists('users','id')],
   'q'=>['nullable','string','max:255'],
   'status'=>['nullable',Rule::in(['active','soon','expired'])],
   'date_from'=>['nullable','date_format:Y-m-d'],
   'date_to'=>['nullable','date_format:Y-m-d','after_or_equal:date_from'],
   'expires_from'=>['nullable','date_format:Y-m-d'],
   'expires_to'=>['nullable','date_format:Y-m-d','after_or_equal:expires_from'],
  ]);
  $selectedBranch=isset($filters['branch_id'])?Stock::findOrFail($filters['branch_id']):null;
  $selectedCategory=isset($filters['category_id'])?DocumentCategory::findOrFail($filters['category_id']):null;
  $hasFilter=collect($filters)->except(['branch_id','category_id'])->filter(fn($v)=>$v!==null&&$v!=='')->isNotEmpty() || ($selectedCategory && !$selectedBranch);
  $query=Document::query();
  if($selectedBranch)$query->where('branch_id',$selectedBranch->id);
  if($selectedCategory)$query->where('category_id',$selectedCategory->id);
  if(!empty($filters['employee_id']))$query->where('employee_id',$filters['employee_id']);
  if(!empty($filters['q'])){
   $term=str_replace(['\\','%','_'],['\\\\','\\%','\\_'],$filters['q']);
   $query->where(fn($q)=>$q->where('title','like','%'.$term.'%')->orWhere('original_filename','like','%'.$term.'%'));
  }
  if(!empty($filters['date_from']))$query->whereDate('created_at','>=',$filters['date_from']);
  if(!empty($filters['date_to']))$query->whereDate('created_at','<=',$filters['date_to']);
  if(!empty($filters['expires_from']))$query->whereDate('expires_at','>=',$filters['expires_from']);
  if(!empty($filters['expires_to']))$query->whereDate('expires_at','<=',$filters['expires_to']);
  if(!empty($filters['status'])){
   if($filters['status']==='expired')$query->whereDate('expires_at','<',today());
   elseif($filters['status']==='soon')$query->whereBetween('expires_at',[today(),today()->addDays(7)]);
   else $query->where(fn($q)=>$q->whereNull('expires_at')->orWhereDate('expires_at','>',today()->addDays(7)));
  }
  $folderBranches=collect();$folderCategories=collect();$documents=null;
  $totalCategories=0;
  if(!$hasFilter && !$selectedCategory){
   if(!$selectedBranch){
    // Show all existing branches, even those without any documents.
    $completedByBranch = DB::table('dms_category_completions')
     ->join('document_categories', 'document_categories.id', '=', 'dms_category_completions.category_id')
     ->select('dms_category_completions.branch_id')
     ->selectRaw('COUNT(*) as completed_categories')
     ->where('dms_category_completions.is_complete', 1)
     ->groupBy('dms_category_completions.branch_id');
    $totalCategories = DocumentCategory::count();
    $folderBranches=Stock::query()
     ->leftJoin('dms_branch_orders','dms_branch_orders.branch_id','=','stocks.id')
     ->leftJoinSub($completedByBranch, 'dms_progress', function ($join) {
      $join->on('dms_progress.branch_id', '=', 'stocks.id');
     })
     ->select('stocks.id','stocks.title')
     ->selectRaw('COALESCE(dms_progress.completed_categories, 0) as completed_categories')
     ->selectSub(Document::query()->selectRaw('COUNT(*)')->whereColumn('branch_id','stocks.id'),'documents_count')
     ->orderByRaw('COALESCE(dms_branch_orders.sort_order, 2147483647) ASC')
     ->orderBy('stocks.title')->get();
   }else{
    // Every category is visible for every branch, including empty categories.
    $folderCategories=DocumentCategory::query()
     ->select('document_categories.id','document_categories.name','document_categories.sort_order')
     ->selectSub(Document::query()->selectRaw('COUNT(*)')
      ->whereColumn('category_id','document_categories.id')
      ->where('branch_id',$selectedBranch->id),'documents_count')
     ->selectSub(DB::table('dms_category_completions')->select('is_complete')
      ->whereColumn('category_id','document_categories.id')
      ->where('branch_id',$selectedBranch->id)->limit(1),'is_complete')
     ->orderBy('document_categories.sort_order')->orderBy('document_categories.name')->get();
   }
  }else{
   $documents=$query->with(['employee','creator','category','branch'])->latest()->paginate(25)->withQueryString();
  }
  $filterBranches=Stock::query()->whereIn('id',Document::query()->select('branch_id'))->orderBy('title')->get(['id','title']);
  $filterCategories=DocumentCategory::query()->orderBy('sort_order')->orderBy('name')->get(['id','name']);
  $employees=$this->eligibleEmployees()->whereIn('id',Document::query()->whereNotNull('employee_id')->select('employee_id'))
   ->orderBy('name')->orderBy('surname')->get(['id','name','surname']);
  return view('admin.documents.index',compact('selectedBranch','selectedCategory','folderBranches','folderCategories','documents','employees','filterBranches','filterCategories','hasFilter','totalCategories'));
 }
 public function updateCategoryCompletion(Request $request){
  $this->authorizeDms();
  $data=$request->validate([
   'branch_id'=>['required','integer',Rule::exists('stocks','id')],
   'category_id'=>['required','integer',Rule::exists('document_categories','id')],
   'is_complete'=>['required','boolean'],
  ]);
  $complete=(bool)$data['is_complete'];
  DB::table('dms_category_completions')->updateOrInsert(
   ['branch_id'=>$data['branch_id'],'category_id'=>$data['category_id']],
   ['is_complete'=>$complete,'completed_by'=>$complete?auth()->id():null,
    'completed_at'=>$complete?now():null,'updated_at'=>now()]
  );
  return response()->json(['ok'=>true,'is_complete'=>$complete]);
 }
 public function create(){ $this->authorizeDms();return view('admin.documents.create',array_merge($this->choices(),['editing'=>null])); }
 public function createCategory(){ $this->authorizeDms();return view('admin.documents.category-create',['categories'=>DocumentCategory::orderBy('sort_order')->orderBy('name')->get()]); }
 public function store(Request $request){
  $this->authorizeDms();
  $data=$request->validate([
   'branch_id'=>['required','integer',Rule::exists('stocks','id')],
   'category_id'=>['required','integer',Rule::exists('document_categories','id')],
   'employee_id'=>['nullable','integer',Rule::exists('users','id'),$this->employeeRule()],
   'title'=>['nullable','string','max:255'],
   'description'=>['nullable','string','max:5000'],
   'expires_at'=>['nullable','date_format:Y-m-d'],
   'files'=>['required','array','min:1','max:20'],
   'files.*'=>['required','file','mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png,webp','max:10240'],
  ]);
  $saved=[];
  try {
   DB::transaction(function() use($request,$data,&$saved){
    foreach($request->file('files') as $file){
     $path=$file->store('private/documents/'.$data['branch_id'].'/'.$data['category_id'],'local');
     if(!$path)throw new \RuntimeException('ფაილის შენახვა ვერ მოხერხდა.');
     $saved[]=$path;
     Document::create([
      'branch_id'=>$data['branch_id'],'category_id'=>$data['category_id'],
      'employee_id'=>$data['employee_id']??null,
      'title'=>trim($data['title']??'')!=='' ? trim($data['title']) : pathinfo($file->getClientOriginalName(),PATHINFO_FILENAME),
      'description'=>$data['description']??null,'expires_at'=>$data['expires_at']??null,
      'file_path'=>$path,'original_filename'=>$file->getClientOriginalName(),
      'file_type'=>strtolower($file->getClientOriginalExtension()),
      'file_size'=>$file->getSize(),'created_by'=>auth()->id(),
     ]);
    }
   });
  } catch(\Throwable $e){
   Storage::disk('local')->delete($saved);
   throw $e;
  }
  $message=count($saved).' დოკუმენტი წარმატებით აიტვირთა.';
  if($request->expectsJson())return response()->json(['message'=>$message,'count'=>count($saved),'redirect'=>route('admin.documents.index',['branch_id'=>$data['branch_id'],'category_id'=>$data['category_id']])]);
  return redirect()->route('admin.documents.index',['branch_id'=>$data['branch_id'],'category_id'=>$data['category_id']])->with('success',$message);
 }
 public function edit(Document $document){$this->authorizeDms();return view('admin.documents.create',array_merge($this->choices(),['editing'=>$document]));}
 public function update(Request $request,Document $document){$this->authorizeDms();$data=$this->validated($request,true);$old=$document->file_path;$new=null;
  if($request->hasFile('file')){$file=$request->file('file');$new=$file->store('private/documents/'.$data['branch_id'].'/'.$data['category_id'],'local');if(!$new)return back()->withErrors(['file'=>'ფაილის შენახვა ვერ მოხერხდა.']);$data=array_merge($data,['file_path'=>$new,'original_filename'=>$file->getClientOriginalName(),'file_type'=>strtolower($file->getClientOriginalExtension()),'file_size'=>$file->getSize()]);}
  try{$document->update($data);}catch(\Throwable $e){if($new)Storage::disk('local')->delete($new);throw $e;}if($new)Storage::disk('local')->delete($old);
  return redirect()->route('admin.documents.index',['branch_id'=>$document->branch_id,'category_id'=>$document->category_id])->with('success','დოკუმენტი განახლდა.'); }
 public function preview(Document $document){
  $this->authorizeDms();
  $types=['pdf'=>'application/pdf','jpg'=>'image/jpeg','jpeg'=>'image/jpeg','png'=>'image/png','webp'=>'image/webp'];
  $extension=strtolower((string)$document->file_type);
  abort_unless(isset($types[$extension]),415,'ამ ფორმატის ბრაუზერში დათვალიერება არ არის მხარდაჭერილი.');
  $disk=Storage::disk('local');
  abort_unless($disk->exists($document->file_path),404);
  $filename=str_replace(["\r","\n",'"'], '', basename((string)$document->original_filename));
  $fallback='document.'.$extension;
  return response()->file($disk->path($document->file_path),[
   'Content-Type'=>$types[$extension],
   'Content-Disposition'=>'inline; filename="'.$fallback.'"; filename*=UTF-8\'\''.rawurlencode($filename),
   'X-Content-Type-Options'=>'nosniff',
   'Cache-Control'=>'private, no-store, max-age=0',
  ]);
 }
 public function download(Document $document){$this->authorizeDms();abort_unless(Storage::disk('local')->exists($document->file_path),404);return Storage::disk('local')->download($document->file_path,$document->original_filename);}
 public function destroy(Document $document){$this->authorizeDms();$path=$document->file_path;$document->delete();Storage::disk('local')->delete($path);return back()->with('success','დოკუმენტი წაიშალა.');}
 public function storeCategory(Request $request){$this->authorizeDms();$d=$request->validate(['name'=>'required|string|max:255']);DocumentCategory::firstOrCreate(['name'=>trim($d['name'])]);return redirect()->route('admin.documents.categories.create')->with('success','კატეგორია დამატებულია.');}
 public function updateCategory(Request $request,DocumentCategory $category){
  $this->authorizeDms();
  $data=$request->validate(['name'=>['required','string','max:255',Rule::unique('document_categories','name')->ignore($category->id)]]);
  $category->update(['name'=>trim($data['name'])]);
  return back()->with('success','კატეგორია განახლდა.');
 }
 public function destroyCategory(DocumentCategory $category){
  $this->authorizeDms();
  if($category->documents()->exists())return back()->withErrors(['category'=>'კატეგორიას დოკუმენტები აქვს. წაშლამდე გადაიტანეთ ან წაშალეთ ისინი.']);
  $category->delete();
  return back()->with('success','კატეგორია წაიშალა.');
 }
 public function sortFolders(Request $request){
  $this->authorizeDms();
  $data=$request->validate([
   'type'=>['required',Rule::in(['branches','categories'])],
   'branch_id'=>['nullable','integer',Rule::exists('stocks','id')],
   'ids'=>['required','array','min:1','max:500'],
   'ids.*'=>['required','integer','distinct'],
  ]);
  $ids=array_map('intval',$data['ids']);
  if($data['type']==='branches'){
   $valid=Stock::whereIn('id',$ids)->whereIn('id',Document::query()->select('branch_id'))->count();
   abort_unless($valid===count($ids),422);
   DB::transaction(function()use($ids){
    foreach($ids as $position=>$id){
     DB::table('dms_branch_orders')->updateOrInsert(['branch_id'=>$id],['sort_order'=>$position+1]);
    }
   });
  }else{
   $branchId=$data['branch_id']??null;
   abort_unless($branchId,422);
   $valid=DocumentCategory::whereIn('id',$ids)->whereHas('documents',fn($q)=>$q->where('branch_id',$branchId))->count();
   abort_unless($valid===count($ids),422);
   // Category order is global because document_categories.sort_order is a shared column.
   DB::transaction(function()use($ids){
    foreach($ids as $position=>$id){DocumentCategory::whereKey($id)->update(['sort_order'=>$position+1]);}
   });
  }
  return response()->json(['ok'=>true]);
 }
 private function validated(Request $request,bool $updating=false):array{return $request->validate([
  'branch_id'=>['required','integer',Rule::exists('stocks','id')],'category_id'=>['required','integer',Rule::exists('document_categories','id')],
  'employee_id'=>['nullable','integer',Rule::exists('users','id'),$this->employeeRule()],'title'=>['required','string','max:255'],'description'=>['nullable','string','max:5000'],
  'expires_at'=>['nullable','date_format:Y-m-d'],'file'=>[$updating?'nullable':'required','file','mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png,webp','max:10240']]);}
}
