@extends('admin.layouts.app')
@push('css')
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css">
    <style>
        :root {
            --bg: #0b1120;
            --card: #fbfcff;
            --card-hover: #1a2540;
            --border: #d9d9d9;
            --text: #e2e8f0;
            --muted: #64748b;
            --primary: #3b82f6;
            --success: #22c55e;
            --danger: #ef4444;
            --warning: #f59e0b;
            --info: #06b6d4;
        }





        .date-form {
            display: flex;
            gap: 0.5rem;
            align-items: center;
        }

        .date-input {
            background: var(--card);
            border: 1px solid var(--border);
            color: #000000;
            border-radius: 10px;
            padding: 0.6rem 1rem;
            font-size: 0.95rem;
        }

        .btn-search {
            background: var(--primary);
            color: #fff;
            border: none;
            border-radius: 10px;
            padding: 0.6rem 1.2rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-search:hover { background: #2563eb; }

        .container { max-width: 1400px; margin: 0 auto; padding: 0 1.5rem; }

        .section-title {
            font-size: 1.1rem;
            font-weight: 600;
            color: var(--muted);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin: 2rem 0 1rem;
        }

        /* Summary Cards */
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-bottom: 2rem;
        }

        .sum-card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 1.5rem;
            transition: all 0.2s;
        }

        .sum-card:hover {
            transform: translateY(-2px);
            border-color: #334155;
        }

        .sum-icon {
            width: 44px;
            height: 44px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.3rem;
            margin-bottom: 1rem;
        }

        .sum-icon.blue { background: rgba(59,130,246,0.15); color: var(--primary); }
        .sum-icon.cyan { background: rgba(6,182,212,0.15); color: var(--info); }
        .sum-icon.green { background: rgba(34,197,94,0.15); color: var(--success); }
        .sum-icon.red { background: rgba(239,68,68,0.15); color: var(--danger); }
        .sum-icon.orange { background: rgba(245,158,11,0.15); color: var(--warning); }

        .sum-value {
            font-size: 2rem;
            font-weight: 700;
            line-height: 1;
        }

        .sum-label {
            color: var(--muted);
            font-size: 0.85rem;
            margin-top: 0.4rem;
        }

        .sum-bar {
            height: 4px;
            background: var(--border);
            border-radius: 2px;
            margin-top: 1rem;
            overflow: hidden;
        }

        .sum-bar-fill {
            height: 100%;
            border-radius: 2px;
            transition: width 0.6s ease;
        }

        /* Stock Cards */
        .stock-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
            gap: 1rem;
        }

        .stock-card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 16px;
            overflow: hidden;
            transition: all 0.2s;
        }

        .stock-card:hover {
            transform: translateY(-2px);
            border-color: #334155;
        }

        .stock-header {
            padding: 1.25rem 1.5rem;
            border-bottom: 1px solid var(--border);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .stock-name {
            font-size: 1.1rem;
            font-weight: 600;
        }

        .stock-id {
            color: var(--muted);
            font-size: 0.8rem;
        }

        /* Accuracy Ring */
        .ring-wrap {
            position: relative;
            width: 64px;
            height: 64px;
        }

        .ring-wrap svg {
            transform: rotate(-90deg);
        }

        .ring-bg {
            fill: none;
            stroke: var(--border);
            stroke-width: 5;
        }

        .ring-fill {
            fill: none;
            stroke-width: 5;
            stroke-linecap: round;
            transition: stroke-dashoffset 0.6s ease;
        }

        .ring-text {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 0.9rem;
            font-weight: 700;
        }

        .stock-body { padding: 1.25rem 1.5rem; }

        .mini-stats {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 0.5rem;
            margin-bottom: 1rem;
        }

        .mini-stat {
            background: rgba(255,255,255,0.03);
            border-radius: 10px;
            padding: 0.75rem 0.5rem;
            text-align: center;
        }

        .mini-val {
            font-size: 1.3rem;
            font-weight: 700;
        }

        .mini-label {
            color: var(--muted);
            font-size: 0.7rem;
            text-transform: uppercase;
            letter-spacing: 0.3px;
            margin-top: 0.2rem;
        }

        .correct-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.5rem;
            margin-bottom: 1rem;
        }

        .correct-box {
            border-radius: 10px;
            padding: 0.75rem;
            text-align: center;
        }

        .correct-box.ok {
            background: rgba(34,197,94,0.08);
            border: 1px solid rgba(34,197,94,0.2);
        }

        .correct-box.bad {
            background: rgba(239,68,68,0.08);
            border: 1px solid rgba(239,68,68,0.2);
        }

        .progress-wrap {
            margin-top: 0.5rem;
        }

        .progress-top {
            display: flex;
            justify-content: space-between;
            margin-bottom: 0.4rem;
        }

        .progress-top small {
            color: var(--muted);
            font-size: 0.8rem;
        }

        .progress-track {
            height: 5px;
            background: var(--border);
            border-radius: 3px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            border-radius: 3px;
            transition: width 0.6s ease;
        }

        .empty-state {
            text-align: center;
            padding: 4rem 2rem;
            color: var(--muted);
        }

        .empty-state i {
            font-size: 3rem;
            margin-bottom: 1rem;
            display: block;
        }

        @media (max-width: 576px) {
            .stock-grid { grid-template-columns: 1fr; }
            .summary-grid { grid-template-columns: repeat(2, 1fr); }
        }

        .stock-search-wrapper {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 20px;
}

