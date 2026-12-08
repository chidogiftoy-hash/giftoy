@php
    $today = \Carbon\CarbonImmutable::today('Asia/Tbilisi');
    $start = $dateFrom ? \Carbon\CarbonImmutable::parse($dateFrom) : null;
    $end = $dateTo ? \Carbon\CarbonImmutable::parse($dateTo) : null;
    $anchor = $start && $start->gt($today) ? $start : ($end && $end->lt($today) ? $end : $today);
    $ranges = ['day'=>[$anchor,$anchor], 'week'=>[$anchor->startOfWeek(1),$anchor->endOfWeek(7)], 'month'=>[$anchor->startOfMonth(),$anchor->endOfMonth()]];
    $mode = 'range';
    if ($start && $end) {
        if ($start->isSameDay($end)) $mode = 'day';
        elseif ($start->isMonday() && $start->addDays(6)->isSameDay($end)) $mode = 'week';
        elseif ($start->day === 1 && $start->endOfMonth()->isSameDay($end)) $mode = 'month';
    }
    $base = request()->only(['employees','stocks','descriptions']);
    $link = fn($a,$b) => '?'.http_build_query($base + ['date_from'=>$a->toDateString(),'date_to'=>$b->toDateString()]);
    $previous = null;
    if ($start && $end) {
        $days = (int)$start->diffInDays($end) + 1;
        $before = $mode === 'month' ? $start->subMonthNoOverflow()->startOfMonth() : $start->subDays($days);
        $after = $end->addDay();
        $afterEnd = $mode === 'month' ? $after->endOfMonth() : $after->addDays($days-1);
        $previous = \App\Services\Demand::totals($before,$start->subDay());
    }
    $rows = \App\Services\Demand::totals($dateFrom,$dateTo,true);
    $inventory = \App\Services\DemandInventory::forRows($rows);
    $total = array_sum(array_column($rows,'total'));
    $web = array_sum(array_column($rows,'web'));
    $caption = fn($d) => $d->locale('ka')->isoFormat('D MMM YYYY');
    $period = ($start ? $caption($start) : 'დასაწყისიდან').($mode==='day' ? '' : ' – '.($end ? $caption($end) : 'დღემდე'));
    $comparison = ['day'=>'წინა დღესთან','week'=>'წინა კვირასთან','month'=>'წინა თვესთან','range'=>'წინა პერიოდთან'][$mode];
