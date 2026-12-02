@extends('admin.layouts.app')
@section('content')
<style>
.gb{max-width:1280px}
.gb h1{font-size:26px;font-weight:800;margin:4px 0 6px}
.gb-sub{color:#6b7280;margin:0 0 14px;font-size:14.5px}
.gb-leg{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 18px;font-size:13.5px;color:#374151}
.gb-leg span{display:inline-flex;align-items:center;gap:7px}
.gb-leg i{width:14px;height:14px;border-radius:4px;display:inline-block}
.gb-g{font-size:17px;font-weight:800;padding:6px 14px;border-radius:9px;margin:18px 0 10px;background:#eef0f5;color:#1f2a44}
.gb-g.pin{background:#fde9d9;color:#c2410c}
.gb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.gb-t{position:relative;display:flex;align-items:center;gap:12px;min-height:64px;padding:10px 44px 10px 12px;border-radius:12px;border:2px solid #cfd6e4;background:linear-gradient(180deg,#fff,#eef2f9);color:#14181f!important;text-decoration:none!important;font-size:15px;font-weight:700;line-height:1.25;box-shadow:0 3px 0 #c3cbdb,0 6px 14px rgba(20,30,60,.08)}
.gb-t:hover{transform:translateY(-1px)}
.gb-t:active{transform:translateY(2px);box-shadow:0 1px 0 #c3cbdb}
.gb-ic{flex:0 0 auto;width:40px;height:40px;border-radius:10px;background:#3b6fd8;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px}
.gb-n{display:block;font-size:12.5px;font-weight:600;margin-top:3px;opacity:.9}
.gb-t.red{border-color:#dc2626;background:linear-gradient(180deg,#fff5f5,#fecaca);box-shadow:0 3px 0 #b91c1c,0 6px 14px rgba(185,28,28,.18)}
.gb-t.red .gb-ic{background:#dc2626}.gb-t.red .gb-n{color:#991b1b}
.gb-t.yellow{border-color:#d9a400;background:linear-gradient(180deg,#fffdf2,#fde68a);box-shadow:0 3px 0 #b88700,0 6px 14px rgba(184,135,0,.18)}
.gb-t.yellow .gb-ic{background:#d39b00}.gb-t.yellow .gb-n{color:#7a5600}
.gb-t.green{border-color:#16a34a;background:linear-gradient(180deg,#f3fff6,#bbf7d0);box-shadow:0 3px 0 #15803d,0 6px 14px rgba(21,128,61,.18)}
.gb-t.green .gb-ic{background:#16a34a}.gb-t.green .gb-n{color:#14532d}
.gb-t.none .gb-n{color:#6b7280}
.gb-p{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;border-radius:9px;background:transparent;color:#9aa3b5;font-size:20px;line-height:1;cursor:pointer}
.gb-p:hover{background:rgba(0,0,0,.06)}
.gb-p.on{color:#e08a00}
.gb-empty{padding:16px;border:2px dashed #d5dae0;border-radius:12px;color:#6b7280;font-size:14.5px}
@media(max-width:767px){.gb-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.gb-t{font-size:13.5px;padding:8px 38px 8px 8px;gap:8px;min-height:58px}.gb-ic{width:32px;height:32px;font-size:15px}.gb h1{font-size:22px}}
</style>
<div class="page-content">
    <div class="container-fluid gb">
        <h1>დირექტორის დაფა</h1>
        <p class="gb-sub">ვარსკვლავით გამოიტანე ღილაკი ზემოთ. გარეთ გამოტანილი ღილაკი თავისი მდგომარეობის ფერს იღებს.</p>
        <div class="gb-leg">
            <span><i style="background:#dc2626"></i>წითელი — პრობლემაა, მოსაგვარებელია</span>
            <span><i style="background:#d39b00"></i>ყვითელი — გვარდება</span>
            <span><i style="background:#16a34a"></i>მწვანე — მოგვარებულია</span>
            <span><i style="background:#cfd6e4"></i>ნაცრისფერი — წესი ჯერ არ არის განსაზღვრული</span>
        </div>

        <div class="gb-g pin">გარეთ გამოტანილი</div>
        @if(!$pinned)
            <div class="gb-empty">ჯერ არაფერია გამოტანილი. ქვემოთ ნებისმიერ ღილაკზე დააჭირე ვარსკვლავს ☆.</div>
        @else
            <div class="gb-grid">
                @foreach($pinned as $it)
                    <a class="gb-t {{ $it['color'] }}" href="{{ $it['url'] }}" @if($it['view']) data-v="{{ $it['view'] }}" @endif>
                        <span class="gb-ic"><i class="bx bx-grid-alt"></i></span>
                        <span>{{ $it['label'] }}<span class="gb-n">{{ $it['note'] }}</span></span>
                        <button type="button" class="gb-p on" data-key="{{ $it['key'] }}" aria-label="დაფიდან მოხსნა" title="დაფიდან მოხსნა">★</button>
                    </a>
                @endforeach
            </div>
        @endif

        @foreach($groups as $group => $items)
            <div class="gb-g">{{ $group }}</div>
            <div class="gb-grid">
                @foreach($items as $it)
                    <a class="gb-t" href="{{ $it['url'] }}" @if($it['view']) data-v="{{ $it['view'] }}" @endif>
                        <span class="gb-ic"><i class="bx bx-grid-alt"></i></span>
                        <span>{{ $it['label'] }}</span>
                        <button type="button" class="gb-p {{ $it['pinned'] ? 'on' : '' }}" data-key="{{ $it['key'] }}" aria-label="{{ $it['pinned'] ? 'დაფიდან მოხსნა' : 'გარეთ გამოტანა' }}" title="{{ $it['pinned'] ? 'დაფიდან მოხსნა' : 'გარეთ გამოტანა' }}">{{ $it['pinned'] ? '★' : '☆' }}</button>
                    </a>
                @endforeach
            </div>
        @endforeach
    </div>
</div>
@endsection
@push('js')
<script>
document.addEventListener('click', function (e) {
    var p = e.target.closest('.gb-p');
    if (p) {
        e.preventDefault(); e.stopPropagation();
        if (p.disabled) return;
        p.disabled = true;
        fetch("{{ route('admin.board.pin') }}", {
            method: 'POST',
            headers: {'Content-Type': 'application/json', 'X-CSRF-TOKEN': '{{ csrf_token() }}', 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json'},
            body: JSON.stringify({key: p.dataset.key})
        }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function () { location.reload(); })
          .catch(function () { p.disabled = false; alert('ვერ შეინახა. სცადეთ თავიდან.'); });
        return;
    }
    var a = e.target.closest('.gb-t[data-v]');
    if (a) {
        e.preventDefault();
        try { window.name = 'gmgo:' + a.getAttribute('data-v'); } catch (x) {}
        location.href = '/hr';
    }
}, true);
</script>
@endpush
