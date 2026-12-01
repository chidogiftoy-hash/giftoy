{{--
    სალარო ადმინ პანელის შიგნით (iframe-ის გარეშე).
    შიგთავსი ($cashMarkup), სკრიპტები და სტილები ავტომატურად იღება v44-ის ფაილებიდან — App\Cash\CashEmbed.
    სალაროს სტილები მოქმედებს მხოლოდ #gcash-ის შიგნით, ადმინ პანელის დიზაინს არ ეხება.
--}}
@push('css')
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <link rel="stylesheet" href="{{ $cashStyle }}">
    <style>
        .gcash-titlebar { gap: .5rem; flex-wrap: wrap; }
        /* ბარათის იერსახე .card კლასის გარეშე: სალაროს JS document.querySelector('.card')-ით თავის ბარათს ეძებს */
        .gcash-card { background: #fff; border-radius: 14px; margin-bottom: 24px; box-shadow: 0 .75rem 1.5rem rgba(18, 38, 63, .03); overflow: visible; }
    </style>
@endpush

@section('content')
    <div class="page-content">
        <div class="container-fluid">
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between gcash-titlebar">
                        <h4 class="mb-sm-0 font-size-18">{{ $cashTitle }}</h4>
                        <div class="d-flex gap-2">
                            @if($cashPage === 'admin')
                                <a class="btn btn-sm btn-outline-secondary" href="{{ route('admin.cash.register') }}">თანამშრომლის სალარო</a>
                            @elseif($cashCanManage)
                                <a class="btn btn-sm btn-outline-secondary" href="{{ route('admin.cash.index') }}">სალარო · მართვა</a>
                            @endif
                            {{-- ტელეფონზე/პლანშეტზე: ადმინ მენიუს გარეშე --}}
                            <a class="btn btn-sm btn-primary" href="{{ $cashFullscreen }}" target="_blank" rel="noopener">სრულ ეკრანზე ↗</a>
                        </div>
                    </div>
                </div>
            </div>

            <div class="gcash-card">
                <div id="gcash" class="gcash suite-embedded gcash-{{ $cashPage }}" lang="ka">
                    {!! $cashMarkup !!}
                </div>
            </div>
        </div>
    </div>
@endsection

@push('js')
    <script>
        window.GIFTOY_CONFIG = @json($cashConfig);
        window.GIFTOY_EMBED = @json($cashEmbedConfig);
    </script>
    <script src="{{ $cashEmbedJs }}"></script>
    @foreach($cashScripts as $script)
        @if(isset($script['src']))
            <script src="{{ $script['src'] }}"></script>
        @else
            <script>{!! $script['code'] !!}</script>
        @endif
    @endforeach
@endpush