.stock-search-box {
    position: relative;
    width: 100%;
    max-width: 520px;
}

.stock-search-box > i {
    position: absolute;
    left: 17px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    font-size: 18px;
    pointer-events: none;
}

.stock-search-input {
    width: 100%;
    height: 52px;
    padding: 0 52px 0 48px;
    border: 1px solid #d9d9d9;
    border-radius: 14px;
    background: #fff;
    color: #0f172a;
    font-size: 15px;
    outline: none;
    transition: all .2s ease;
}

.stock-search-input::placeholder {
    color: #94a3b8;
}

.stock-search-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 4px rgba(59, 130, 246, .10);
}

.stock-search-clear {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: 8px;
    background: #f1f5f9;
    color: #64748b;
    cursor: pointer;
    transition: .2s;
}

.stock-search-clear:hover {
    background: #e2e8f0;
    color: #0f172a;
}

.stock-search-result {
    color: #64748b;
    font-size: 14px;
    white-space: nowrap;
}

.stock-search-result strong {
    color: #0f172a;
}

.stock-card.stock-hidden {
    display: none !important;
}

.stock-search-empty {
    display: none;
    grid-column: 1 / -1;
    padding: 50px 20px;
    text-align: center;
    color: #64748b;
    background: #fff;
    border: 1px dashed #cbd5e1;
    border-radius: 16px;
}

.stock-search-empty i {
    display: block;
    font-size: 40px;
    margin-bottom: 10px;
    color: #94a3b8;
}

@media (max-width: 768px) {
    .stock-search-wrapper {
        flex-direction: column;
        align-items: stretch;
    }

    .stock-search-box {
        max-width: 100%;
    }

    .stock-search-result {
        text-align: right;
    }
}
    </style>
@endpush
@section('content')
    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">

                <div class="section-title">საწყობების მიხედვით</div>

<div class="stock-search-wrapper">
    <div class="stock-search-box">
        <i class="bi bi-search"></i>

        <input
            type="text"
            id="stockSearch"
            class="stock-search-input"
            placeholder="ფილიალის ძებნა..."
            autocomplete="off"
        >

        <button
            type="button"
            id="clearStockSearch"
            class="stock-search-clear"
            style="display:none;"
        >
            <i class="bi bi-x-lg"></i>
        </button>
    </div>

    <div class="stock-search-result">
        ნაპოვნია: <strong id="stockSearchCount">{{ count($results) }}</strong>
    </div>
