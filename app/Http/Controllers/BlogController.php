<?php

namespace App\Http\Controllers;

use App\Models\Blog;
use Illuminate\Http\Request;
use Illuminate\View\View;

class BlogController extends Controller
{
    public function index(Request $request): View
    {
        $search = trim((string) $request->query('q', ''));
        $blogs = Blog::query()
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('title', 'like', '%'.$search.'%')
                        ->orWhere('title_en', 'like', '%'.$search.'%')
                        ->orWhere('title_ru', 'like', '%'.$search.'%');
                });
            })
            ->latest('created_at')
            ->paginate(9)
            ->withQueryString();

        return view('website.pages.blog.index', compact('blogs', 'search'));
    }

    public function show(string $slug)
    {
        $blog = Blog::query()->where('slug', $slug)->first();
        if (!$blog && ctype_digit($slug)) {
            $blog = Blog::find($slug);
        }
        abort_unless($blog, 404);

        $related = Blog::query()
            ->whereKeyNot($blog->getKey())
            ->latest('created_at')
            ->limit(3)
            ->get();

        return view('website.pages.blog.show', compact('blog', 'related'));
    }
}
