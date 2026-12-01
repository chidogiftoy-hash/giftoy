@php
                                    $shipping_address = json_decode($order->shipping_address);
                                @endphp
<style>
.removed {
    text-decoration: line-through;
    color: gray;
}
</style>
                                <div class="row">
                                 <div class="col-lg-4 col-md-4 col-12">
                                    <div class="mb-6">
                                       <h6>მყიდველის ინფორმაცია</h6>
                                       <p class="mb-1 lh-lg">
                                        <strong> სახელი გვარი </strong>
                                       <span class="text-dark">   {{ $order->user->full_name }} </span>
                                     
                                          <br />
                                          <strong> მეილი </strong> {{ $order->user->email }} 
                                          <br />
                                          <strong> ტელეფონი </strong> {{ $order->user->tel }}
                                          <br />
                                          <strong> პირადი ნომერი </strong> {{ $order->user->personal_num }}
                                       </p>
                                     
                                    </div>
                                 </div>
                                 
                                @if($order->order_type == 1)
                                 <div class="col-lg-4 col-md-4 col-12">
                                    <div class="mb-6">
                                       <h6>მიწოდების დეტალები</h6>
                                       <p class="mb-1 lh-lg">
                                       {{$shipping_address->address}}
                                          <br />
                                           @if($shipping_address->city)
                                               {{\App\Models\City::findOrFail($shipping_address->city)->city_ka}}
                                           @endif
                                          <br />
                                          {{ $order->formatted_order_type }}

                                         @if($order->order_type == 1 && $order->admin_id && $order->admin_stock_id)
                                         <br><br><span style='color:green'>ამზადებს საწყობი:</span> <br> {{ $order->admin->full_name.' - '.$order->admin_stock->title ?? '' }}
                                         @endif
                                       </p>
                                    </div>
                                 </div>
                               @endif
                                 <div class="col-lg-4 col-md-4 col-12">
                                    <div class="mb-6">
                                       <h6>შეკვეთის დეტალები</h6>
                                       <p class="mb-1 lh-lg">
                                       <strong> შეკვეთის ID:</strong> 
                                          <span class="text-dark">{{ $order->order_number }}</span>
                                          <br />
                                         <strong>შეკვეთის თარიღი:</strong> 
                                          <span class="text-dark">{{ $order->formatted_order_date }}</span>
                                          <br />
                                          <strong> სულ თანხა:</strong> 
                                          <span class="text-dark">{{ number_format($order->order_details()->where('status','!=','removed')->sum('total_price') + $order->shipping_charge,2) }} ₾</span>
                                          <br />
                                          <strong> გადახდის სტატუსი:</strong> 
                                          <span class="{{ $order->formatted_payment_status_color }}">{{ $order->formatted_payment_status }}</span>
                                          @isset($shipping_address->additional_information)
                                          <br />
                                          <strong> დამატებითი ინფორმაცია:</strong>
                                          {{ $shipping_address->additional_information }}
                                          @endisset
                                          <br />
                                          <strong> ბანკი:</strong>
                                          @if($order->card_payment_method == 'tbc_pay')
                                          თიბისი ბანკი
                                          @elseif($order->card_payment_method == 'bog_pay')
                                          საქართველოს ბანკი
                                          @else
                                          კურიერთან გადახდა
                                          @endif
                                          
                                       </p>
                                    </div>
                                    
                                 </div>
                                 
                                 
                                 </div>
                                    <table class="table">
                                        <tr>
                                            <th>დასახელება</th>
                                            <th>კოდი</th>
                                            <th>ერთ. ფასი</th>
                                            <th>რაოდენობა</th>
                                            <th>ჩემი ნაშთი</th>
                                            <th>ჯამური ფასი</th>
                                        </tr>
                                        @foreach($order['order_details'] as $detail)
                                        <tr class="{{ $detail->status == 'removed' ? 'removed' : '' }}">
                                            <td>{{ $detail->product->title }}</td>
                                            <td>{{ $detail->product->barcode }}</td>
                                            <td>{{ number_format($detail->base_price,2) }}</td>
                                            <td>{{ $detail->quantity }}</td>
                                            <td>{{ $detail->product->product_stocks()->where('stock_id',currentUser()->stock?->infinati_stock_id)->sum('quantity') }}</td>
                                            <td>{{ number_format($detail->total_price,2) }}</td>
                                        </tr>
                                        @endforeach
                                    </table>

                                    @if($order->payment_status != 1 && $order->status != 1 && $order->status != 4 && $order->is_completed == 0 || $order->status == 3)
                                    <div class="mb-3 row">
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">სტატუსი</label>
                                        <div class="col-md-10">
                                            <select class="form-control" name="status" id="order_status">
                                                @foreach ($orderStatuses as $orderStatus)
                                                    {{-- Skip options that an employee is not allowed to pick --}}
                                                    @continue(currentUser()->hasRole('თანამშრომელი') && $orderStatus['key'] < $order->status)

                                                    <option value="{{ $orderStatus['key'] }}"
                                                            @selected($orderStatus['key'] == $order->status)>
                                                        {{ $orderStatus['title'] }}
                                                    </option>
                                                @endforeach
                                            </select>
                                        </div>
                                    </div>

                                    <div id="status_comment_box" style="display: none; margin-top: 10px;">
                                        <textarea id="status_comment" class="form-control" placeholder="მიუთითეთ კომენტარი"></textarea>
                                        <button id="submit_status_change" class="btn btn-primary mt-2">შენახვა</button>
                                    </div>
                                    @endif

