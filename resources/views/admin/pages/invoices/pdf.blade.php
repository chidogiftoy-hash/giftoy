{{-- ინვოისის PDF (mPDF). მონაცემები აიღება გამოწერის მომენტის ასლიდან: $s — გამგზავნი, $r — მიმღები --}}
@php
    $disk = \Illuminate\Support\Facades\Storage::disk(config('invoices.disk', 'public'));
    $img = fn ($path) => ($path && $disk->exists($path)) ? $disk->path($path) : null;
    $logo = $img($s['logo_path'] ?? null);
    $stamp = $img($s['stamp_path'] ?? null);
    $sym = $invoice->currencySymbol();
    $money = fn ($v) => number_format((float) $v, 2, '.', ' ');
    $qty = fn ($v) => rtrim(rtrim(number_format((float) $v, 3, '.', ' '), '0'), '.');
    $vatRate = (float) $invoice->vat_rate;
    $rateText = rtrim(rtrim((string) $invoice->vat_rate, '0'), '.');
@endphp
<!DOCTYPE html>
<html lang="ka">
<head>
<meta charset="utf-8">
<style>
    body { font-family: dejavusans; font-size: 9.5pt; color: #222; }
    .muted { color: #6b6b6b; }
    .small { font-size: 8.5pt; }
    h1 { font-size: 20pt; margin: 0; color: #451952; }
    table { border-collapse: collapse; width: 100%; }
    .head td { vertical-align: top; }
    .meta td { padding: 2px 0; }
    .meta td.l { color: #6b6b6b; padding-right: 10px; }
    .party { width: 49%; vertical-align: top; border: 0.3mm solid #e2dbe8; padding: 3mm; }
    .party h3 { margin: 0 0 2mm 0; font-size: 8.5pt; color: #8a7a96; text-transform: uppercase; letter-spacing: 0.5pt; }
    .party .name { font-size: 11pt; font-weight: bold; margin-bottom: 1mm; }
    .items th { background: #451952; color: #fff; font-weight: bold; padding: 2.2mm 2mm; font-size: 8.5pt; text-align: left; }
    .items td { padding: 2mm; border-bottom: 0.2mm solid #e6e1ea; vertical-align: top; }
    .items tr.even td { background: #faf8fc; }
    .r { text-align: right; }
    .c { text-align: center; }
    .totals td { padding: 1.5mm 2mm; }
    .totals .grand td { font-size: 12pt; font-weight: bold; border-top: 0.4mm solid #451952; color: #451952; }
    .words { margin-top: 3mm; padding: 2.5mm 3mm; background: #f6f3f8; }
    .bank td { padding: 1mm 2mm 1mm 0; }
    .sign td { vertical-align: bottom; }
    .line { border-bottom: 0.3mm solid #999; height: 12mm; }
    .stamp { height: 28mm; }
    .status { color: #c0392b; font-weight: bold; font-size: 14pt; }
</style>
</head>
<body>

<table class="head">
    <tr>
        <td style="width:50%">
            @if ($logo)<img src="{{ $logo }}" style="max-height:20mm; max-width:65mm"><br>@endif
        </td>
        <td style="width:50%; text-align:right">
            <h1>ინვოისი</h1>
            <table class="meta" style="width:auto; margin-left:auto">
                <tr><td class="l">ნომერი</td><td><b>{{ $invoice->number }}</b></td></tr>
                <tr><td class="l">თარიღი</td><td>{{ $invoice->issue_date?->format('d.m.Y') }}</td></tr>
                @if ($invoice->due_date)<tr><td class="l">გადახდის ვადა</td><td>{{ $invoice->due_date->format('d.m.Y') }}</td></tr>@endif
                <tr><td class="l">ვალუტა</td><td>{{ $invoice->currency }}</td></tr>
            </table>
            @if ($invoice->status === 'cancelled')<div class="status">გაუქმებულია</div>@endif
            @if ($invoice->status === 'paid')<div class="status" style="color:#1e8449">გადახდილია</div>@endif
        </td>
    </tr>
</table>

<table style="margin-top:6mm">
    <tr>
        <td class="party">
            <h3>გამგზავნი</h3>
            <div class="name">{{ $s['name'] ?? '' }}</div>
            @if (!empty($s['identification_code']))<div>ს/კ: {{ $s['identification_code'] }}</div>@endif
            @if (!empty($s['legal_address']))<div>იურ. მისამართი: {{ $s['legal_address'] }}</div>@endif
            @if (!empty($s['actual_address']))<div>ფაქტ. მისამართი: {{ $s['actual_address'] }}</div>@endif
            @if (!empty($s['phone']))<div>ტელ: {{ $s['phone'] }}</div>@endif
            @if (!empty($s['email']))<div>{{ $s['email'] }}</div>@endif
            @if (!empty($s['website']))<div>{{ $s['website'] }}</div>@endif
            @if (array_key_exists('vat_payer', $s))<div class="small muted">{{ $s['vat_payer'] ? 'დღგ-ს გადამხდელი' : 'არ არის დღგ-ს გადამხდელი' }}</div>@endif
        </td>
        <td style="width:2%"></td>
        <td class="party">
            <h3>მიმღები</h3>
            <div class="name">{{ $r['name'] ?? '' }}</div>
            @if (!empty($r['identification_code']))<div>ს/კ: {{ $r['identification_code'] }}</div>@endif
            @if (!empty($r['legal_address']))<div>იურ. მისამართი: {{ $r['legal_address'] }}</div>@endif
            @if (!empty($r['actual_address']))<div>ფაქტ. მისამართი: {{ $r['actual_address'] }}</div>@endif
            @if (!empty($r['contact_person']))<div>საკონტაქტო: {{ $r['contact_person'] }}</div>@endif
            @if (!empty($r['phone']))<div>ტელ: {{ $r['phone'] }}</div>@endif
            @if (!empty($r['email']))<div>{{ $r['email'] }}</div>@endif
        </td>
    </tr>
</table>

<table class="items" style="margin-top:6mm">
    <thead>
        <tr>
            <th class="c" style="width:7%">#</th>
            <th>დასახელება</th>
            <th class="c" style="width:12%">ერთეული</th>
            <th class="r" style="width:12%">რაოდენობა</th>
            <th class="r" style="width:15%">ფასი</th>
            <th class="r" style="width:16%">ჯამი</th>
        </tr>
    </thead>
    <tbody>
    @foreach ($invoice->items as $item)
        <tr class="{{ $loop->even ? 'even' : '' }}">
            <td class="c">{{ $loop->iteration }}</td>
            <td>{!! nl2br(e($item->description)) !!}</td>
            <td class="c">{{ $item->unit }}</td>
            <td class="r">{{ $qty($item->quantity) }}</td>
            <td class="r">{{ $money($item->unit_price) }}</td>
            <td class="r">{{ $money($item->line_total) }}</td>
        </tr>
    @endforeach
    </tbody>
</table>

<table style="margin-top:3mm">
    <tr>
        <td style="width:52%; vertical-align:top" class="small muted">
            @if ($vatRate > 0)
                {{ $invoice->prices_include_vat ? 'ფასები მოცემულია დღგ-ს ჩათვლით.' : 'ფასები მოცემულია დღგ-ს გარეშე.' }}
            @endif
        </td>
        <td style="width:48%">
            <table class="totals">
                <tr><td>ჯამი დღგ-ს გარეშე</td><td class="r">{{ $money($invoice->subtotal) }} {{ $sym }}</td></tr>
                <tr><td>დღგ{{ $vatRate > 0 ? ' ' . $rateText . '%' : '' }}</td><td class="r">{{ $money($invoice->vat_amount) }} {{ $sym }}</td></tr>
                <tr class="grand"><td>სულ გადასახდელი</td><td class="r">{{ $money($invoice->total) }} {{ $sym }}</td></tr>
            </table>
        </td>
    </tr>
</table>

<div class="words"><span class="muted">თანხა სიტყვიერად:</span> <b>{{ $words }}</b></div>

@if (!empty($s['bank_accounts']))
    <div style="margin-top:5mm">
        <div class="muted small" style="margin-bottom:1mm">საბანკო რეკვიზიტები</div>
        <table class="bank">
            @foreach ($s['bank_accounts'] as $acc)
                <tr>
                    <td style="width:35%">{{ $acc['bank'] ?? '' }}{{ !empty($acc['swift']) ? ' · ' . $acc['swift'] : '' }}</td>
                    <td><b>{{ $acc['iban'] ?? '' }}</b>{{ !empty($acc['currency']) ? ' (' . $acc['currency'] . ')' : '' }}</td>
                </tr>
            @endforeach
        </table>
        <div class="small muted" style="margin-top:1mm">გადახდის დანიშნულებაში მიუთითეთ ინვოისის ნომერი: {{ $invoice->number }}</div>
    </div>
@endif

@if ($invoice->notes)
    <div style="margin-top:4mm"><span class="muted small">შენიშვნა</span><br>{!! nl2br(e($invoice->notes)) !!}</div>
@endif

<table class="sign" style="margin-top:12mm">
    <tr>
        <td style="width:45%">
            <div class="muted small">გამცემი{{ !empty($s['director']) ? ': ' . $s['director'] : '' }}</div>
            <div class="line"></div>
            <div class="small muted">ხელმოწერა</div>
        </td>
        <td style="width:20%; text-align:center">
            @if ($stamp)<img src="{{ $stamp }}" class="stamp">@endif
        </td>
        <td style="width:35%">
            <div class="muted small">მიმღები</div>
            <div class="line"></div>
            <div class="small muted">ხელმოწერა</div>
        </td>
    </tr>
</table>

@if (!empty($s['footer_note']))
    <div class="small muted" style="margin-top:8mm; border-top:0.2mm solid #e2dbe8; padding-top:2mm">{!! nl2br(e($s['footer_note'])) !!}</div>
@endif

</body>
</html>
