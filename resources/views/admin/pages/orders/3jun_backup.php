@php
$type = request()->type;

$isReceiver = $type == 1; // მიმღები
$isSender   = $type == 2; // გამგზავნი

$query = request('search');

$orderProductsQuery = $order->order_details()
->with('product')

->orderBy('finished_at');


// =====================
// ROLE FILTERS (FIXED LOGIC)
// =====================

// 🚚 SENDER (გამგზავნი)
// 👉 ვაჩვენებთ ყველაფერს რაც "შესაგროვებელია" + რაც უკვე შესრულდა
if ($isSender) {
$orderProductsQuery
->where(function ($q) {
$q->whereNull('finished_at')
->orWhereNotNull('finished_at');
});
}

// 📦 RECEIVER (მიმღები)
if ($isReceiver) {
$orderProductsQuery
->whereNull('user_finished_at');
}


// =====================
// SEARCH
// =====================

if ($query) {
$orderProductsQuery->whereHas('product', function ($q) use ($query) {
$q->where('title', 'LIKE', "%{$query}%")
->orWhere('barcode', 'LIKE', "%{$query}%")
->orWhere('id', 'LIKE', "%{$query}%");
});
}


// =====================
// PAGINATION
// =====================

$orderProducts = $orderProductsQuery->paginate(20);


// =====================
// COUNTS (CORRECT)
// =====================

$baseQuery = $order->order_details();

if ($isSender) {

$fullCollectedCount = (clone $baseQuery)
->whereNotNull('finished_at')
->where('quantity','>',0)
->count();

$fullNotCollectedCount = (clone $baseQuery)
->whereNull('finished_at')
->count();
}

if ($isReceiver) {

$fullCollectedCount = (clone $baseQuery)
->whereNotNull('user_finished_at')
->where('new_quantity', '>', 0)
->count();

$fullNotCollectedCount = (clone $baseQuery)
->whereNull('user_finished_at')
->where('quantity','>',0)
->whereNotNull('finished_at')
->count();
}


// =====================
// UI FILTER
// =====================

$collected = $orderProducts->getCollection()
->filter(function ($item) use ($isReceiver) {

if ($isReceiver) {
return !is_null($item->user_finished_at)
&& $item->new_quantity > 0;
}

return !is_null($item->finished_at);
});

$notCollected = $orderProducts->getCollection()
->filter(function ($item) use ($isReceiver) {

if ($isReceiver) {
return $item->quantity > 0 && is_null($item->user_finished_at);
}

return is_null($item->finished_at);
});
@endphp
