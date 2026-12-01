<form action="" method="POST" enctype="multipart/form-data" id="form">
@csrf
<input type="hidden" name="id" value="{{ $order->id }}">
<table class="table">
  <tr>
    <th>დასახელება</th>
    <th>კოდი</th>
    <th>ერთ. ფასი</th>
    <th>ცენტრ. საწყობი</th>
    <th>მაღაზიების ნაშთი</th>
    <th>{{ $order->stock->title ?? '' }}</th>
    <th>რაოდენობა</th>
    {{---<th>ჯამური ფასი</th>---}}
  </tr>
  @foreach($order['order_details'] as $orderDetail)
  <input type="hidden" name="order_detail_ids[]" value="{{ $orderDetail->id }}">
  <input type="hidden" name="product_ids[]" value="{{ $orderDetail->product_id }}">
  <tr>
    <td><img style="width:50px" src="{{ $orderDetail->product->get_image }}"> {{ $orderDetail->product->title }}</td>
    <td>{{ $orderDetail->product->barcode }}</td>
    <td>{{ number_format($orderDetail->base_price,2) }} <input hidden id="base_price_{{ $orderDetail->id }}" value="{{ $orderDetail->base_price }}"></td>
    <td>{{ $orderDetail->product->product_stocks()->where('stock_id',693079)->sum('quantity') }}</td>
    <td>{{ $orderDetail->product->product_stocks()->where('stock_id','!=',693079)->sum('quantity') }}</td>
    <td>@if($order->stock_id) {{ $orderDetail->product->product_stocks()->where('stock_id',$order->stock->infinati_stock_id)->sum('quantity') }} @endif</td>
    <td><input class="form-control" type="number" value="{{ $orderDetail->quantity }}" name="quantity_{{ $orderDetail->id }}" id="quantity_{{ $orderDetail->id }}" oninput="calculateTotalPrice({{ $orderDetail->id }})"></td>
    {{---<td><span id="total_price_{{ $orderDetail->id }}">{{ number_format($orderDetail->total_price,2) }}</span></td>---}}
  </tr>
  @endforeach
</table>
<div class="col-sm-6">
    <div class="text-sm-end mt-2 mt-sm-0">
        <a href="javascript:void(0)" class="btn btn-success save-detail-data" data-id="{{ $order->id }}">
            <i class="mdi mdi-content-save me-1"></i> შენახვა </a>
    </div>
</div>
</form>
<script>
function calculateTotalPrice(id) {
  let basePrice = parseFloat($(`#base_price_${id}`).val())
  let quantity = $(`#quantity_${id}`).val();
  let totalPrice = basePrice * quantity
  $(`#total_price_${id}`).html(totalPrice.toFixed(2))
}
</script>