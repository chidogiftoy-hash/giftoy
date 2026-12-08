<h4>პროდუქციის ნაშთი</h4>
<div class="table-responsive">
    <table class="table">
        <tr>
            <th>მაღაზია</th>
            <th>ნაშთი</th>
            <th>განახლების თარიღი</th>
        </tr>
        @if(isset($salesStores))
            @forelse($salesStores as $store)
                @php($balance = $balances->get($store->infinati_stock_id))
                <tr>
                    <td>{{ $store->title }}</td>
                    <td>{{ $balance->quantity ?? 0 }}</td>
                    <td>{{ $balance && $balance->updated_at ? \Carbon\Carbon::parse($balance->updated_at)->format('d.m.Y H:i') : '—' }}</td>
                </tr>
            @empty
                <tr><td colspan="3">გასაყიდი ობიექტები არჩეული არ არის.</td></tr>
            @endforelse
        @else
        @foreach($product->product_stocks()
    ->with('stock')
    ->join('stocks', 'product_stocks.stock_id', '=', 'stocks.infinati_stock_id')
    ->orderBy('stocks.title', 'asc')
    ->select('product_stocks.*')
    ->get() as $productStock)
        <tr>
            <td>{{ $productStock->stock->title ?? '-' }}</td>
            <td>{{ $productStock->quantity }}</td>
            <td>{{ Carbon\Carbon::parse($productStock->updated_at)->format('d.m.Y H:i') }}</td>
        </tr>
        @endforeach
        @endif
    </table>
    <a type="submit" href="javascript:void(0)" data-id="{{ $product->id }}" class="btn btn-outline-primary waves-effect waves-light mb-2 quantity_update">
        ნაშთის განახლება
    </a>
</div>
