@extends('admin.layouts.app')

@push('css')
    <style>
        .sorting-card {
            border: 0;
            border-radius: 18px;
            overflow: hidden;
            box-shadow: 0 6px 24px rgba(20, 33, 61, .06);
        }

        .sorting-card .card-header {
            border: 0;
            padding: 22px 24px;
            background: linear-gradient(135deg, #ffffff 0%, #f8f9fc 100%);
        }

        .sorting-title {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .sorting-title-icon {
            width: 44px;
            height: 44px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(85, 110, 230, .10);
            color: #556ee6;
            font-size: 21px;
        }

        .sorting-title h5 {
            margin: 0;
            font-weight: 700;
            color: #343a40;
        }

        .sorting-title p {
            margin: 3px 0 0;
            font-size: 13px;
            color: #74788d;
        }

        .stock-list {
            padding: 4px;
        }

        .stock-item {
            position: relative;
            display: flex;
            align-items: center;
            gap: 16px;

            padding: 15px 18px;
            margin-bottom: 10px;

            background: #fff;
            border: 1px solid #eef0f4;
            border-radius: 14px;

            transition:
                    transform .2s ease,
                    box-shadow .2s ease,
                    border-color .2s ease,
                    background .2s ease;
        }

        .stock-item:last-child {
            margin-bottom: 0;
        }

        .stock-item:hover {
            transform: translateY(-2px);
            border-color: rgba(85, 110, 230, .25);
            box-shadow: 0 8px 22px rgba(20, 33, 61, .08);
        }

        .drag-handle {
            width: 42px;
            height: 42px;
            min-width: 42px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 11px;
            background: #f5f6f8;
            color: #74788d;

            cursor: grab;
            user-select: none;
            font-size: 19px;

            transition: .2s;
        }

        .drag-handle:hover {
            background: rgba(85, 110, 230, .10);
            color: #556ee6;
        }

        .drag-handle:active {
            cursor: grabbing;
            transform: scale(.95);
        }

        .stock-number {
            width: 36px;
            height: 36px;
            min-width: 36px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 10px;

            background: rgba(85, 110, 230, .09);
            color: #556ee6;

            font-size: 13px;
            font-weight: 700;
        }

        .stock-content {
            min-width: 0;
            flex: 1;
        }

        .stock-name {
            display: flex;
            align-items: center;
            gap: 8px;

            margin-bottom: 4px;

            font-size: 15px;
            font-weight: 700;
            color: #343a40;
        }

        .stock-address {
            display: flex;
            align-items: center;
            gap: 6px;

            color: #8c9097;
            font-size: 13px;
        }

        .stock-address i {
            font-size: 15px;
        }

        .stock-position {
            min-width: 75px;
            text-align: center;
        }

        .stock-position .badge {
            padding: 8px 12px;
            border-radius: 9px;
            font-size: 12px;
            font-weight: 600;

            color: #556ee6;
            background: rgba(85, 110, 230, .10);
        }

        .sortable-ghost {
            opacity: .35 !important;
            background: #eef1ff !important;
            border: 2px dashed #556ee6 !important;
        }

        .sortable-chosen {
            box-shadow: 0 15px 35px rgba(20, 33, 61, .14);
        }

        .sortable-drag {
            opacity: .95;
            transform: rotate(1deg);
        }

        /* Save status */

        .save-status {
            display: flex;
            align-items: center;
            gap: 7px;

            padding: 7px 12px;

            border-radius: 10px;
            font-size: 12px;
            font-weight: 600;

            opacity: 0;
            transform: translateY(-5px);
            transition: .2s;
        }

        .save-status.show {
            opacity: 1;
            transform: translateY(0);
        }

        .save-status.saving {
            background: rgba(241, 180, 76, .12);
            color: #d89b2b;
        }

        .save-status.success {
            background: rgba(52, 195, 143, .12);
            color: #34c38f;
        }

        .save-status.error {
            background: rgba(244, 106, 106, .12);
            color: #f46a6a;
        }

        @media (max-width: 576px) {

            .sorting-card .card-header {
                padding: 18px;
            }

            .stock-item {
                gap: 10px;
                padding: 12px;
            }

            .stock-number {
                display: none;
            }

            .stock-position {
                min-width: auto;
            }

            .stock-address {
                max-width: 180px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
        }


        .stock-actions {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .stock-action-btn {
            height: 38px;

            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;

            padding: 0 12px;

            border-radius: 9px;
            border: 1px solid transparent;

            font-size: 12px;
            font-weight: 600;

            text-decoration: none !important;

            transition: all .2s ease;
        }

        .stock-action-btn i {
            font-size: 17px;
        }

        /* Edit */

        .edit-btn {
            background: rgba(85, 110, 230, .10);
            color: #556ee6;
            border-color: rgba(85, 110, 230, .15);
        }

        .edit-btn:hover {
            background: #556ee6;
            color: #fff;
            transform: translateY(-1px);
            box-shadow: 0 5px 12px rgba(85, 110, 230, .20);
        }


        /* Balance */

        .balance-btn {
            background: rgba(52, 195, 143, .10);
            color: #34c38f;
            border-color: rgba(52, 195, 143, .15);
        }

        .balance-btn:hover {
            background: #34c38f;
            color: #fff;
            transform: translateY(-1px);
            box-shadow: 0 5px 12px rgba(52, 195, 143, .20);
        }


        @media (max-width: 992px) {

            .stock-item {
                flex-wrap: wrap;
            }

            .stock-content {
                flex: 1;
            }

            .stock-actions {
                width: 100%;
                padding-left: 94px;
            }

        }


        @media (max-width: 576px) {

            .stock-actions {
                padding-left: 52px;
            }

            .stock-action-btn span {
                display: none;
            }

            .stock-action-btn {
                width: 38px;
                padding: 0;
            }

        }
    </style>
@endpush


@section('content')

    <div class="page-content">
        <div class="container-fluid">

            {{-- Page Title --}}
            <div class="row">
                <div class="col-12">

                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">

                        <div>
                            <h4 class="mb-sm-0 font-size-18">
                                ფილიალები
                            </h4>

                            <p class="text-muted mb-0 mt-1">
                                საწყობებისა და ფილიალების რიგითობის მართვა
                            </p>
                        </div>

                    </div>

                </div>
            </div>


            <div class="row">
                <div class="col-xl-12 col-lg-12 col-12 mx-auto">

                    <div class="card sorting-card">

                        {{-- Header --}}
                        <div class="card-header d-flex align-items-center justify-content-between flex-wrap gap-3">

                            <div class="sorting-title">

                                <div class="sorting-title-icon">
                                    <i class="bx bx-sort-alt-2"></i>
                                </div>

                                <div>
                                    <h5>საწყობების დალაგება</h5>

                                    <p>
                                        მოკიდეთ ხელი
                                        <strong>გადაადგილების ნიშნულს</strong>
                                        და შეცვალეთ რიგითობა
                                    </p>
                                </div>

                            </div>


                            <div id="saveStatus"
                                 class="save-status">

                                <i class="bx bx-check-circle"></i>

                                <span>
                                    შენახულია
                                </span>

                            </div>

                        </div>


                        {{-- Body --}}
                        <div class="card-body p-4">

                            @if($stocks->count())

                                <div id="sortableStocks"
                                     class="stock-list">

                                    @foreach($stocks as $index => $stock)

                                        <div class="stock-item"
                                             data-id="{{ $stock->id }}">

                                            {{-- Drag --}}
                                            <div class="drag-handle"
                                                 title="გადაადგილება">

                                                <i class="bx bx-grid-vertical"></i>

                                            </div>


                                            {{-- Number --}}
                                            <div class="stock-number">
                                                {{ $index + 1 }}
                                            </div>


                                            {{-- Content --}}
                                            <div class="stock-content">

                                                <div class="stock-name">

                                                    <i class="bx bx-store-alt text-primary"></i>

                                                    <span>
                                                        {{ $stock->name }}
                                                    </span>

                                                </div>


                                                @if($stock->address)

                                                    <div class="stock-address">

                                                        <i class="bx bx-map"></i>

                                                        <span>
                                                            {{ $stock->address }} - {{ $stock->title }}
                                                        </span>

                                                    </div>

                                                @else

                                                    <div class="stock-address">

                                                        <i class="bx bx-info-circle"></i>

                                                        <span>
                                                            მისამართი მითითებული არ არის
                                                        </span>

                                                    </div>

                                                @endif

                                            </div>


                                            {{-- Actions --}}
                                            <div class="stock-actions">

                                                {{-- Edit --}}
                                                <a href="{{ route('admin.settings.stocks.edit', $stock->id) }}"
                                                   class="stock-action-btn edit-btn"
                                                   title="რედაქტირება">

                                                    <i class="bx bx-edit-alt"></i>

                                                    <span>
                რედაქტირება
            </span>

                                                </a>


                                                {{-- Update Stock --}}
                                                <a href="{{ route('admin.sync.stock.products', $stock->infinati_stock_id) }}"
                                                   class="stock-action-btn balance-btn"
                                                   title="ნაშთის განახლება">

                                                    <i class="bx bx-refresh"></i>

                                                    <span>
                ნაშთის განახლება
            </span>

                                                </a>

                                            </div>

                                        </div>

                                    @endforeach

                                </div>

                            @else

                                <div class="text-center py-5">

                                    <div class="mb-3">
                                        <i class="bx bx-store-alt"
                                           style="font-size: 52px; color:#c7cbd3;"></i>
                                    </div>

                                    <h5 class="text-muted">
                                        საწყობები არ მოიძებნა
                                    </h5>

                                </div>

                            @endif

                        </div>

                    </div>

                </div>
            </div>

        </div>
    </div>

@endsection


@push('js')

    <script src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.6/Sortable.min.js"></script>

    <script>
        document.addEventListener('DOMContentLoaded', function () {

            const sortableElement = document.getElementById('sortableStocks');
            const saveStatus = document.getElementById('saveStatus');

            if (!sortableElement) {
                return;
            }


            /**
             * Save status
             */
            function setStatus(type, text, icon) {

                saveStatus.className = 'save-status show ' + type;

                saveStatus.innerHTML = `
                    <i class="bx ${icon}"></i>
                    <span>${text}</span>
                `;

                if (type === 'success') {

                    setTimeout(function () {

                        saveStatus.classList.remove('show');

                    }, 2000);
                }
            }


            /**
             * Update visual positions
             */
            function updateNumbers() {

                document.querySelectorAll('#sortableStocks .stock-item')
                    .forEach(function (item, index) {

                        const number = item.querySelector('.stock-number');
                        const badge = item.querySelector('.position-badge');

                        if (number) {
                            number.textContent = index + 1;
                        }

                        if (badge) {
                            badge.textContent = '#' + (index + 1);
                        }

                    });
            }


            new Sortable(sortableElement, {

                animation: 220,

                handle: '.drag-handle',

                ghostClass: 'sortable-ghost',

                chosenClass: 'sortable-chosen',

                dragClass: 'sortable-drag',

                forceFallback: false,


                onStart: function () {

                    document.body.style.cursor = 'grabbing';

                },


                onEnd: function () {

                    document.body.style.cursor = '';

                    updateNumbers();

                    let stocks = [];

                    document.querySelectorAll('#sortableStocks .stock-item')
                        .forEach(function (item) {

                            stocks.push(
                                parseInt(item.dataset.id)
                            );

                        });


                    setStatus(
                        'saving',
                        'ინახება...',
                        'bx-loader-alt bx-spin'
                    );


                    fetch('{{ route('admin.settings.stocks.sort') }}', {

                        method: 'POST',

                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': '{{ csrf_token() }}'
                        },

                        body: JSON.stringify({
                            stocks: stocks
                        })

                    })
                        .then(async response => {

                            if (!response.ok) {

                                const result = await response.text();

                                throw new Error(result);
                            }

                            return response.json();

                        })
                        .then(data => {

                            setStatus(
                                'success',
                                'შენახულია',
                                'bx-check-circle'
                            );

                        })
                        .catch(error => {

                            console.error(error);

                            setStatus(
                                'error',
                                'შენახვა ვერ მოხერხდა',
                                'bx-error-circle'
                            );

                        });

                }

            });

        });
    </script>

@endpush