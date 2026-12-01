@extends('admin.layouts.app')

@section('content')
<style>
.dmc { max-width: 1100px; margin: 0 auto; padding: 24px; color: #213451; }
.dmc * { box-sizing: border-box; }
.dmc-header { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 15px; margin-bottom: 22px; }
.dmc h1 { font-size: 27px; font-weight: 800; margin: 0; }
.dmc-muted { color: #8190a4; font-size: 13px; }
.dmc-card { background: white; border: 1px solid #e3eaf4; padding: 24px; border-radius: 18px; box-shadow: 0 12px 32px #1834580b; margin-bottom: 20px; }
.dmc-form { display: flex; flex-wrap: wrap; align-items: end; gap: 12px; }
.dmc-field { display: flex; flex-direction: column; flex: 1; min-width: 210px; gap: 7px; }
.dmc-field label { font-weight: 700; font-size: 13px; }
.dmc-input { border: 1px solid #dce5f0; border-radius: 11px; min-height: 44px; padding: 10px 13px; width: 100%; }
.dmc-input:focus { outline: 3px solid #2563eb1c; border-color: #2563eb; }
.dmc-btn { border: 1px solid #dae4f2; background: #f4f7fc; color: #36537c; padding: 10px 14px; border-radius: 10px; cursor: pointer; text-decoration: none; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; }
.dmc-btn.primary { background: #2563eb; color: white; border-color: #2563eb; }
.dmc-btn.danger { background: #fff1f3; color: #c83549; border-color: #ffdade; }
.dmc-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 0; border-bottom: 1px solid #edf1f6; }
.dmc-row:last-child { border-bottom: 0; }
.dmc-row form { margin: 0; }
.dmc-row .dmc-field { min-width: 180px; }
.dmc-icons svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.dmc-title { margin: 0 0 16px; font-size: 17px; font-weight: 800; }
@media(max-width:600px) { .dmc { padding: 12px; } .dmc-card { padding: 16px; } .dmc-row form { width: 100%; } }
</style>
<div class="page-content">
    <div class="dmc dmc-icons">
        <div class="dmc-header">
            <div>
                <h1>კატეგორიების მართვა</h1>
                <p class="dmc-muted">დაამატეთ, შეცვალეთ ან წაშალეთ დოკუმენტების კატეგორიები.</p>
            </div>
            <a class="dmc-btn" href="{{ route('admin.documents.index') }}">
                <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg> ფაილების მენეჯერი
            </a>
        </div>
        @if(session('success'))
            <div class="alert alert-success">{{ session('success') }}</div>
        @endif
        @if($errors->any())
            <div class="alert alert-danger">{{ $errors->first() }}</div>
        @endif
        <div class="dmc-card">
            <h2 class="dmc-title">ახალი კატეგორიის დამატება</h2>
            <form class="dmc-form" action="{{ route('admin.documents.categories.store') }}" method="POST">
                @csrf
                <div class="dmc-field">
                    <label for="categoryName">კატეგორიის დასახელება</label>
                    <input class="dmc-input" id="categoryName" name="name" maxlength="255" value="{{ old('name') }}" required placeholder="მაგ. ხელშეკრულებები">
                </div>
                <button type="submit" class="dmc-btn primary">
                    <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg> დამატება
                </button>
            </form>
        </div>
        <div class="dmc-card">
            <h2 class="dmc-title">არსებული კატეგორიები ({{ $categories->count() }})</h2>
            @forelse($categories as $category)
                <div class="dmc-row">
                    <svg style="width:30px;height:30px;color:#e6a633" viewBox="0 0 24 24"><path d="M3 7h7l2 2h11v12H3z"/></svg>
                    <form class="dmc-form" style="flex:1" method="POST" action="{{ route('admin.documents.categories.update', $category) }}">
                        @csrf
                        @method('PATCH')
                        <div class="dmc-field">
                            <label for="category-{{ $category->id }}">დასახელება</label>
                            <input class="dmc-input" id="category-{{ $category->id }}" name="name" value="{{ $category->name }}" required maxlength="255">
                        </div>
                        <button type="submit" class="dmc-btn">
                            <svg viewBox="0 0 24 24"><path d="M12 20h9M16 4l4 4-11 11-5 1 1-5z"/></svg> შენახვა
                        </button>
                    </form>
                    <form method="POST" action="{{ route('admin.documents.categories.destroy', $category) }}" onsubmit="return confirm('ნამდვილად გსურთ კატეგორიის წაშლა? თუ მას დოკუმენტები აქვს, წაშლა დაიბლოკება.')">
                        @csrf
                        @method('DELETE')
                        <button class="dmc-btn danger" type="submit" title="წაშლა">
                            <svg viewBox="0 0 24 24"><path d="M4 7h16M6 7l1 14h10l1-14M10 11v7M14 11v7M9 7V4h6v3"/></svg> წაშლა
                        </button>
                    </form>
                </div>
            @empty
                <p class="dmc-muted">კატეგორიები ჯერ არ არის.</p>
            @endforelse
        </div>
    </div>
</div>
@endsection