@endphp
<style>
#demand-report{--ink:#291c2d;--plum:#702574;--line:#e5dfe6;color:var(--ink);background:white;border:1px solid var(--line);border-radius:18px;padding:clamp(16px,3vw,36px);margin-bottom:20px;font-variant-numeric:tabular-nums}
#demand-report h2{font-size:clamp(23px,3.4vw,38px);margin:0 0 18px}#demand-report h3{font-size:22px;margin:0}
.dr-tools,.dr-search,.dr-dates,.dr-modes,.dr-metrics,.dr-custom{display:flex;gap:8px;align-items:center}.dr-tools,.dr-search{justify-content:space-between;flex-wrap:wrap}.dr-modes{gap:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}.dr-modes a,.dr-dates a,.dr-dates summary{display:grid;place-items:center;padding:8px 14px;min-height:44px;text-decoration:none;color:inherit;cursor:pointer}.dr-modes a[aria-current=true]{background:var(--plum);color:white}.dr-dates summary,.dr-dates a,#demand-report input{border:1px solid var(--line);border-radius:10px}.dr-dates{position:relative}.dr-custom{z-index:3;position:absolute;right:0;top:100%;align-items:end;background:white;border:1px solid var(--line);border-radius:12px;padding:12px;box-shadow:0 5px 18px #25142918;flex-wrap:wrap}.dr-custom label{display:grid;gap:4px}#demand-report input{min-height:42px;padding:6px 10px;max-width:100%;min-width:0}.dr-metrics{margin:24px 0 10px;justify-content:space-between}.dr-metrics span{display:flex;gap:8px;align-items:baseline}.dr-metrics b{font-size:clamp(22px,3vw,36px)}.dr-metrics span:first-child b{font-size:clamp(30px,4vw,48px)}.dr-bar{height:9px;background:#dfd1d4;border-radius:8px;overflow:hidden}.dr-bar i{display:block;height:100%;background:var(--plum)}.dr-search{margin:24px 0 12px}.dr-cols{display:grid;grid-template-columns:minmax(0,3fr) repeat(3,minmax(45px,.65fr)) minmax(72px,1fr) 18px;gap:8px;align-items:center;text-align:center;padding:12px}.dr-cols>:first-child{text-align:left;overflow-wrap:anywhere}.dr-head{background:#f5f1f7;font-size:14px;border-radius:8px}.dr-item{border-bottom:1px solid var(--line)}.dr-item summary{cursor:pointer;list-style:none;min-height:52px}.dr-item summary::-webkit-details-marker{display:none}.dr-item[open]{background:#f8f3fa;border-radius:10px}.dr-item[open] .dr-chevron{transform:rotate(180deg)}.dr-detail{padding:6px 14px 14px;line-height:1.8}.dr-up{color:#287348}.dr-down{color:#a03935}.dr-item[hidden]{display:none}
@media(max-width:680px){.dr-tools,.dr-search{display:grid;gap:8px}.dr-modes a,.dr-dates details{flex:1}.dr-dates{justify-content:space-between}.dr-custom{width:100%}.dr-search input{width:100%}.dr-metrics span{display:grid;gap:0;font-size:13px}.dr-metrics{align-items:baseline}.dr-head,.dr-item .dr-source{display:none}.dr-item .dr-cols{grid-template-columns:minmax(0,1fr) auto 14px;gap:2px 10px}.dr-cols>:first-child,.dr-chevron{grid-row:span 2}.dr-item .dr-change{grid-column:2;grid-row:2;font-size:13px}.dr-chevron{grid-column:3;grid-row:1/3}}
.dr-product-name{display:grid;justify-items:start;gap:4px;min-width:0}
.dr-absent{width:fit-content;background:#fff0e6;color:#8a3719;border-radius:7px;padding:3px 8px;font-size:.83rem;line-height:1.45;font-weight:500}
.dr-branches{margin-top:12px;border-top:1px solid var(--line);padding-top:10px;line-height:1.5}
.dr-branches h4{margin:0 0 8px;font:inherit;font-weight:700}
.dr-branches table{width:100%;border-spacing:0;border-collapse:separate;table-layout:fixed;background:white;border:1px solid var(--line);border-radius:9px;overflow:hidden;color:inherit}
.dr-branches th,.dr-branches td{padding:8px;text-align:right;vertical-align:middle}
.dr-branches th{background:#efe7f2;font-size:.87em;font-weight:600}
.dr-branches tr+tr td{border-top:1px solid var(--line)}
.dr-branches th:first-child,.dr-branches td:first-child{text-align:left;width:52%;overflow-wrap:anywhere}
.dr-qty-positive{color:#27643e}.dr-qty-empty{color:#963f20}
.dr-branches .dr-other{border-top:1px solid var(--line);margin-top:10px}
.dr-branches .dr-other summary,.dr-stock-line{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0}
.dr-branches .dr-other summary{min-height:44px;font-weight:600}
.dr-other summary::after{content:'⌄';margin-inline-end:4px}
.dr-other[open] summary::after{transform:rotate(180deg)}
.dr-stock-line span{overflow-wrap:anywhere}.dr-stock-line b,.dr-branches td:last-child{white-space:nowrap}
.dr-network-total{border-top:1px solid var(--line);margin-top:6px}
.dr-stock-note{margin:6px 0 0;color:#655a69;font-size:.92em}
@media(max-width:680px){.dr-branches th,.dr-branches td{padding:7px 5px}.dr-branches th:first-child,.dr-branches td:first-child{width:47%}.dr-branches{font-size:15px}.dr-product-name{line-height:1.5}}
.dr-filter,.dr-review-form input,.dr-review-form button,.dr-history-more{min-height:42px;max-width:100%;border:1px solid var(--line);border-radius:8px;padding:6px 10px;background:white;color:var(--ink)}
.dr-history-toggle{border:0;background:none;color:var(--plum);padding:4px 0;min-height:40px;text-align:left;text-decoration:underline;text-underline-offset:3px;font:inherit}
.dr-branch-signal{display:block;font-size:.84em;font-weight:500;color:#694217}.dr-branches .dr-history-cell{text-align:left;width:auto;background:#fcfafc;white-space:normal}.dr-history-cell ol{list-style:none;margin:0;padding:0}.dr-history-cell li{padding:8px 2px;border-bottom:1px solid var(--line)}.dr-history-cell small{display:block}
.dr-review-form{display:grid;gap:9px;padding:10px 0}.dr-review-form [hidden],.dr-branches [hidden]{display:none}.dr-review-form button{cursor:pointer}.dr-review-form button[type=submit]{background:var(--plum);color:white}.dr-review-form label{display:block}.dr-review-choices{display:grid;gap:4px;max-height:230px;overflow:auto}.dr-review-choices button{text-align:left}.dr-review-chosen{display:flex;gap:5px;flex-wrap:wrap}.dr-review-chosen button{font-size:.9em}.dr-review-note{color:#655a69;font-size:.9em}
</style>
<section id="demand-report"><h2>მოთხოვნილი პროდუქცია</h2>
<div class="dr-tools"><nav class="dr-modes" aria-label="პერიოდი">@foreach(['day'=>'დღე','week'=>'კვირა','month'=>'თვე'] as $type=>$label)<a aria-current="{{ $type===$mode ? 'true':'false' }}" href="{{ $link(...$ranges[$type]) }}">{{ $label }}</a>@endforeach</nav>
<div class="dr-dates">@if($previous!==null)<a href="{{ $link($before,$start->subDay()) }}" aria-label="წინა პერიოდი">‹</a>@endif<details><summary>{{ $period }}</summary><form class="dr-custom" method="get">@foreach($base as $name=>$values) @foreach((array)$values as $value) @if(is_scalar($value))<input type="hidden" name="{{ $name }}[]" value="{{ $value }}">@endif @endforeach @endforeach<label>დაწყება<input type="date" name="date_from" required value="{{ $dateFrom }}"></label><label>დასრულება<input type="date" name="date_to" required value="{{ $dateTo }}"></label><button class="btn btn-primary">ჩვენება</button></form></details>@if($previous!==null)<a href="{{ $link($after,$afterEnd) }}" aria-label="შემდეგი პერიოდი">›</a>@endif</div></div>
<div class="dr-metrics"><span><b>{{ number_format($total) }}</b> სულ მოთხოვნა</span><span><b>{{ number_format($web) }}</b> საიტზე</span><span><b>{{ number_format($total-$web) }}</b> მაღაზიაში</span></div><div class="dr-bar" aria-hidden="true"><i style="width:{{ $total ? 100*$web/$total : 0 }}%"></i></div>
<div class="dr-search"><h3>პროდუქტები</h3><input type="search" id="dr-query" aria-label="პროდუქტის ძიება" placeholder="პროდუქტის ძიება"></div>
<label for="dr-filter" class="visually-hidden">მოთხოვნების გაფილტვრა</label>
<select class="dr-filter mb-2" id="dr-filter">
    <option value="">ყველა მოთხოვნა</option><option value="review">იყო ნაშთი · ვერ მიაწოდეს</option>
    <option value="restock">ფილიალში შესავსებია</option><option value="buy">შესყიდვის კანდიდატები</option>
    <option value="unresolved">დასახელება დასაზუსტებელია</option>
</select>
<div class="dr-cols dr-head"><b>პროდუქტი</b><b>საიტი</b><b>მაღაზია</b><b>სულ</b><b>ცვლილება</b></div>
@forelse($rows as $key=>$row)
@php
    $prior = $previous[$key]['total'] ?? 0;
    $delta = $row['total']-$prior;
    $share = round(100*$row['web']/$row['total'],1);
    $itemStock = $inventory[$key];
    $flags = [];
    if ($itemStock['status'] === 'unresolved') $flags[] = 'unresolved';
    if ($itemStock['buy']) $flags[] = 'buy';
    foreach ($itemStock['requested'] as $branch) {
        if ($branch['quantity'] !== null && $branch['quantity'] <= 0) $flags[] = 'restock';
        if ($branch['review']) $flags[] = 'review';
    }
@endphp
<details class="dr-item" data-name="{{ $row['label'] }}" data-total="{{ $row['total'] }}" data-flags="{{ implode(' ',array_unique($flags)) }}"><summary class="dr-cols"><span class="dr-product-name"><b>{{ $loop->iteration }}. {{ $row['label'] }}</b>
@if($itemStock['status']==='absent')<span class="dr-absent">პროდუქცია ქსელში არაა · შესყიდვის კანდიდატი</span>@elseif(!$itemStock['matched'])<small>დასახელება დასაზუსტებელია</small>@elseif($itemStock['buy'])<span class="dr-absent">ქსელში მარაგი ამოწურულია</span>@endif</span><span class="dr-source">{{ $row['web'] }}</span><span class="dr-source">{{ $row['store'] }}</span><strong>{{ $row['total'] }}</strong><span class="dr-change {{ $previous===null ? '' : ($delta>0?'dr-up':($delta<0?'dr-down':'')) }}">{{ $previous===null ? '—' : ($delta>0?'+':'').$delta }}</span><span class="dr-chevron" aria-hidden="true">⌄</span></summary>
<div class="dr-detail">საიტზე <b>{{ $row['web'] }}</b> ({{ $share }}%) · მაღაზიაში <b>{{ $row['store'] }}</b> ({{ round(100-$share,1) }}%)
@if($previous!==null)<br>{{ $comparison }} შედარებით — {{ $delta===0 ? 'უცვლელია' : abs($delta).'-ით '.($delta>0?'მეტი':'ნაკლები') }} ({{ $prior }} → {{ $row['total'] }})@endif
<div class="dr-branches">
    @if($itemStock['requested'])
        <h4>სად მოითხოვეს</h4>
        <table aria-label="მოთხოვნები ფილიალების მიხედვით">
            <thead><tr><th scope="col">ფილიალი</th><th scope="col">მოთხოვნა</th><th scope="col">ნაშთი ახლა</th></tr></thead>
            <tbody>@foreach($itemStock['requested'] as $branch)
                <tr><td><button type="button" class="dr-history-toggle" data-branch="{{ $branch['id'] }}" aria-expanded="false">{{ $branch['title'] }} ⌄</button>
                    @if($branch['review'])<small class="dr-branch-signal">იყო ნაშთი · ვერ მიაწოდეს {{ $branch['review'] }}-ჯერ</small>@endif
                    @if($branch['quantity'] !== null && $branch['quantity'] <= 0)<small class="dr-branch-signal">{{ $branch['empty'] ? 'მოთხოვნის დროსაც არ იყო · ახლაც შესავსებია' : 'ფილიალში შესავსებია' }}</small>@endif
                </td><td>{{ $branch['hits'] }}</td>
                    <td>@if($itemStock['status']==='absent')ქსელში არაა@elseif($branch['quantity'] === null)<span>უცნობია</span>@else<b class="{{ $branch['quantity'] > 0 ? 'dr-qty-positive' : 'dr-qty-empty' }}">{{ number_format($branch['quantity']) }} ც.</b>@endif</td>
                </tr><tr hidden><td colspan="3" class="dr-history-cell"><ol></ol><button type="button" class="dr-history-more" hidden>მეტის ნახვა</button><small role="status"></small></td></tr>
            @endforeach</tbody>
        </table>
    @else
        <p class="dr-stock-note">ამ პერიოდში მოთხოვნა მხოლოდ საიტზე დაფიქსირდა.</p>
    @endif
    @if($itemStock['matched'])
        @if($itemStock['other'])
            <details class="dr-other"><summary>{{ $itemStock['requested'] ? 'სხვა ფილიალების ნაშთი' : 'ნაშთები ფილიალებში' }}</summary>
                @foreach($itemStock['other'] as $branch)
                    <div class="dr-stock-line"><span>{{ $branch['title'] }}</span><b class="{{ $branch['quantity'] > 0 ? 'dr-qty-positive' : 'dr-qty-empty' }}">{{ number_format($branch['quantity']) }} ც.</b></div>
                @endforeach
            </details>
        @endif
        <div class="dr-stock-line dr-network-total"><strong>ქსელში სულ</strong><b>{{ number_format($itemStock['total']) }} ც.</b></div>
        @if($itemStock['matched'] > 1)<p class="dr-stock-note">ჯამში შედის {{ $itemStock['matched'] }} შესაბამისი სასაქონლო პოზიცია.</p>@endif
    @elseif($itemStock['status']==='unresolved')
        <p class="dr-stock-note">ნაშთის სანახავად დაუკავშირე მოთხოვნა კატალოგის პროდუქტს.</p>
    @endif
    @include('admin.pages.requested-products.catalog-review')
</div></div></details>
@empty<p>ამ პერიოდში მოთხოვნები ჯერ არ არის.</p>@endforelse
<p id="dr-no-match" hidden>პროდუქტი ვერ მოიძებნა.</p></section>
<script>
(()=>{const root=document.getElementById('demand-report'),rows=Array.from(root.querySelectorAll('.dr-item'));const input=root.querySelector('#dr-query'),filter=root.querySelector('#dr-filter');function apply(){const q=input.value.trim().toLocaleLowerCase();let matches=0;for(const row of rows){row.hidden=!row.dataset.name.toLocaleLowerCase().includes(q)||(!!filter.value&&!row.dataset.flags.split(' ').includes(filter.value));if(!row.hidden)matches++;}root.querySelector('#dr-no-match').hidden=matches>0||!rows.length;}input.addEventListener('input',apply);filter.addEventListener('change',apply);const form=root.querySelector('.dr-custom');form.date_from.oninput=()=>form.date_to.min=form.date_from.value;form.date_from.oninput();})();
</script>
@include('admin.pages.requested-products.review-interactions')