</div>


                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">საწყობების აღწერის სტატისტიკა</h4>
                        <form method="GET" class="date-form justify-content-md-end">
                            <input type="date" name="date" class="date-input"
                                   value="{{ $date }}" max="{{ now()->format('Y-m-d') }}">
                            <button type="submit" class="btn-search">
                                <i class="bi bi-search"></i> ძებნა
                            </button>
                        </form>

                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card ">
                        <div class="card-body">



    {{-- ჯამური სტატისტიკა --}}
    <div class="section-title">ჯამური სტატისტიკა </div>
    <div class="summary-grid">
        <div class="sum-card">
            <div class="sum-icon blue"><i class="bi bi-boxes"></i></div>
            <div class="sum-value text-primary">{{ number_format($totals['total']) }}</div>
            <div class="sum-label">სულ პროდუქტი</div>
        </div>
        <div class="sum-card">
            <div class="sum-icon cyan"><i class="bi bi-clipboard-check"></i></div>
            <div class="sum-value text-info">{{ number_format($totals['described']) }}</div>
            <div class="sum-label">აღწერილი</div>
            <div class="sum-bar">
                <div class="sum-bar-fill bg-info" style="width: {{ $totals['total'] > 0 ? ($totals['described'] / $totals['total'] * 100) : 0 }}%"></div>
            </div>
        </div>
        <div class="sum-card">
            <div class="sum-icon green"><i class="bi bi-check-circle"></i></div>
            <div class="sum-value text-success">{{ number_format($totals['correct']) }}</div>
            <div class="sum-label">სწორი</div>
            <div class="sum-bar">
                <div class="sum-bar-fill bg-success" style="width: {{ $totals['described'] > 0 ? ($totals['correct'] / $totals['described'] * 100) : 0 }}%"></div>
            </div>
        </div>
        <div class="sum-card">
            <div class="sum-icon red"><i class="bi bi-x-circle"></i></div>
            <div class="sum-value text-danger">{{ number_format($totals['incorrect']) }}</div>
            <div class="sum-label">არასწორი</div>
            <div class="sum-bar">
                <div class="sum-bar-fill bg-danger" style="width: {{ $totals['described'] > 0 ? ($totals['incorrect'] / $totals['described'] * 100) : 0 }}%"></div>
            </div>
        </div>
        <div class="sum-card">
            <div class="sum-icon orange"><i class="bi bi-hourglass-split"></i></div>
            <div class="sum-value text-warning">{{ number_format($totals['not_described']) }}</div>
            <div class="sum-label">ასაღწერი</div>
            <div class="sum-bar">
                <div class="sum-bar-fill bg-warning" style="width: {{ $totals['total'] > 0 ? ($totals['not_described'] / $totals['total'] * 100) : 0 }}%"></div>
            </div>
        </div>
    </div>

    {{-- საწყობების მიხედვით --}}
    <div class="section-title">საწყობების მიხედვით</div>

    @if(count($results) === 0)
        <div class="empty-state">
            <i class="bi bi-inbox"></i>
            <p>ამ თარიღისთვის აღწერა არ მოიძებნა</p>
        </div>
    @else
    <div class="stock-grid">

<div id="stockSearchEmpty" class="stock-search-empty">
    <i class="bi bi-search"></i>
    <strong>ფილიალი ვერ მოიძებნა</strong>
    <div>სცადეთ სხვა სიტყვით მოძებნა</div>
</div>


            @foreach($results as $item)
                @php
                    $accuracy = $item['described'] > 0 ? round(($item['correct'] / $item['described']) * 100) : 0;
                    $describedPct = $item['total'] > 0 ? round(($item['described'] / $item['total']) * 100) : 0;
                    $circumference = 2 * 3.14159 * 27;
                    $offset = $circumference * (1 - $accuracy / 100);
                    $ringColor = $accuracy >= 90 ? '#22c55e' : ($accuracy >= 70 ? '#f59e0b' : '#ef4444');
                @endphp

                <div
    class="stock-card"
    data-stock-name="{{ mb_strtolower($item['stock_name']) }}"
    data-stock-id="{{ $item['stock_id'] }}"
    onclick="window.location='{{ route('admin.products.stock.details',$item['stock_id']) }}?date={{ $date }}'"
