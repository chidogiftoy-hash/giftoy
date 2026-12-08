<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DmsCompany;
use App\Models\DmsCompanyDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AdminDmsCompanyController extends Controller
{
    private function authorizeDms(): void
    {
        abort_unless(auth()->user()?->hasRole('ადმინისტრატორი'), 403);
    }

    private function companyRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'identification_code' => ['nullable', 'string', 'max:50'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:10000'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    public function index(Request $request)
    {
        $this->authorizeDms();
        $request->validate(['q' => ['nullable', 'string', 'max:255']]);
        $companies = DmsCompany::query()->withCount('documents')
            ->when($request->filled('q'), function ($query) use ($request) {
                $term = $request->input('q');
                $query->where(function ($q) use ($term) {
                    $q->where('name', 'like', '%' . $term . '%')
                      ->orWhere('identification_code', 'like', '%' . $term . '%');
                });
            })
            ->orderBy('sort_order')->orderBy('id')->get();
        return view('admin.documents.companies.index', compact('companies'));
    }

    public function create()
    {
        $this->authorizeDms();
        return view('admin.documents.companies.form', ['company' => new DmsCompany()]);
    }

    public function store(Request $request)
    {
        $this->authorizeDms();
        $data = $request->validate($this->companyRules());
        $data['sort_order'] = (int) DmsCompany::max('sort_order') + 1;
        $company = DmsCompany::create($data);
        return redirect()->route('admin.documents.companies.show', $company)->with('success', 'კომპანია დაემატა.');
    }

    public function edit(DmsCompany $company)
    {
        $this->authorizeDms();
        return view('admin.documents.companies.form', compact('company'));
    }

    public function update(Request $request, DmsCompany $company)
    {
        $this->authorizeDms();
        $company->update($request->validate($this->companyRules()));
        return redirect()->route('admin.documents.companies.show', $company)->with('success', 'კომპანია განახლდა.');
    }

    public function destroy(DmsCompany $company)
    {
        $this->authorizeDms();
        if ($company->documents()->exists()) {
            return back()->withErrors(['company' => 'კომპანიას აქვს ფაილები; წაშლა დაბლოკილია.']);
        }
        $company->delete();
        return redirect()->route('admin.documents.companies.index')->with('success', 'კომპანია წაიშალა.');
    }

    public function sort(Request $request)
    {
        $this->authorizeDms();
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer', 'distinct', Rule::exists('dms_companies', 'id')],
        ]);
        $count = DmsCompany::count();
        if (count($data['ids']) !== $count) {
            return response()->json(['message' => 'სორტირებისთვის საჭიროა ყველა კომპანია (ძიების გარეშე).'], 422);
        }
        DB::transaction(function () use ($data) {
            foreach ($data['ids'] as $index => $id) {
                DmsCompany::whereKey($id)->update(['sort_order' => $index]);
            }
        });
        return response()->json(['ok' => true]);
    }

    public function show(Request $request, DmsCompany $company)
    {
        $this->authorizeDms();
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'created_from' => ['nullable', 'date_format:Y-m-d'],
            'created_to' => ['nullable', 'date_format:Y-m-d'],
            'expires_from' => ['nullable', 'date_format:Y-m-d'],
            'expires_to' => ['nullable', 'date_format:Y-m-d'],
            'status' => ['nullable', Rule::in(['active', 'soon', 'expired'])],
        ]);
        $documents = $company->documents()->with('creator')
            ->when(!empty($filters['q']), function ($query) use ($filters) {
                $term = $filters['q'];
                $query->where(function ($q) use ($term) {
                    $q->where('title', 'like', '%' . $term . '%')
                      ->orWhere('description', 'like', '%' . $term . '%')
                      ->orWhere('original_filename', 'like', '%' . $term . '%');
                });
            })
            ->when(!empty($filters['created_from']), fn($q) => $q->whereDate('created_at', '>=', $filters['created_from']))
            ->when(!empty($filters['created_to']), fn($q) => $q->whereDate('created_at', '<=', $filters['created_to']))
            ->when(!empty($filters['expires_from']), fn($q) => $q->whereDate('expires_at', '>=', $filters['expires_from']))
            ->when(!empty($filters['expires_to']), fn($q) => $q->whereDate('expires_at', '<=', $filters['expires_to']))
            ->when(!empty($filters['status']), function ($q) use ($filters) {
                if ($filters['status'] === 'expired') $q->whereDate('expires_at', '<', today());
                elseif ($filters['status'] === 'soon') $q->whereBetween('expires_at', [today(), today()->addDays(7)]);
                else $q->where(fn($s) => $s->whereNull('expires_at')->orWhereDate('expires_at', '>', today()->addDays(7)));
            })
            ->latest()->paginate(20)->withQueryString();
        return view('admin.documents.companies.show', compact('company', 'documents'));
    }

    public function upload(Request $request, DmsCompany $company)
    {
        $this->authorizeDms();
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'expires_at' => ['nullable', 'date_format:Y-m-d'],
            'files' => ['required', 'array', 'min:1', 'max:20'],
            'files.*' => ['required', 'file', 'mimes:pdf,doc,docx,jpg,jpeg,png,webp,xlsx,xls', 'max:10240'],
        ]);
        $saved = [];
        try {
            foreach ($request->file('files') as $file) {
                $path = $file->store('company-documents/' . $company->id, 'local');
                $saved[] = $path;
                $company->documents()->create([
                    'title' => $data['title'],
                    'description' => $data['description'] ?? null,
                    'expires_at' => $data['expires_at'] ?? null,
                    'file_path' => $path,
                    'original_filename' => $file->getClientOriginalName(),
                    'file_type' => strtolower($file->getClientOriginalExtension()),
                    'file_size' => $file->getSize(),
                    'created_by' => auth()->id(),
                ]);
            }
        } catch (\Throwable $e) {
            // Remove any newly created records/files from an incomplete batch.
            $company->documents()->whereIn('file_path', $saved)->delete();
            foreach ($saved as $path) Storage::disk('local')->delete($path);
            throw $e;
        }
        if ($request->expectsJson()) return response()->json(['ok' => true, 'redirect' => route('admin.documents.companies.show', $company)]);
        return redirect()->route('admin.documents.companies.show', $company)->with('success', 'ფაილები აიტვირთა.');
    }

    public function editDocument(DmsCompany $company, DmsCompanyDocument $document)
    {
        $this->authorizeDms();
        $this->checkDocument($company, $document);
        return view('admin.documents.companies.document-edit', compact('company', 'document'));
    }

    public function updateDocument(Request $request, DmsCompany $company, DmsCompanyDocument $document)
    {
        $this->authorizeDms();
        $this->checkDocument($company, $document);
        $document->update($request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'expires_at' => ['nullable', 'date_format:Y-m-d'],
        ]));
        return redirect()->route('admin.documents.companies.show', $company)->with('success', 'დოკუმენტი განახლდა.');
    }

    private function checkDocument(DmsCompany $company, DmsCompanyDocument $document): void
    {
        abort_unless((int) $document->company_id === (int) $company->id, 404);
    }

    private function fileResponse(DmsCompany $company, DmsCompanyDocument $document, bool $inline)
    {
        $this->authorizeDms();
        $this->checkDocument($company, $document);
        abort_unless(Storage::disk('local')->exists($document->file_path), 404);
        $absolutePath = Storage::disk('local')->path($document->file_path);
        $mime = match (strtolower($document->file_type)) {
            'pdf' => 'application/pdf',
            'jpg', 'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'webp' => 'image/webp',
            default => 'application/octet-stream',
        };
        $isPreviewable = in_array(strtolower($document->file_type), ['pdf', 'jpg', 'jpeg', 'png', 'webp'], true);
        $filename = str_replace(["\r", "\n", '"', '/', "\\"], '', $document->original_filename);
        $headers = [
            'Content-Type' => $mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
            'Content-Disposition' => ($inline && $isPreviewable ? 'inline' : 'attachment') . '; filename="' . ($filename ?: 'document') . '"',
        ];
        return response()->file($absolutePath, $headers);
    }

    public function preview(DmsCompany $company, DmsCompanyDocument $document)
    {
        return $this->fileResponse($company, $document, true);
    }

    public function download(DmsCompany $company, DmsCompanyDocument $document)
    {
        return $this->fileResponse($company, $document, false);
    }

    public function destroyDocument(DmsCompany $company, DmsCompanyDocument $document)
    {
        $this->authorizeDms();
        $this->checkDocument($company, $document);
        $path = $document->file_path;
        $document->delete();
        Storage::disk('local')->delete($path);
        return back()->with('success', 'ფაილი წაიშალა.');
    }
}
