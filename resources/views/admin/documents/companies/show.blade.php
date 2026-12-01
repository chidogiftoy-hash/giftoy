@extends('admin.layouts.app')

@section('content')
    @include('admin.documents.companies._styles')

    <div class="page-content">
        <div class="dc-wrap">
            <div class="dc-head">
                <div>
                    <h1>{{ $company->name }}</h1>
                    <div class="dc-sub">
                        <a href="{{ route('admin.documents.index') }}">მთავარი</a> ›
                        <a href="{{ route('admin.documents.companies.index') }}">კომპანიები</a> ›
                        {{ $company->name }}
                    </div>
                </div>
                <div class="dc-actions">
                    <a class="dc-btn" href="{{ route('admin.documents.companies.index') }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h12"/></svg> კომპანიები</a>
                    <a class="dc-btn" href="{{ route('admin.documents.companies.edit', $company) }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/></svg> რედაქტირება</a>
                    <button type="button" class="dc-btn primary" onclick="dcOpenUpload()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> ფაილის ატვირთვა</button>
                </div>
            </div>

            @if(session('success'))
                <div class="dc-notice">{{ session('success') }}</div>
            @endif
            @if($errors->any())
                <div class="dc-error">{{ $errors->first() }}</div>
            @endif

            <div class="dc-card">
                <div class="dc-panel-top">
                    <button type="button" class="dc-panel-toggle" data-panel="dc-company-info" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg> კომპანიის მონაცემები <svg viewBox="0 0 24 24" class="dc-chevron" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>
                </div>
                <div id="dc-company-info" class="dc-panel-body" hidden>
                <div class="dc-actions" style="justify-content:space-between">
                    <div><strong>კომპანიის ინფორმაცია</strong><div class="dc-sub">საიდენტიფიკაციო კოდი: {{ $company->identification_code ?: '—' }}</div></div>
                    <span class="dc-status {{ $company->is_active ? '' : 'off' }}">{{ $company->is_active ? 'აქტიური' : 'არააქტიური' }}</span>
                </div>
                <div class="dc-form-grid" style="margin-top:18px">
                    <div class="dc-muted">საკონტაქტო პირი: <strong>{{ $company->contact_person ?: '—' }}</strong></div>
                    <div class="dc-muted">ტელეფონი: <strong>{{ $company->phone ?: '—' }}</strong></div>
                    <div class="dc-muted">Email: <strong>{{ $company->email ?: '—' }}</strong></div>
                    <div class="dc-muted">მისამართი: <strong>{{ $company->address ?: '—' }}</strong></div>
                </div>
                @if($company->notes)
                    <p style="white-space:pre-line;margin:16px 0 0">{{ $company->notes }}</p>
                @endif
                </div>
            </div>

            <div class="dc-card" id="dc-upload">
                <div class="dc-panel-top"><h3 style="margin:0;font-size:19px">ფაილების ატვირთვა</h3><button type="button" class="dc-panel-toggle" data-panel="dc-upload-body" aria-expanded="{{ $errors->any() ? 'true' : 'false' }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/></svg> ატვირთვის ფორმა <svg viewBox="0 0 24 24" class="dc-chevron" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div>
                <div id="dc-upload-body" class="dc-panel-body" @if(!$errors->any()) hidden @endif>
                <form id="dc-upload-form" method="POST" enctype="multipart/form-data" action="{{ route('admin.documents.companies.upload', $company) }}">
                    @csrf
                    <div class="dc-form-grid">
                        <div class="dc-field">
                            <label for="dc-title"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h10l4 4v14H5zM15 3v5h4M8 13h8m-8 4h8"/></svg></span>დოკუმენტის დასახელება *</label>
                            <input id="dc-title" class="dc-input" name="title" value="{{ old('title') }}" required maxlength="255">
                        </div>
                        <div class="dc-field">
                            <label for="dc-expiry"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v15H4zM8 3v6m8-6v6M4 11h16"/></svg></span>მოქმედების ვადა</label>
                            <input id="dc-expiry" class="dc-input" type="date" name="expires_at" value="{{ old('expires_at') }}">
                        </div>
                        <div class="dc-field" style="grid-column:1/-1">
                            <label for="dc-desc"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5zM8 9h8M8 13h8M8 17h6"/></svg></span>აღწერა</label>
                            <textarea id="dc-desc" class="dc-input" name="description">{{ old('description') }}</textarea>
                        </div>
                    </div>
                    <div class="dc-field" style="margin-top:16px">
                        <label for="dc-files"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/></svg></span>ფაილები (20-მდე, თითოეული 10 MB-მდე)</label>
                        <div id="dc-drop" class="dc-drop">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3977e5" stroke-width="1.7" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v4h16v-4"/></svg>
                            <div style="font-weight:700;margin:8px 0">გადმოიტანე ფაილები აქ ან დააჭირე ასარჩევად</div>
                            <div class="dc-muted">PDF, Word, Excel და სურათები</div>
                            <input id="dc-files" type="file" name="files[]" multiple required accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.xls,.xlsx" style="margin-top:12px;max-width:100%">
                        </div>
                        <div id="dc-selected" class="dc-sub"></div>
                    </div>
                    <div id="dc-upload-progress" hidden style="margin:14px 0">
                        <div class="dc-progress"><div id="dc-progress-bar"></div></div>
                        <div class="dc-sub" id="dc-progress-label">0%</div>
                    </div>
                    <div id="dc-upload-message" role="status" class="dc-sub"></div>
                    <button type="submit" id="dc-submit" class="dc-btn primary" style="margin-top:15px">↑ ატვირთვა</button>
                </form>
                </div>
            </div>

            <div class="dc-card">
                <div class="dc-panel-top"><h3 style="margin:0">დოკუმენტები — {{ $documents->total() }}</h3><button type="button" class="dc-panel-toggle" data-panel="dc-filters" aria-expanded="{{ request()->hasAny(['q','created_from','created_to','expires_from','expires_to','status']) ? 'true' : 'false' }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10m-7 5h4"/></svg> ფილტრები <svg viewBox="0 0 24 24" class="dc-chevron" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div>
                <div id="dc-filters" class="dc-panel-body" @unless(request()->hasAny(['q','created_from','created_to','expires_from','expires_to','status'])) hidden @endunless>
                <form class="dc-filter-grid" method="GET" action="{{ route('admin.documents.companies.show', $company) }}" style="margin-bottom:20px">
                    <div class="dc-field"><label><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm5 11 5 5"/></svg></span>დასახელება / აღწერა</label><input class="dc-input" name="q" value="{{ request('q') }}"></div>
                    <div class="dc-field"><label><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v15H4zM8 3v6m8-6v6M4 11h16"/></svg></span>ატვირთულია — დან</label><input type="date" class="dc-input" name="created_from" value="{{ request('created_from') }}"></div>
                    <div class="dc-field"><label><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v15H4zM8 3v6m8-6v6M4 11h16"/></svg></span>ატვირთულია — მდე</label><input type="date" class="dc-input" name="created_to" value="{{ request('created_to') }}"></div>
                    <div class="dc-field"><label><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v15H4zM8 3v6m8-6v6M4 11h16"/></svg></span>ვადა — დან</label><input type="date" class="dc-input" name="expires_from" value="{{ request('expires_from') }}"></div>
                    <div class="dc-field"><label><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v15H4zM8 3v6m8-6v6M4 11h16"/></svg></span>ვადა — მდე</label><input type="date" class="dc-input" name="expires_to" value="{{ request('expires_to') }}"></div>
                    <div class="dc-field"><label><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg></span>სტატუსი</label><select class="dc-input" name="status"><option value="">ყველა</option><option value="active" @selected(request('status') === 'active')>აქტიური</option><option value="soon" @selected(request('status') === 'soon')>ვადა იწურება</option><option value="expired" @selected(request('status') === 'expired')>ვადაგასული</option></select></div>
                    <div class="dc-actions"><button class="dc-btn primary" type="submit">გაფილტვრა</button><a class="dc-btn" href="{{ route('admin.documents.companies.show', $company) }}">გასუფთავება</a></div>
                </form>
                </div>
                <div class="dc-table-wrap" style="margin-top:18px">
                    <table class="dc-table">
                        <thead><tr><th>დოკუმენტი</th><th>აღწერა</th><th>ატვირთვის თარიღი</th><th>ვადა</th><th>სტატუსი</th><th>მოქმედებები</th></tr></thead>
                        <tbody>
                            @forelse($documents as $document)
                                @php
                                    $expired = $document->expires_at && $document->expires_at->lt(today());
                                    $soon = $document->expires_at && !$expired && $document->expires_at->lte(today()->addDays(7));
                                    $previewable = in_array(strtolower($document->file_type), ['pdf','jpg','jpeg','png','webp']);
                                @endphp
                                <tr>
                                    <td><strong>{{ $document->title }}</strong><div class="dc-muted">{{ $document->original_filename }} · {{ number_format($document->file_size / 1024, 1) }} KB</div></td>
                                    <td style="min-width:180px;white-space:pre-wrap">{{ $document->description ?: '—' }}</td>
                                    <td>{{ $document->created_at?->format('d.m.Y') }}</td>
                                    <td>{{ $document->expires_at?->format('d.m.Y') ?: 'უვადო' }}</td>
                                    <td><span class="dc-status {{ $expired ? 'off' : '' }}">{{ $expired ? 'ვადაგასული' : ($soon ? 'ვადა იწურება' : 'აქტიური') }}</span></td>
                                    <td><div class="dc-actions">
                                        @if($previewable)
                                            <button type="button" class="dc-btn dc-preview-trigger" data-preview-url="{{ route('admin.documents.companies.documents.preview', [$company, $document]) }}" data-preview-type="{{ strtolower($document->file_type) }}" data-preview-name="{{ $document->title }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg> ნახვა</button>
                                        @endif
                                        <a class="dc-btn" href="{{ route('admin.documents.companies.documents.download', [$company, $document]) }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/></svg> ჩამოტვირთვა</a>
                                        <a class="dc-btn" href="{{ route('admin.documents.companies.documents.edit', [$company, $document]) }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/></svg></a>
                                        <form method="POST" action="{{ route('admin.documents.companies.documents.destroy', [$company, $document]) }}" onsubmit="return confirm('ნამდვილად წავშალოთ ფაილი?')">@csrf @method('DELETE')<button type="submit" class="dc-btn danger"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v6m4-6v6"/></svg></button></form>
                                    </div></td>
                                </tr>
                            @empty
                                <tr><td colspan="6" style="text-align:center;padding:40px">ფაილი ვერ მოიძებნა.</td></tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
                <div style="margin-top:18px">{{ $documents->links() }}</div>
            </div>
        </div>
    </div>

    <div class="dc-modal" id="dc-preview-modal" hidden role="dialog" aria-modal="true" aria-labelledby="dc-preview-title">
        <div class="dc-modal-shade" data-close-preview></div>
        <div class="dc-modal-dialog">
            <div class="dc-modal-heading">
                <strong id="dc-preview-title">დოკუმენტის დათვალიერება</strong>
                <div class="dc-actions">
                    <a id="dc-preview-open" href="#" target="_blank" rel="noopener" class="dc-btn" title="ახალ ფანჯარაში გახსნა"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg> გახსნა</a>
                    <button type="button" class="dc-modal-close" data-close-preview aria-label="დახურვა">×</button>
                </div>
            </div>
            <div class="dc-modal-content" id="dc-preview-content"></div>
        </div>
    </div>

    <script>
        function dcOpenUpload() {
            const toggle = document.querySelector('[data-panel="dc-upload-body"]');
            if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
            document.getElementById('dc-upload').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        (() => {
            document.querySelectorAll('.dc-panel-toggle').forEach(button => {
                button.addEventListener('click', () => {
                    const panel = document.getElementById(button.dataset.panel);
                    if (!panel) return;
                    panel.hidden = !panel.hidden;
                    button.setAttribute('aria-expanded', String(!panel.hidden));
                });
            });

            const modal = document.getElementById('dc-preview-modal');
            const content = document.getElementById('dc-preview-content');
            const heading = document.getElementById('dc-preview-title');
            const openExternal = document.getElementById('dc-preview-open');
            let priorFocus = null;
            function closePreview() {
                modal.hidden = true;
                content.replaceChildren();
                document.body.style.overflow = '';
                if (priorFocus) priorFocus.focus();
            }
            document.querySelectorAll('.dc-preview-trigger').forEach(button => {
                button.addEventListener('click', () => {
                    const url = button.dataset.previewUrl;
                    const type = button.dataset.previewType;
                    priorFocus = button;
                    heading.textContent = button.dataset.previewName || 'დოკუმენტის დათვალიერება';
                    openExternal.href = url;
                    content.replaceChildren();
                    let viewer;
                    if (['jpg', 'jpeg', 'png', 'webp'].includes(type)) {
                        viewer = document.createElement('img');
                        viewer.alt = heading.textContent;
                        viewer.src = url;
                    } else {
                        viewer = document.createElement('iframe');
                        viewer.title = heading.textContent;
                        viewer.src = url;
                    }
                    content.appendChild(viewer);
                    modal.hidden = false;
                    document.body.style.overflow = 'hidden';
                    modal.querySelector('.dc-modal-close').focus();
                });
            });
            modal.querySelectorAll('[data-close-preview]').forEach(button => button.addEventListener('click', closePreview));
            document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closePreview(); });

            const form = document.getElementById('dc-upload-form');
            const input = document.getElementById('dc-files');
            const drop = document.getElementById('dc-drop');
            const selected = document.getElementById('dc-selected');
            const progress = document.getElementById('dc-upload-progress');
            const bar = document.getElementById('dc-progress-bar');
            const label = document.getElementById('dc-progress-label');
            const message = document.getElementById('dc-upload-message');
            const submit = document.getElementById('dc-submit');
            const allowed = ['pdf','doc','docx','jpg','jpeg','png','webp','xls','xlsx'];

            drop.addEventListener('dragover', event => { event.preventDefault(); drop.classList.add('dragging'); });
            drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
            drop.addEventListener('drop', event => {
                event.preventDefault();
                drop.classList.remove('dragging');
                if (event.dataTransfer.files.length) input.files = event.dataTransfer.files;
                input.dispatchEvent(new Event('change'));
            });
            input.addEventListener('change', () => {
                selected.textContent = [...input.files].map(file => file.name).join(' · ');
            });
            form.addEventListener('submit', event => {
                event.preventDefault();
                const files = [...input.files];
                if (!files.length || files.length > 20 || files.some(file => file.size > 10 * 1024 * 1024 || !allowed.includes(file.name.split('.').pop().toLowerCase()))) {
                    message.textContent = 'აირჩიე 1–20 მხარდაჭერილი ფაილი, თითოეული მაქსიმუმ 10 MB.';
                    return;
                }
                submit.disabled = true;
                message.textContent = '';
                progress.hidden = false;
                bar.style.width = '0%';
                const xhr = new XMLHttpRequest();
                xhr.open('POST', form.action);
                xhr.setRequestHeader('Accept', 'application/json');
                xhr.setRequestHeader('X-CSRF-TOKEN', '{{ csrf_token() }}');
                xhr.upload.onprogress = e => {
                    if (e.lengthComputable) {
                        const percent = Math.round((e.loaded / e.total) * 100);
                        bar.style.width = percent + '%';
                        label.textContent = percent + '% ატვირთულია';
                    }
                };
                xhr.onload = () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        label.textContent = 'ფაილები შენახულია';
                        location.reload();
                    } else {
                        submit.disabled = false;
                        let error = 'ატვირთვა ვერ შესრულდა (HTTP ' + xhr.status + ').';
                        try {
                            const response = JSON.parse(xhr.responseText);
                            if (response.message) error = response.message;
                        } catch (_) {}
                        message.textContent = error;
                    }
                };
                xhr.onerror = () => { submit.disabled = false; message.textContent = 'ქსელის შეცდომა. სცადე თავიდან.'; };
                xhr.send(new FormData(form));
            });
        })();
    </script>
@endsection
