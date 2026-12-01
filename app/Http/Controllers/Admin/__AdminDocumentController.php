<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\{Document,DocumentCategory,Stock,User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{DB,Storage};
use Illuminate\Validation\Rule;
class AdminDocumentController extends Controller {
 private function authorizeDms(): void {abort_unless(auth()->user()?->hasRole('ადმინისტრატორი'),403);}
 private function choices(): array {return ['branches'=>Stock::orderBy('title')->get(['id','title']),'categories'=>DocumentCategory::orderBy('sort_order')->orderBy('name')->get(),'employees'=>User::where('is_active',1)->orderBy('name')->get(['id','name','surname','stock_id'])];}
 public function index(Request $request){$this->authorizeDms();$q=Document::with(['branch','category','employee','creator'])->latest();
  if($request->filled('branch_id')) $q->where('branch_id',$request->integer('branch_id'));
  if($request->filled('category_id')) $q->where('category_id',$request->integer('category_id'));
  if($request->filled('employee_id')) $q->where('employee_id',$request->integer('employee_id'));
  if($request->filled('q')) $q->where('title','like','%'.str_replace(['%','_'],['\%','\_'],$request->input('q')).'%');
  if($request->filled('status')) {if($request->status==='expired')$q->whereDate('expires_at','<',today());elseif($request->status==='soon')$q->whereBetween('expires_at',[today(),today()->addDays(7)]);elseif($request->status==='active')$q->where(fn($x)=>$x->whereNull('expires_at')->orWhereDate('expires_at','>',today()->addDays(7)));}
  return view('admin.documents.index',array_merge($this->choices(),['documents'=>$q->paginate(20)->withQueryString(),'editing'=>null])); }
 public function store(Request $request){$this->authorizeDms();$data=$this->validated($request);$file=$request->file('file');$path=$file->store('private/documents/'.$data['branch_id'].'/'.$data['category_id'],'local');
  if(!$path)return back()->withErrors(['file'=>'ფაილის შენახვა ვერ მოხერხდა.'])->withInput();
  try{Document::create(array_merge($data,['file_path'=>$path,'original_filename'=>$file->getClientOriginalName(),'file_type'=>strtolower($file->getClientOriginalExtension()),'file_size'=>$file->getSize(),'created_by'=>auth()->id()]));}catch(\Throwable $e){Storage::disk('local')->delete($path);throw $e;}
  return back()->with('success','დოკუმენტი დაემატა.'); }
 public function edit(Document $document){$this->authorizeDms();return view('admin.documents.index',array_merge($this->choices(),['documents'=>Document::with(['branch','category','employee'])->latest()->paginate(20),'editing'=>$document]));}
 public function update(Request $request,Document $document){$this->authorizeDms();$data=$this->validated($request,true);$old=$document->file_path;$new=null;
  if($request->hasFile('file')){$file=$request->file('file');$new=$file->store('private/documents/'.$data['branch_id'].'/'.$data['category_id'],'local');if(!$new)return back()->withErrors(['file'=>'ფაილის შენახვა ვერ მოხერხდა.']);$data=array_merge($data,['file_path'=>$new,'original_filename'=>$file->getClientOriginalName(),'file_type'=>strtolower($file->getClientOriginalExtension()),'file_size'=>$file->getSize()]);}
  try{$document->update($data);}catch(\Throwable $e){if($new)Storage::disk('local')->delete($new);throw $e;}if($new)Storage::disk('local')->delete($old);
  return redirect()->route('admin.documents.index')->with('success','დოკუმენტი განახლდა.'); }
 public function download(Document $document){$this->authorizeDms();abort_unless(Storage::disk('local')->exists($document->file_path),404);return Storage::disk('local')->download($document->file_path,$document->original_filename);}
 public function destroy(Document $document){$this->authorizeDms();$path=$document->file_path;$document->delete();Storage::disk('local')->delete($path);return back()->with('success','დოკუმენტი წაიშალა.');}
 public function storeCategory(Request $request){$this->authorizeDms();$d=$request->validate(['name'=>'required|string|max:255']);DocumentCategory::firstOrCreate(['name'=>trim($d['name'])]);return back()->with('success','კატეგორია დამატებულია.');}
 private function validated(Request $request,bool $updating=false):array{return $request->validate([
  'branch_id'=>['required','integer',Rule::exists('stocks','id')],'category_id'=>['required','integer',Rule::exists('document_categories','id')],
  'employee_id'=>['nullable','integer',Rule::exists('users','id')],'title'=>['required','string','max:255'],'description'=>['nullable','string','max:5000'],
  'expires_at'=>['nullable','date_format:Y-m-d'],'file'=>[$updating?'nullable':'required','file','mimes:pdf,doc,docx,jpg,jpeg,png,webp','max:10240']]);}
}