<br>
        <h4>სტატუსების ისტორია</h4>
        <div class="table-responsive">
            <table class="table">
                <tr>
                    <th>მომხმარებელი</th>
                    <th>სტატუსი</th>
                    <th>თარიღი</th>
                </tr>
                @foreach($order['order_logs'] as $log)
                <tr>
                    <td>{{ $log->user->full_name }}</td>
                    <td>{!! $log['order_status'] !!}
                    @if($log->comment)
                    <br>
                    <br>
                    კომენტარი: {{ $log->comment }}
                    @endif
                    </td>
                    <td>{{ Carbon\Carbon::parse($log['created_at'])->format('d.m.Y H:i') }}</td>
                </tr>
                @endforeach
            </table>

        </div>

<script>
$('#order_status').on('change', function () {
    var selectedStatus = $(this).val();

    if (selectedStatus == '1') {
        // Show comment field and wait for user to write comment
        $('#status_comment_box').show();
    } else {
        // Hide comment field and send immediately
        $('#status_comment_box').hide();

        sendStatusChangeRequest(selectedStatus, '');
    }
});

// When the save button is clicked for status = 1
$('#submit_status_change').on('click', function () {
    var selectedStatus = $('#order_status').val();
    var comment = $('#status_comment').val().trim();

    if (comment === '') {
        Swal.fire('შეცდომა', 'გთხოვთ მიუთითოთ კომენტარი', 'warning');
        return;
    }

    sendStatusChangeRequest(selectedStatus, comment);
});

function sendStatusChangeRequest(status, comment) {
    $.ajax({
        type: 'POST',
        url: "{{ route('admin.orders.change.status') }}",
        data: {
            _token: "{{ csrf_token() }}",
            select: status,
            id: '{{ $order->id }}',
            comment: comment
        },
        success: function (data) {
            if (data.status == 0) {
                reload();
                Swal.fire('წარმატებული', 'სტატუსი წარმატებით შეიცვალა! ' + data.msg, 'success');
                $('#modal_form_detail').modal('hide');
            } else {
                Swal.fire('შეცდომა', data.msg, 'warning');
            }
        },
        error: function () {
            console.log('something went wrong at route|admin.orders.change.status');
        }
    });
}

</script>


{{--- 
                                    <script>
                                    $('#order_status').on('change', function () {
                var select = $(this).val();
                console.log(select)
                $.ajax({
                    type: 'POST',
                    url: "{{ route('admin.orders.change.status') }}",
                    data: {
                        _token: "{{ csrf_token() }}",
                        'select': select,
                        'id': '{{ $order->id }}'
                    },
                    success: function (data) {
                        if(data.status == 0){
                            reload();
                            Swal.fire('წარმატებული','სტატუსი წარმატებით შეიცვალა! ' + data.msg,'success');
                            $('#modal_form_detail').modal('hide');
                        }else{
                            Swal.fire('შეცდომა',data.msg,'warning');
                        }
                        
                    }

                }).fail(function () {

                    console.log('something wrong at = route|profile.fetch');

                });
                

            });
                                    </script>

                                    ---}}