>
                    <div class="stock-header">
                        <div>
                            <div class="stock-name">{{ $item['stock_name'] }}</div>
                            <div class="stock-id">ID: {{ $item['stock_id'] }}</div>
                        </div>
                        <div class="ring-wrap">
                            <svg width="64" height="64" viewBox="0 0 64 64">
                                <circle class="ring-bg" cx="32" cy="32" r="27"/>
                                <circle class="ring-fill" cx="32" cy="32" r="27"
                                        stroke-dasharray="{{ $circumference }}"
                                        stroke-dashoffset="{{ $offset }}"
                                        stroke="{{ $ringColor }}"/>
                            </svg>
                            <div class="ring-text" style="color: {{ $ringColor }}">{{ $accuracy }}%</div>
                        </div>
                    </div>

                    <div class="stock-body">
                        <div class="mini-stats">
                            <div class="mini-stat">
                                <div class="mini-val text-primary">{{ number_format($item['total']) }}</div>
                                <div class="mini-label">სულ</div>
                            </div>
                            <div class="mini-stat">
                                <div class="mini-val text-info">{{ number_format($item['described']) }}</div>
                                <div class="mini-label">აღწერილი</div>
                            </div>
                            <div class="mini-stat">
                                <div class="mini-val text-warning">{{ number_format($item['not_described']) }}</div>
                                <div class="mini-label">ასაღწერი</div>
                            </div>
                        </div>

                        <div class="correct-row">
                            <div class="correct-box ok">
                                <div class="mini-val text-success">{{ number_format($item['correct']) }}</div>
                                <div class="mini-label">სწორი</div>
                            </div>
                            <div class="correct-box bad">
                                <div class="mini-val text-danger">{{ number_format($item['incorrect']) }}</div>
                                <div class="mini-label">არასწორი</div>
                            </div>
                        </div>

                        <div class="progress-wrap">
                            <div class="progress-top">
                                <small>აღწერის პროგრესი</small>
                                <small>{{ $describedPct }}%</small>
                            </div>
                            <div class="progress-track">
                                <div class="progress-fill bg-info" style="width: {{ $describedPct }}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
            @endforeach
        </div>
    @endif

</div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
document.addEventListener('DOMContentLoaded', function () {

    const searchInput = document.getElementById('stockSearch');
    const clearButton = document.getElementById('clearStockSearch');
    const searchCount = document.getElementById('stockSearchCount');
    const emptyState = document.getElementById('stockSearchEmpty');
    const stockCards = document.querySelectorAll('.stock-card');

    if (!searchInput) {
        return;
    }

    function normalizeText(text) {
        return (text || '')
            .toString()
            .trim()
            .toLocaleLowerCase();
    }

    function filterStocks() {

        const search = normalizeText(searchInput.value);

        let visibleCount = 0;

        stockCards.forEach(function(card) {

            const stockName = normalizeText(
                card.dataset.stockName
            );

            const stockId = normalizeText(
                card.dataset.stockId
            );

            const searchableText = stockName + ' ' + stockId;

            if (
                search === '' ||
                searchableText.includes(search)
            ) {

                card.classList.remove('stock-hidden');

                visibleCount++;

            } else {

                card.classList.add('stock-hidden');

            }

        });

        searchCount.textContent = visibleCount;

        clearButton.style.display =
            search.length > 0 ? 'block' : 'none';

        if (emptyState) {
            emptyState.style.display =
                visibleCount === 0 ? 'block' : 'none';
        }
    }

    searchInput.addEventListener('input', filterStocks);

    clearButton.addEventListener('click', function() {

        searchInput.value = '';

        filterStocks();

        searchInput.focus();

    });

});
</script>
@endsection
