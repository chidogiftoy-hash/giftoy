<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class AdminBlogController extends Controller
{
    public function index(): View
    {
        return view('admin.pages.blogs.index');
    }

    public function getBlogsForAjax(): JsonResponse
    {
        return Datatables()->of(Blog::query()->latest())
            ->addIndexColumn()
            ->addColumn('action', function ($data) {
                return '<a class="btn btn-primary shadow btn-xs sharp mr-1" href="'.route('admin.blogs.edit', $data->id).'"><i class="fa fa-edit"></i></a> '
                    .'<a class="btn btn-danger shadow btn-xs sharp mr-1" href="javascript:void(0)" onclick="deleteBlog('.(int)$data->id.')"><i class="fa fa-trash"></i></a>';
            })->rawColumns(['action'])->make(true);
    }

    public function create(): View
    {
        return view('admin.pages.blogs.create');
    }

    public function edit($id): View
    {
        $blog = Blog::findOrFail($id);
        return view('admin.pages.blogs.edit', compact('blog'));
    }

    private function validatedBlog(Request $request, ?Blog $blog = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'title_ru' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'description_ru' => ['nullable', 'string'],
            'slug' => ['nullable', 'string', 'max:255', 'regex:/^[a-z0-9-]+$/', Rule::unique('blogs', 'slug')->ignore($blog?->id)],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'image' => [$blog ? 'nullable' : 'required', 'image', 'mimes:jpeg,jpg,png,webp', 'max:5120'],
        ]);
    }

    private function slugFromTitle(string $title): string
    {
        // Georgian Mkhedruli -> readable Latin permalink.
        $ge = preg_split('//u', 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ', -1, PREG_SPLIT_NO_EMPTY);
        $latin = ['a','b','g','d','e','v','z','t','i','k','l','m','n','o','p','zh','r','s','t','u','p','k','gh','q','sh','ch','ts','dz','ts','ch','kh','j','h'];
        $map = array_combine($ge, $latin);
        return trim(Str::slug(strtr(mb_strtolower($title), $map)), '-');
    }

    private function uniqueSlug(string $slug, ?int $exceptId = null): string
    {
        $base = Str::limit($slug, 235, '');
        $candidate = $base;
        $n = 2;
        while (Blog::query()->where('slug', $candidate)->when($exceptId, fn ($q) => $q->where('id', '!=', $exceptId))->exists()) {
            $candidate = $base.'-'.$n++;
        }
        return $candidate;
    }

    private function resolveSlug(array $data, ?Blog $blog = null): string
    {
        $submitted = trim((string)($data['slug'] ?? ''));
        if ($submitted !== '') return $submitted;
        if ($blog && $blog->slug) return $blog->slug;
        $generated = $this->slugFromTitle($data['title']);
        return $this->uniqueSlug($generated ?: 'blog', $blog?->id);
    }

    private function saveImage(Request $request): string
    {
        $directory = public_path('blogs_img');
        File::ensureDirectoryExists($directory);
        $file = $request->file('image');
        $filename = (string) Str::uuid().'.'.$file->extension();
        $file->move($directory, $filename);
        return $filename;
    }

    public function store(Request $request)
    {
        $data = $this->validatedBlog($request);
        unset($data['image']);
        $data['slug'] = $this->resolveSlug($data);
        $data['img'] = $this->saveImage($request);
        Blog::create($data);
        return redirect()->route('admin.blogs.index')->with('success', 'სიახლე წარმატებით დაემატა!');
    }

    public function update(Request $request, $id)
    {
        $blog = Blog::findOrFail($id);
        $data = $this->validatedBlog($request, $blog);
        unset($data['image']);
        $data['slug'] = $this->resolveSlug($data, $blog);
        if ($request->hasFile('image')) {
            $previous = $blog->img;
            $data['img'] = $this->saveImage($request);
        }
        $blog->update($data);
        if (!empty($previous) && is_file(public_path('blogs_img/'.$previous))) {
            @unlink(public_path('blogs_img/'.$previous));
        }
        return redirect()->route('admin.blogs.index')->with('success', 'სიახლე წარმატებით განახლდა!');
    }

    public function deleteBlog(Request $request)
    {
        try {
            Blog::findOrFail($request->id)->delete();
            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception) {
            return jsonResponse(['status' => 0]);
        }
    }
}
