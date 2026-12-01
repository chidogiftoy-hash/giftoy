@extends('admin.layouts.app')

@section('content')
    @include('admin.documents.companies._styles')

    <div class="page-content">
        <div class="dc-wrap">
            <div class="dc-head">
                <div>
                    <h1>კომპანიები</h1>
                    <div class="dc-sub">დოკუმენტების მენეჯერი / კომპანიები</div>
                </div>
                <div class="dc-actions">
                    <a class="dc-btn" href="{{ route('admin.documents.index') }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h12"/></svg> მთავარი</a>
                    <a class="dc-btn primary" href="{{ route('admin.documents.companies.create') }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> კომპანიის დამატება</a>
                </div>
            </div>

            @if(session('success'))
                <div class="dc-notice">{{ session('success') }}</div>
            @endif
            @if($errors->any())
                <div class="dc-error">{{ $errors->first() }}</div>
            @endif

            <div class="dc-card">
                <div class="dc-panel-top" style="margin-bottom:16px">
                    <strong>კომპანიების საქაღალდეები</strong>
                    <button type="button" class="dc-panel-toggle" aria-expanded="{{ request('q') ? 'true' : 'false' }}" data-panel="dc-company-search">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg> ძიება
                        <svg class="dc-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
                    </button>
                </div>
                <div id="dc-company-search" class="dc-panel-body" @unless(request('q')) hidden @endunless>
                <form method="GET" action="{{ route('admin.documents.companies.index') }}" class="dc-actions" style="margin-bottom:20px">
                    <input class="dc-input" style="max-width:380px" name="q" value="{{ request('q') }}" placeholder="კომპანია ან საიდენტიფიკაციო კოდი...">
                    <button class="dc-btn primary" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg> ძიება</button>
                    <a class="dc-btn" href="{{ route('admin.documents.companies.index') }}">გასუფთავება</a>
                </form>
                </div>

                <div class="dc-sub" style="margin-bottom:15px">{{ $companies->count() }} კომპანია · გასახსნელად დააჭირე საქაღალდის ნებისმიერ ადგილს</div>
                <div class="dc-companies" id="dc-company-grid" data-sort-url="{{ route('admin.documents.companies.sort') }}">
                    @forelse($companies as $company)
                        <div class="dc-company" data-company-id="{{ $company->id }}" draggable="{{ request('q') ? 'false' : 'true' }}">
                            <a href="{{ route('admin.documents.companies.show', $company) }}" class="dc-name">
                                <svg width="31" height="31" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
                                    <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3z"/>
                                </svg>
                                {{ $company->name }}
                            </a>
                            <div class="dc-muted" style="margin:12px 0">{{ $company->documents_count }} ფაილი</div>
                            <div class="dc-actions" style="justify-content:space-between">
                                <span class="dc-status {{ $company->is_active ? '' : 'off' }}">{{ $company->is_active ? 'აქტიური' : 'არააქტიური' }}</span>
                                <a class="dc-btn dc-card-action" style="padding:7px" href="{{ route('admin.documents.companies.edit', $company) }}" title="კომპანიის რედაქტირება"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/></svg></a>
                            </div>
                        </div>
                    @empty
                        <div class="dc-muted">კომპანიები ვერ მოიძებნა.</div>
                    @endforelse
                </div>
                <div id="dc-sort-status" class="dc-sub" role="status" style="margin-top:15px">ძიების გარეშე ფოლდერების Drag & Drop სორტირება შესაძლებელია.</div>
            </div>
        </div>
    </div>

    <script>
        (() => {
            document.querySelectorAll('.dc-panel-toggle').forEach(button => {
                button.addEventListener('click', () => {
                    const panel = document.getElementById(button.dataset.panel);
                    panel.hidden = !panel.hidden;
                    button.setAttribute('aria-expanded', String(!panel.hidden));
                });
            });
            const grid = document.getElementById('dc-company-grid');
            if (!grid || new URLSearchParams(location.search).has('q')) return;
            const status = document.getElementById('dc-sort-status');
            let dragging = null;
            let saved = [...grid.children];
            grid.querySelectorAll('[draggable="true"]').forEach(card => {
                card.addEventListener('dragstart', e => {
                    dragging = card;
                    e.dataTransfer.effectAllowed = 'move';
                });
                card.addEventListener('dragover', e => {
                    e.preventDefault();
                    const target = e.target.closest('[data-company-id]');
                    if (dragging && target && dragging !== target) {
                        const after = e.clientX > target.getBoundingClientRect().left + target.offsetWidth / 2;
                        grid.insertBefore(dragging, after ? target.nextSibling : target);
                    }
                });
                card.addEventListener('dragend', async () => {
                    if (!dragging) return;
                    dragging = null;
                    const current = [...grid.children];
                    if (current.every((node, i) => node === saved[i])) return;
                    status.textContent = 'რიგითობის შენახვა...';
                    try {
                        const response = await fetch(grid.dataset.sortUrl, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': '{{ csrf_token() }}' },
                            body: JSON.stringify({ ids: current.map(el => Number(el.dataset.companyId)) })
                        });
                        if (!response.ok) throw new Error('HTTP ' + response.status);
                        saved = current;
                        status.textContent = '✓ რიგითობა შენახულია';
                    } catch (error) {
                        saved.forEach(node => grid.appendChild(node));
                        status.textContent = 'შენახვა ვერ შესრულდა: ' + error.message;
                    }
                });
            });
        })();
    </script>
@endsection
