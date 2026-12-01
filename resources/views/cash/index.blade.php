@extends('admin.layouts.app')

@section('title', 'სალარო')

@push('css')
{{-- სალაროს გვერდის ფაილები იტვირთება საიტის გაფორმებასთან ერთად და არა მის შემდეგ --}}
@foreach (($assets ?? []) as $path => $kind)
<link rel="preload" href="{{ $path }}" as="{{ $kind }}">
@endforeach
<link rel="preload" href="/cash-app/cash/brand/FiraGO-cash.woff2" as="font" type="font/woff2" crossorigin>
@if (!empty($who) && ($side ?? $page) === 'employee')
<script>
    // თანამშრომლის გვერდის პირველი ორი მოთხოვნა აქედანვე იგზავნება — სანამ ჩარჩოს ფაილები იტვირთება, პასუხი უკვე მზადდება.
    (function () {
        try {
            var id = @json(explode('.', $who)[0]), ask = function (path) {
                return fetch('/cash-api' + path, { credentials: 'same-origin', cache: 'no-store', headers: { 'X-Cash-Actor': id } }).catch(function () { return null; });
            };
            window.GiftoyCashEarly = { who: id, at: Date.now(), requests: { '/api/control/profile': ask('/api/control/profile'), '/api/employee/state': ask('/api/employee/state') } };
        } catch (e) { /* ძველი ბრაუზერი: გვერდი თავად მოითხოვს */ }
    })();
</script>
@endif
<style>
    /* სალარო საიტის გაფორმებაში: ზედა ზოლი და მენიუ საიტისაა, შიგთავსი — სალაროს გვერდი */
    .cash-embed { padding: 70px 0 0 !important; margin: 0; }
    .cash-embed iframe { display: block; width: 100%; height: calc(100vh - 70px); height: calc(100dvh - 70px); border: 0; background: #f6f5fb; }
    .main-content > .footer { display: none; }
    body { overflow: hidden; }
    .cash-sides { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 8px 12px; background: #fff; border-bottom: 1px solid #e9ebf0; }
    .cash-side-note { font-size: 13px; color: #b45309; }
</style>
@endpush

@section('content')
<div class="page-content cash-embed">
    @if ($page === 'admin')
        {{-- მენეჯერი თანამშრომლის მხარესაც ხსნის: იგივე გვერდი, რასაც თანამშრომელი ხედავს --}}
        <div id="cashSides" class="cash-sides">
            <div class="btn-group" role="group" aria-label="სალაროს მხარე">
                <a class="btn {{ ($side ?? $page) === 'admin' ? 'btn-primary' : 'btn-outline-primary' }}" href="{{ route('cash.entry') }}">მენეჯერის პანელი</a>
                <a class="btn {{ ($side ?? $page) === 'employee' ? 'btn-primary' : 'btn-outline-primary' }}" href="{{ route('cash.employee') }}">თანამშრომლის სალარო</a>
            </div>
            <span id="cashSideNote" class="cash-side-note" @if(($side ?? $page) !== 'employee') hidden @endif>ეს ნამდვილი სალაროა: აქ გახსნილი სმენა ჩვეულებრივ სმენად ინახება თქვენი ობიექტის სალაროში.</span>
        </div>
    @endif
    <iframe id="cashFrame" src="/cash-app/cash/{{ $side ?? $page }}.html{{ !empty($who) ? '?who=' . $who : '' }}" title="სალარო"
            allow="camera; fullscreen; clipboard-write" referrerpolicy="same-origin"></iframe>
</div>
@endsection

@push('js')
<script>
    // თუ სალაროს გვერდი საიტის სხვა გვერდზე გადადის (მაგ. შესვლის გვერდზე, როცა სესია ამოიწურა),
    // ის იხსნება მთელ ფანჯარაში და არა ჩარჩოს შიგნით.
    (function () {
        var frame = document.getElementById('cashFrame');
        // ზედა ზოლის ნამდვილი სიმაღლე: ჩარჩო ზუსტად დარჩენილ ადგილს იკავებს
        var fit = function () {
            var bar = document.getElementById('page-topbar'), top = bar ? bar.offsetHeight : 70, sides = document.getElementById('cashSides');
            frame.parentNode.style.setProperty('padding-top', top + 'px', 'important');
            frame.style.height = Math.max(320, window.innerHeight - top - (sides ? sides.offsetHeight : 0)) + 'px';
        };
        fit(); window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit); window.addEventListener('load', fit);
        frame.addEventListener('load', function () {
            try {
                var where = frame.contentWindow.location;
                if (where.pathname.indexOf('/cash-app/') !== 0) { window.location.replace(where.href); return; }
                // საიტზე სალარო მხოლოდ სერვერთან მუშაობს. თუ საქაღალდეში შემთხვევით „დემო“ ასლის ფაილები ჩაიწერა
                // (მონაცემებს ბრაუზერში ინახავს), გვერდი არ იხსნება და ამას პირდაპირ ამბობს.
                var cfg = frame.contentWindow.GIFTOY_CONFIG;
                if (!cfg || cfg.mode !== 'api' || cfg.serverAuth !== true) {
                    frame.remove();
                    var note = document.createElement('div');
                    note.className = 'alert alert-danger m-3';
                    note.textContent = 'სალაროს ფაილები არასწორია: საიტზე ჩაწერილია სადემონსტრაციო ასლი, რომელიც მონაცემებს სერვერზე არ ინახავს. დაუკავშირდით პროგრამისტს — public/cash-app უნდა ჩანაცვლდეს საიტის პაკეტით.';
                    document.querySelector('.cash-embed').appendChild(note);
                }
            } catch (e) { /* სხვა მისამართი: ჩარჩოში რჩება */ }
        });
    })();
</script>
@endpush
