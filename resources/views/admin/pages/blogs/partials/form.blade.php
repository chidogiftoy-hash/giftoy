@php
    $isEdit = $blog !== null;
    $value = fn($key, $default = '') => old($key, $blog?->{$key} ?? $default);
@endphp
{{-- FREE JODIT EDITOR (no account or API key) --}}
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/jodit/4.13.9/es2021/jodit.min.css">
<style>
.blog-editor-note{padding:9px 12px;border-radius:8px;background:#eff8f4;color:#176b47;font-size:12px;display:inline-flex;gap:8px;align-items:center;margin-bottom:12px}
.jodit-container{border-radius:10px!important;overflow:hidden;border:1px solid #dde4ee!important}
.jodit-workplace{background:#fff}
</style>
<div class="page-content">
    <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
            <div><h4 class="mb-1">{{ $isEdit ? 'სიახლის რედაქტირება' : 'ახალი სიახლის დამატება' }}</h4>
                <p class="text-muted mb-0">კონტენტი, SEO და სურათი ერთ სივრცეში</p></div>
            <a href="{{ route('admin.blogs.index') }}" class="btn btn-light"><i class="bx bx-arrow-back"></i> უკან</a>
        </div>
        @if($errors->any())
            <div class="alert alert-danger"><strong>გადაამოწმეთ ველები:</strong><ul class="mb-0 mt-2">@foreach($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul></div>
        @endif
        <form id="blogForm" method="POST" enctype="multipart/form-data" action="{{ $isEdit ? route('admin.blogs.update', $blog->id) : route('admin.blogs.store') }}">
            @csrf
            <div class="row g-4">
                <div class="col-xl-8">
                    <div class="card border-0 shadow-sm"><div class="card-body p-4">
                        <h5 class="mb-3">ძირითადი ინფორმაცია</h5><div class="blog-editor-note">✓ Jodit Editor — სრულიად უფასო, API Key-ის გარეშე</div>
                        <ul class="nav nav-pills mb-4" id="langTabs" role="tablist">
                            <li class="nav-item"><button class="nav-link active" type="button" data-bs-toggle="tab" data-bs-target="#lang-ka">ქართული</button></li>
                            <li class="nav-item"><button class="nav-link" type="button" data-bs-toggle="tab" data-bs-target="#lang-en">English</button></li>
                            <li class="nav-item"><button class="nav-link" type="button" data-bs-toggle="tab" data-bs-target="#lang-ru">Русский</button></li>
                        </ul>
                        <div class="tab-content">
                            @foreach(['ka'=>'ქართული','en'=>'English','ru'=>'Русский'] as $lang => $label)
                                @php $suffix = $lang === 'ka' ? '' : '_'.$lang; @endphp
                                <div class="tab-pane fade {{ $lang === 'ka' ? 'show active' : '' }}" id="lang-{{ $lang }}">
                                    <div class="mb-3"><label class="form-label fw-semibold" for="title{{ $suffix }}">სათაური — {{ $label }}</label>
                                        <input class="form-control form-control-lg" id="title{{ $suffix }}" name="title{{ $suffix }}" maxlength="255" value="{{ $value('title'.$suffix) }}" {{ $lang === 'ka' ? 'required' : '' }}></div>
                                    <div class="mb-0"><label class="form-label fw-semibold" for="description{{ $suffix }}">აღწერა — {{ $label }}</label>
                                        <textarea class="form-control jodit-editor" id="description{{ $suffix }}" name="description{{ $suffix }}" rows="14">{{ $value('description'.$suffix) }}</textarea></div>
                                </div>
                            @endforeach
                        </div>
                    </div></div>
                    <div class="card border-0 shadow-sm"><div class="card-body p-4">
                        <h5 class="mb-3">SEO პარამეტრები</h5>
                        <div class="mb-3"><label class="form-label fw-semibold" for="slug">URL Slug</label>
                            <div class="input-group"><span class="input-group-text">/blog/</span><input class="form-control" name="slug" id="slug" maxlength="255" pattern="[a-z0-9-]+" value="{{ $value('slug') }}" placeholder="automatic-slug"><button class="btn btn-outline-secondary" type="button" id="regenSlug">განახლება</button></div>
                            <small class="text-muted">სათაურიდან ავტომატურად შეიქმნება. სურვილისამებრ შეცვალეთ ხელით. უნიკალურობას სერვერი ამოწმებს.</small></div>
                        <div class="mb-3"><div class="d-flex justify-content-between"><label class="form-label fw-semibold" for="meta_title">Meta Title</label><small class="text-muted"><span id="metaTitleCount">0</span>/60 რეკომენდებული</small></div>
                            <input class="form-control" id="meta_title" name="meta_title" maxlength="255" value="{{ $value('meta_title') }}" placeholder="სათაური Google-ისთვის"></div>
                        <div class="mb-3"><div class="d-flex justify-content-between"><label class="form-label fw-semibold" for="meta_description">Meta Description</label><small class="text-muted"><span id="metaDescriptionCount">0</span>/160 რეკომენდებული</small></div>
                            <textarea class="form-control" id="meta_description" name="meta_description" rows="3" maxlength="1000" placeholder="მოკლე აღწერა საძიებო სისტემებისთვის">{{ $value('meta_description') }}</textarea></div>
                        <div class="p-3 border rounded bg-light"><small class="text-muted">Google ძიების სავარაუდო პრევიუ</small><div id="seoPreviewTitle" class="fw-semibold mt-2" style="color:#1a0dab;font-size:18px"></div><div id="seoPreviewUrl" class="small text-success"></div><div id="seoPreviewDescription" class="small text-muted mt-1"></div></div>
                    </div></div>
                </div>
                <div class="col-xl-4"><div class="card border-0 shadow-sm"><div class="card-body p-4">
                    <h5 class="mb-3">მთავარი სურათი</h5>
                    <div class="border rounded overflow-hidden mb-3 bg-light text-center" style="min-height:190px;display:flex;align-items:center;justify-content:center">
                        <img id="imagePreview" src="{{ $isEdit && $blog->img ? asset('blogs_img/'.$blog->img) : '' }}" alt="Preview" style="width:100%;max-height:260px;object-fit:contain;{{ $isEdit && $blog->img ? '' : 'display:none' }}">
                        <div id="imagePlaceholder" class="text-muted p-5" style="{{ $isEdit && $blog->img ? 'display:none' : '' }}">აირჩიეთ სურათი</div>
                    </div>
                    <input class="form-control" type="file" name="image" id="image" accept="image/jpeg,image/png,image/webp" {{ $isEdit ? '' : 'required' }}>
                    <small class="text-muted d-block mt-2">JPG, PNG, WebP · მაქსიმუმ 5MB</small>
                    <hr><button class="btn btn-primary btn-lg w-100" type="submit"><i class="bx bx-save me-1"></i> {{ $isEdit ? 'ცვლილებების შენახვა' : 'სიახლის დამატება' }}</button>
                </div></div></div>
            </div>
        </form>
    </div>
</div>
@once
    @push('js')
        {{-- JODIT: free open-source WYSIWYG; legacy paid editor removed --}}
        <script src="https://cdnjs.cloudflare.com/ajax/libs/jodit/4.13.9/es2021/jodit.min.js"></script>
        <script>
        (function () {
            function startBlogForm() {
                const form = document.getElementById('blogForm');
                if (!form) return;
                const editors = new Map();
                function initEditor(field) {
                    if (!field || editors.has(field) || !window.Jodit) return;
                    try {
                        const instance = Jodit.make(field, {
                            height: 380,
                            toolbarAdaptive: false,
                            buttons: 'undo,redo,|,bold,italic,underline,strikethrough,|,ul,ol,|,fontsize,paragraph,|,align,|,link,table,hr,|,eraser,|,source,fullsize',
                            uploader: { insertImageAsBase64URI: false }
                        });
                        editors.set(field, instance);
                    } catch (e) { console.error('Jodit initialization failed', e); }
                }
                // All language textareas are editable, even if Bootstrap tab was initially hidden.
                document.querySelectorAll('.jodit-editor').forEach(initEditor);
                document.querySelectorAll('#langTabs [data-bs-toggle="tab"]').forEach(button => {
                    button.addEventListener('shown.bs.tab', () => {
                        const pane = document.querySelector(button.getAttribute('data-bs-target'));
                        if (pane) pane.querySelectorAll('.jodit-editor').forEach(initEditor);
                    });
                });
                const title = document.getElementById('title');
                const slug = document.getElementById('slug');
                const metaTitle = document.getElementById('meta_title');
                const metaDescription = document.getElementById('meta_description');
                const letters = {'ა':'a','ბ':'b','გ':'g','დ':'d','ე':'e','ვ':'v','ზ':'z','თ':'t','ი':'i','კ':'k','ლ':'l','მ':'m','ნ':'n','ო':'o','პ':'p','ჟ':'zh','რ':'r','ს':'s','ტ':'t','უ':'u','ფ':'p','ქ':'k','ღ':'gh','ყ':'q','შ':'sh','ჩ':'ch','ც':'ts','ძ':'dz','წ':'ts','ჭ':'ch','ხ':'kh','ჯ':'j','ჰ':'h'};
                function slugify(value) {
                    return Array.from(value.toLowerCase()).map(c => letters[c] || c).join('')
                        .normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
                        .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,235).replace(/-+$/,'');
                }
                let manualSlug = Boolean(slug.value.trim());
                function updateSeo() {
                    document.getElementById('metaTitleCount').textContent = metaTitle.value.length;
                    document.getElementById('metaDescriptionCount').textContent = metaDescription.value.length;
                    document.getElementById('seoPreviewTitle').textContent = metaTitle.value || title.value || 'სათაური';
                    document.getElementById('seoPreviewUrl').textContent = location.origin + '/blog/' + (slug.value || 'slug');
                    document.getElementById('seoPreviewDescription').textContent = metaDescription.value || 'Meta Description გამოჩნდება აქ';
                }
                slug.addEventListener('input', () => { manualSlug = !!slug.value.trim(); updateSeo(); });
                title.addEventListener('input', () => { if (!manualSlug) slug.value = slugify(title.value); updateSeo(); });
                document.getElementById('regenSlug').addEventListener('click', () => { slug.value = slugify(title.value); manualSlug = false; updateSeo(); });
                metaTitle.addEventListener('input', updateSeo);
                metaDescription.addEventListener('input', updateSeo);
                if (!slug.value.trim() && title.value.trim()) slug.value = slugify(title.value);
                const imageInput = document.getElementById('image');
                imageInput.addEventListener('change', () => {
                    const file = imageInput.files && imageInput.files[0];
                    if (!file) return;
                    const img = document.getElementById('imagePreview');
                    img.src = URL.createObjectURL(file);
                    img.style.display = 'block';
                    document.getElementById('imagePlaceholder').style.display = 'none';
                });
                form.addEventListener('submit', () => {
                    editors.forEach((editor, field) => { field.value = editor.value; });
                });
                updateSeo();
            }
            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startBlogForm);
            else startBlogForm();
        })();
        </script>
    @endpush
@endonce
