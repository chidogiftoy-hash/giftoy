@extends('admin.layouts.app')
@section('content')
<style>
.gf{max-width:1100px}
.gf h1{font-size:26px;font-weight:800;margin:4px 0 6px}
.gf p{color:#6b7280;margin:0 0 18px;font-size:14.5px}
/* ყველა ცხრილი ერთ ჩარჩოშია: გვერდზე გასრიალებისას ერთად მოძრაობს და სვეტები ერთმანეთს ემთხვევა.
   ფუნქციის სახელი (პირველი სვეტი) ადგილზე რჩება. */
.gf-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 -4px;padding:0 4px 4px}
.gf-in{min-width:760px}
.gf-box{border:1px solid #e3e6ea;border-radius:12px;background:#fff;overflow:clip;margin-bottom:18px}
.gf table{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed}
.gf th:first-child,.gf td:first-child{width:200px;position:sticky;left:0;z-index:1}
.gf td:first-child{background:#fff;box-shadow:1px 0 0 #eef0f3}
.gf th:first-child{box-shadow:1px 0 0 #e3e6ea}
@media (max-width:600px){.gf-in{min-width:700px}.gf th:first-child,.gf td:first-child{width:140px}.gf td:first-child{font-size:13.5px!important;padding-left:12px!important}.gf th:first-child{font-size:14px!important;padding-left:12px!important;white-space:normal}.gf-t{min-width:0!important;width:100%}}
.gf th{background:#f4f6f8;font-size:12.5px;font-weight:800;padding:12px 10px;text-align:center;border-bottom:1px solid #e3e6ea;white-space:normal;overflow-wrap:anywhere}
.gf th:first-child{text-align:left;padding-left:18px;font-size:15px}
.gf td{padding:8px 10px;border-bottom:1px solid #eef0f3;text-align:center;vertical-align:middle}
.gf tr:last-child td{border-bottom:0}
.gf td:first-child{text-align:left;padding-left:18px;font-size:15px;font-weight:600}
.gf-t{min-width:104px;height:38px;border-radius:9px;border:1px solid #d5dae0;background:#fff;color:#6b7280;font-size:13.5px;font-weight:700;cursor:pointer}
.gf-t.on{background:#176b2c;border-color:#176b2c;color:#fff}
.gf-t:disabled{opacity:.55;cursor:wait}
</style>
<div class="page-content">
    <div class="container-fluid gf">
        <h1>ფუნქციების ჩართვა / გამორთვა</h1>
        <p>დააჭირე ღილაკს, რომ როლს ფუნქცია ჩაურთო ან გამოურთო. ცვლილება მაშინვე ინახება და მენიუში ჩანს გვერდის განახლების შემდეგ. დირექტორს ყოველთვის ყველა ფუნქცია აქვს.</p>
        <div class="gf-scroll"><div class="gf-in">
        @foreach($rows as $group => $items)
            <div class="gf-box">
                <table>
                    <thead><tr><th>{{ $group }}</th>@foreach($roles as $role)<th>{{ $role }}</th>@endforeach</tr></thead>
                    <tbody>
                    @foreach($items as $item)
                        <tr>
                            <td>{{ $item['label'] }}</td>
                            @foreach($roles as $role)
                                <td><button type="button" class="gf-t {{ $item['cells'][$role] ? 'on' : '' }}" data-key="{{ $item['key'] }}" data-role="{{ $role }}" aria-pressed="{{ $item['cells'][$role] ? 'true' : 'false' }}" aria-label="{{ $item['label'] }} — {{ $role }}">{{ $item['cells'][$role] ? 'ჩართულია' : 'გამორთულია' }}</button></td>
                            @endforeach
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        @endforeach
        </div></div>
    </div>
</div>
@endsection
@push('js')
<script>
document.addEventListener('click', function (e) {
    var b = e.target.closest('.gf-t');
    if (!b || b.disabled) return;
    var on = !b.classList.contains('on');
    b.disabled = true;
    fetch("{{ route('admin.functions.toggle') }}", {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'X-CSRF-TOKEN': '{{ csrf_token() }}', 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json'},
        body: JSON.stringify({key: b.dataset.key, role: b.dataset.role, on: on})
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (j) {
        if (!j || j.status != 1) throw 0;
        b.classList.toggle('on', on);
        b.textContent = on ? 'ჩართულია' : 'გამორთულია';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }).catch(function () { alert('ვერ შეინახა. სცადეთ თავიდან.'); }).finally(function () { b.disabled = false; });
});
</script>
@endpush
