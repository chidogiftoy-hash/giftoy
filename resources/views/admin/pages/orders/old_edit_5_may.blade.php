@extends('admin.layouts.app')
@push('css')
<style>
.removed {
    text-decoration: line-through;
    color: gray;
}

	.green{
		background-color:#9eff9e;
	}

    @media (max-width: 768px) {
    #orderTable thead {
        display: none;
    }

    #orderTable tbody tr {
        display: block;
        /* background: #fff; */
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 12px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.05);
    }

    #orderTable tbody td {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        border: none;
    }

    #orderTable tbody td::before {
        content: attr(data-label);
        font-weight: 600;
        color: #888;
        font-size: 13px;
    }

    #orderTable img {
        height: 70px !important;
        width: 70px !important;
        object-fit: contain;
        border-radius: 8px;
        margin-right: 8px;
        padding: 0px;
        background: #fff;
    }

    .product-cell {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .actions {
        justify-content: flex-end;
        gap: 5px;
    }
}.product-box {
    display: flex;
    align-items: center;
    gap: 12px;
}

.product-img img {
    width: 70px;
    height: 70px;
    object-fit: cover;
    border-radius: 12px;
    background: #f8f8f8;
    padding: 4px;
}

.product-info {
    display: flex;
    flex-direction: column;
}

.product-title {
    font-weight: 600;
    font-size: 15px;
    color: #222;
}

.product-barcode {
    font-size: 12px;
    color: #888;
    margin-top: 2px;
}

/* 🔥 MOBILE IMPROVEMENT */
@media (max-width: 768px) {
    .product-box {
        align-items: flex-start;
    }

    .product-img img {
        width: 55px;
        height: 55px;
    }

    .product-title {
        font-size: 14px;
    }

    .product-barcode {
        font-size: 11px;
    }
}

.action-wrap {
    display: flex;
    gap: 6px;
}

/* desktop */
.action-wrap .btn {
    padding: 6px 10px;
    font-size: 13px;
}

/* 🔥 MOBILE */
@media (max-width: 768px) {
    .action-wrap {
        width: 100%;
    }

    .action-wrap .btn {
        width: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        padding: 10px;
        border-radius: 10px;
    }

    .action-wrap .btn span {
        display: inline; /* ტექსტიც გამოჩნდეს */
    }
}
.old-qty {
    font-size: 20px;
}
.mob-filtres {
    display: none;
}
@media (max-width: 600px) {
.mob-filtres {
    display: block;
}
}
@media (max-width: 768px) {
    .is-fixed {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        z-index: 999;
        background: #fff;
        padding: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        margin-top: 70px;
    }

    .filter-placeholder {
        height: 60px; /* same height as filter */
    }

    .is-fixed {
    transition: all 0.2s ease;
}
}

#modalImg {
    animation: zoomIn 0.25s ease;
}

@keyframes zoomIn {
    from { transform: scale(0.8); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
}
</style>
@endpush
@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">შეკვეთის რედაქტირება</h4>

                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="">

                            <div class="card-body">
                                @if (count($errors) > 0)
                                    <div class="alert alert-danger">
                                        <strong>Whoops!</strong> There were some problems with your input.<br><br>
                                        <ul>
                                            @foreach ($errors->all() as $error)
                                                <li>{{ $error }}</li>
                                            @endforeach
                                        </ul>
                                    </div>
                                @endif
                                <form action="{{ route('admin.orders.update',$order->id) }}" method="POST"
                                      enctype="multipart/form-data">
                                    @csrf
                                    <div class="mb-3 row">
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">სტატუსი</label>
                                        <div class="col-md-10">
                                            <select class="form-control" name="status">
                                                @foreach($orderStatuses as $orderStatus)
                                                
                                                    <option value="{{ $orderStatus['key'] }}" @selected($orderStatus['key'] == $order->status)>{{ $orderStatus['title'] }}</option>
                                                    
                                                @endforeach
                                            </select>
                                        </div>
                                    </div>
									

                                    <div class="mb-3 row order_type_office" @if($order->order_type != 2) style="display:none" @endif>
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">ფილიალი</label>
                                        <div class="col-md-10">
                                            <select class="form-control" name="stock_id">
                                                <option value="">აირჩიეთ</option>
                                                @foreach($stocks as $stock)
                                                    <option
                                                        value="{{ $stock->id }}" @selected($stock->id == $order->stock_id)>{{ $stock->title }}</option>
                                                @endforeach
                                            </select>
                                        </div>
                                    </div>
                                    @php
                                        $shipping_address = json_decode($order->shipping_address);
                                    @endphp
                                    <div class="order_type_courier" @if($order->order_type != 1) style="display:none" @endif>
                                        <div class="mb-3 row">
                                            <label for="example-text-input"
                                                class="col-md-2 col-form-label">ქალაქი</label>
                                            <div class="col-md-10">
                                                <select class="form-control" name="city">
                                                    <option value="">აირჩიეთ</option>
                                                    @foreach($cities as $city)
                                                        <option
                                                            value="{{ $city->id }}" @isset($shipping_address->city) @selected($city->id == $shipping_address->city) @endisset>{{ $city->city_ka }}</option>
                                                    @endforeach
                                                </select>
                                            </div>
                                        </div>

                                        <div class="mb-3 row">
                                            <label for="example-text-input"
                                                class="col-md-2 col-form-label">მისამართი</label>
                                            <div class="col-md-10">
                                                <input type="text" class="form-control" name="address" value="@isset($shipping_address->address) {{ $shipping_address->address }} @endisset">
                                            </div>
                                        </div>
                                    </div>

									<div class="col-xs-12 col-sm-12 col-md-12 mt-3">
                                        <button type="submit" class="btn btn-primary mb-2">განახლება</button>
                                    </div>
                                    <div id="mobileFilter" class="d-flex align-items-center">

<a class="btn btn-sm btn-primary shadow btn-xs sharp mr-1 edit-order-detail"
   href="javascript:void(0)">
    <i class="fa fa-plus"></i>
</a>

<!-- 🔍 SEARCH INPUT -->
<input type="text"
    id="filterInput"
    class="form-control filter mob-filtres"
    data-col="0"
    style="margin-left: 5px; height: 29px;"
    placeholder="შეიყვანეთ საძიებო სიტყვა">

<!-- 📷 CAMERA SCAN BUTTON -->
<button type="button"
    id="scanBarcodeBtn"
    class="btn btn-sm btn-dark"
    style="margin-left:5px; height:29px;">
   <!-- Uploaded to: SVG Repo, www.svgrepo.com, Transformed by: SVG Repo Mixer Tools -->
<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">

<g id="SVGRepo_bgCarrier" stroke-width="0"/>

<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>

<g id="SVGRepo_iconCarrier"> <circle cx="12" cy="13" r="3" stroke="#ffffff" stroke-width="1.5"/> <path opacity="0.5" d="M9.77778 21H14.2222C17.3433 21 18.9038 21 20.0248 20.2646C20.51 19.9462 20.9267 19.5371 21.251 19.0607C22 17.9601 22 16.4279 22 13.3636C22 10.2994 22 8.76721 21.251 7.6666C20.9267 7.19014 20.51 6.78104 20.0248 6.46268C19.3044 5.99013 18.4027 5.82123 17.022 5.76086C16.3631 5.76086 15.7959 5.27068 15.6667 4.63636C15.4728 3.68489 14.6219 3 13.6337 3H10.3663C9.37805 3 8.52715 3.68489 8.33333 4.63636C8.20412 5.27068 7.63685 5.76086 6.978 5.76086C5.59733 5.82123 4.69555 5.99013 3.97524 6.46268C3.48995 6.78104 3.07328 7.19014 2.74902 7.6666C2 8.76721 2 10.2994 2 13.3636C2 16.4279 2 17.9601 2.74902 19.0607C3.07328 19.5371 3.48995 19.9462 3.97524 20.2646C5.09624 21 6.65675 21 9.77778 21Z" stroke="#ffffff" stroke-width="1.5"/> <path d="M19 10H18" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/> </g>

</svg>
</button>

<!-- ❌ CLEAR -->
<button type="button"
    onclick="clearFilter()"
    class="btn btn-sm btn-danger"
    style="margin-left: 5px; height: 29px;">
    ✕
</button>

</div>

                                    <table class="table" id="orderTable">
    <thead>
        <tr>
            <th>პროდუქტი</th>
			<th>საწყობის რ-ბა</th>
            <th>ფასი</th>
            <th>რაოდენობა</th>
            <th></th>
        </tr>

        <tr>
            <th><input type="text" class="form-control filter" data-col="0"></th>
            <th></th>
            <th></th>
            <th></th>
			<th></th>
            <th></th> <!-- filter არ გვინდა -->
        </tr>
    </thead>
										@php
$orderProducts = [];
										if(\request()->type == 2){
										$orderProducts = $order->order_details()->orderBy('finished_at')->get();
										}else{
										$orderProducts = $order->order_details()->where('quantity','>',0)->orderBy('finished_at')->get();
										}
										@endphp
    <tbody>
        @foreach($orderProducts as $orderDetail)
        <tr class="{{ $orderDetail->status == 'removed' ? 'removed' : '' }} {{ $orderDetail->finished_at && \request()->type == 2 ? 'green' : '' }} {{ $orderDetail->user_finished_at && \request()->type == 1 ? 'green' : '' }}">
        <td >
    <div class="product-box">
    <div class="product-img">
    <img src="{{ $orderDetail->product->get_image }}"
     class="preview-img"
     style="cursor:pointer;">
</div>

        <div class="product-info">
            <div class="product-title">
            #{{ $orderDetail->product->barcode }}
               
            </div>

            <div class="product-barcode">
            {{ $orderDetail->product->title }}
            </div>
        </div>
    </div>
</td>
            <td data-label="რ-ბა">
				@if($order->stock_id && \request()->type == 2) 
				{{ $orderDetail->product->product_stocks()->where('stock_id',$order->stock->infinati_stock_id)->sum('quantity') }}
				@elseif(\request()->type == 1)
				{{ $orderDetail->product->product_stocks()->where('stock_id',currentUser()->stock->infinati_stock_id)->sum('quantity') }}
				@endif 
			</td>
            <td data-label="ფასი">{{ number_format($orderDetail->base_price,2) }}</td>
            <td data-label="რაოდენობა" class="old-qty">@if(\request()->type == 2) {{ $orderDetail->quantity }} @endif</td>
           

            <td >
    @if($orderDetail->status == 'active')
    <div class="action-wrap">
		@if(\request()->type == 2 && !$orderDetail->finished_at)
    <a class="btn btn-primary edit-order-detail" data-id="{{ $orderDetail->id }}">
            <i class="fa fa-edit"></i> <span>შეცვლა</span>
        </a>
		@endif
		@if(\request()->type == 1 && !$orderDetail->new_quantity)

                <input 
                    type="number" 
                    class="form-control new-qty" 
                    min="1"
                    max="{{ $orderDetail->new_quantity }}"
                    value="{{ $orderDetail->new_quantity }}"
                    data-id="{{ $orderDetail->id }}"
                >
         <a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}">
            💾 <span>შენახვა</span>
        </a>
		@endif
		
        
		@if(\request()->type == 2 && !$orderDetail->finished_at)
		<input 
                    type="hidden" 
                    class="form-control new-qty" 
                    min="1"
                    max="{{ $orderDetail->quantity }}"
                    value="{{ $orderDetail->quantity }}"
                    data-id="{{ $orderDetail->id }}"
                >
		<a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}">
            💾 <span>შენახვა</span>
        </a>
		<a type="submit" href="javascript:void(0)" data-id="{{ $orderDetail->product->id }}" class="btn btn-outline-primary waves-effect waves-light mb-2 quantity_update">
	        ნაშთის განახლება
	    </a>
		@elseif($orderDetail->finished_at)
		<p>{{ $orderDetail->admin->full_name ?? '-' }}</p>
				<p>{{ Carbon\Carbon::parse($orderDetail->finished_at)->format('d.m.Y H:i') }}</p>
		@endif
      

    </div>
				@elseif(\request()->type == 2 && $orderDetail->finished_at)
				<p>{{ $orderDetail->admin->full_name ?? '-' }}</p>
				<p>{{ Carbon\Carbon::parse($orderDetail->finished_at)->format('d.m.Y H:i') }}</p>

				@elseif(\request()->type == 1 && $orderDetail->user_finished_at)
    @endif
</td>
        </tr>
        @endforeach
    </tbody>
</table>


                                    {{--- 
                                    <div class="mb-3 row">
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">ვიდეოს ატვირთვა</label>
                                        <div class="col-md-10">
                                            <input class="form-control" type="file"
                                                   name="video" id="example-text-input">
                                        </div>
                                    </div>
                                    @if($order->status == 3)
                                        <video width="320" height="240" controls>
                                            <source src="movie.mp4" type="video/mp4">
                                            <source src="movie.ogg" type="video/ogg">
                                            Your browser does not support the video tag.
                                        </video>
                                    @endif

                                    ---}}
                                    
                                </form>
                            </div>

                        </div>
                    </div>
                </div> <!-- end col -->
            </div> <!-- end row -->
        </div> <!-- container-fluid -->
    </div>
<div class="modal fade" id="modal_form_detail" tabindex="-1" role="dialog"
     aria-labelledby="exampleStandardModalLabel"
     data-bs-backdrop="static"
     aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modal_title">პროდუქტის რედაქტირება</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                <div class="htmlDisplay"></div>
            </div>
            <div class="modal-footer">

                <button type="button" class="btn btn-danger" data-bs-dismiss="modal"><i
                            class="fa fa-times mr-2"
                            aria-hidden="true"></i> დახურვა
                </button>
            </div>

        </div>
    </div>
</div>

<div id="imgModal" style="
    display:none;
    position:fixed;
    top:0;
    left:0;
    width:100%;
    height:100%;
    background:rgba(0,0,0,0.85);
    z-index:9999;
    justify-content:center;
    align-items:center;
">

    <!-- ❌ CLOSE BUTTON -->
    <span id="closeImgModal" style="
        position:absolute;
        top:20px;
        right:25px;
        font-size:30px;
        color:#fff;
        cursor:pointer;
        z-index:10000;
    ">&times;</span>

    <!-- 🖼 IMAGE -->
    <img id="modalImg" style="
        max-width:90%;
        max-height:90%;
        border-radius:10px;
        box-shadow:0 5px 20px rgba(0,0,0,0.5);
    ">

</div>

<div id="scannerModal" style="
    display:none;
    position:fixed;
    top:0;
    left:0;
    width:100%;
    height:100%;
    background:#000;
    z-index:99999;
">
    <div id="scanner" style="width:100%; height:100%;"></div>

    <button onclick="stopScanner()" style="
        position:absolute;
        top:20px;
        right:20px;
        z-index:100000;
        background:red;
        color:#fff;
        border:none;
        padding:10px;
        font-size:18px;
    ">✕</button>
</div>
@endsection

@push('js')

<script src="https://unpkg.com/html5-qrcode"></script>

<script>
    $(document).ready(function() {
        $('#order_type').change(function() {
            $('.next-btn-shipping').show()
            // console.log(this.value)
            if(this.value == 2){
                $('.order_type_courier').hide();
                $('.order_type_office').show()
            }else{
                $('.order_type_courier').show();
                $('.order_type_office').hide()
            }
            
        });
    });

	$(document).ready(function(){

    $('.filter').on('keyup', function(){
        let colIndex = $(this).data('col');
        let value = $(this).val().toLowerCase();

        $('#orderTable tbody tr').filter(function(){
            let cellText = $(this).find('td').eq(colIndex).text().toLowerCase();
            $(this).toggle(cellText.indexOf(value) > -1);
        });
    });

    $(document).ready(function () {

const input = $('#filterInput');

if (!input.length) return;

// ✅ 1. LOAD saved value
let savedValue = localStorage.getItem('filterInputValue');

if (savedValue) {
    input.val(savedValue);

    // 🔥 trigger YOUR filter
    input.trigger('keyup');
}

// ✅ 2. SAVE + FILTER (use SAME event!)
input.on('keyup', function () {
    let value = $(this).val();

    localStorage.setItem('filterInputValue', value);
});

});
});

	$(document.body).on('click', '.quantity_update', function () {
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.products.update.quantity') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    'id': id,
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                        Swal.fire('წარმატებული!','რაოდენობა წარმატებით განახლდა!','success');
                    }else if(msg.status == 2){
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    }
                    else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> შეკვეთაზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        })
$(window).on('load', function () {

    let scrollPos = localStorage.getItem('orderScroll');

    if (scrollPos) {

        // 🔥 დროებით გათიშე autofocus
        const input = $('#filterInput');
        const wasFocused = document.activeElement === input[0];

        if (wasFocused) {
            input.blur();
        }

        setTimeout(() => {
            window.scrollTo(0, parseInt(scrollPos));

            // სურვილის შემთხვევაში დააბრუნე focus
            if (window.innerWidth > 768) {
                input.focus();
            }

            localStorage.removeItem('orderScroll');
        }, 200); // შეგიძლია 100-300 ითამაშო
    }
});
	
$(document).on('click', '.save-qty', function(){

    let row = $(this).closest('tr');
    let id = $(this).data('id');
    let input = row.find('.new-qty');

    let newQty = parseInt(input.val());
    let maxQty = parseInt(input.attr('max'));

    localStorage.setItem('orderScroll', window.scrollY);
	let img = row.find('img').attr('src');

    // ✅ CONFIRM DIALOG
    Swal.fire({
    title: 'დარწმუნებული ხარ ააგროვე ('+newQty+') რაოდენობა?',
    text: '',
    imageUrl: img, // ✅ აქ ვსვამთ ფოტოს
    imageWidth: 120,
    imageHeight: 120,
    imageAlt: 'პროდუქტი',
    showCancelButton: true,
    confirmButtonText: 'დიახ',
    cancelButtonText: 'გაუქმება',
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33'
    }).then((result) => {

        if (result.isConfirmed) {

            $.ajax({
                url: '{{ route("admin.orders.order.update.quantity") }}',
                type: 'POST',
                data: {
                    _token: '{{ csrf_token() }}',
                    id: id,
                    quantity: newQty,
					type: '{{ \request()->type }}'
                },
                success: function(res){
					if(res.success == true){
						Swal.fire({
							title: 'წარმატებული!',
							text: "დარჩენილი რაოდენობაა: " + res.current_quantity,
							icon: 'success',
							showCancelButton: false,
							showConfirmButton: false,
                        timer: 2000
						}).then((result) => {
    if (result.dismiss === Swal.DismissReason.timer) {
        location.reload();
    }
});
					}else{
						Swal.fire({
							title: 'შეცდომა!',
							text: res.msg,
							icon: 'warning',
							showCancelButton: false
						}).then((result) => {
							if (result.value) {
								location.reload()
							}
						})
					}
					



                    // row.find('.old-qty').text(newQty);
                },
                error: function(){

                    Swal.fire({
                        icon: 'error',
                        title: 'შეცდომა',
                        text: 'დაფიქსირდა შეცდომა'
                    });
                }
            });

        }

    });

});
	
    function deleteOrderProduct(id) {
        Swal.fire({
            title: 'ნამდვილად გსურთ შეკვეთის პროდუქციის წაშლა?',
            text: "",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'დიახ!',
            cancelButtonText: 'არა!',
            preConfirm: function () {
                return new Promise(function (resolve) {
                    $('.swal2-confirm').html('<i class="fa fa-spinner fa-spin mr-1"></i>');
                    $.ajax({
                        url: "{{ route('admin.orders.delete.order.product') }}",
                        type: "POST",
                        dataType: "JSON",
                        data: {
                            '_token': '{{ csrf_token() }}',
                            'id': id
                        },
                    })
                        .done(function (response) {
                            if (response.status === 1) {
                                Swal.fire({
                                    title: 'წარმატებული!',
                                    text: "პროდუქცია წარმატებით წაიშალა",
                                    icon: 'success',
                                    showCancelButton: false
                                }).then((result) => {
                                    if (result.value) {
                                        location.reload()
                                    }
                                })
                            } else {
                                Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით', 'error');
                            }
                        })
                        .fail(function () {
                            Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით', 'error');
                        });
                });
            },
            allowOutsideClick: true
        });
    }

    $(document.body).on('click', '.edit-order-detail', function () {
        $('#modal_form_detail').modal('show');
        $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
        let id = $(this).data('id');
        $.ajax({
            url: "{{ route('admin.orders.edit.order.product.render') }}",
            method: "POST",
            data: {
                _token: '{{ csrf_token() }}',
                'id': id,
                'order_id': '{{ $order->id }}'
            },
            success: function (msg) {
                if (msg.status == 0) {
                    $('.htmlDisplay').html(msg.html);
                }else if(msg.status == 2){
                    $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                }
                else {
                    $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> შეკვეთაზე ინფორმაცია ვერ მოიძებნა!</h3>');
                }
            },
            error: function () {
                alert('შეცდომა, გაიმეორეთ მოქმედება.');
            }
        })
    })

    $(document.body).on('click', '.save-detail-data', function(){
        var form = $('#form')[0];
        var formData = new FormData(form);
        $.ajax({
            url: '{{ route('admin.orders.save.detail.data') }}',
            type: 'POST',
            data: formData,
            success: function (data)
            {
                if (data.status == 1){
                    Swal.fire('@lang('successful')!','@lang('file_uploaded_successfully')','success');
                    reload()
                    $('#modal_form_detail').modal('hide');
                }
            },
            cache: false,
            contentType: false,
            processData: false
        });
    });
    
    $(document.body).on('click', '.save-order-product', function(){
        var form = $('#form')[0];
        var formData = new FormData(form);
        $.ajax({
            url: '{{ route('admin.orders.save.order.product') }}',
            type: 'POST',
            data: formData,
            success: function (data)
            {
                if (data.status == 1){
                    Swal.fire({
                        title: 'წარმატებული!',
                        text: "შეკვეთის პროდუქტი წარმატებით განახლდა!",
                        icon: 'success',
                        showCancelButton: false
                    }).then((result) => {
                        if (result.value) {
                            location.reload()
                        }
                    })
                }
            },
            cache: false,
            contentType: false,
            processData: false
        });
    });
    </script>
    <script>
    document.addEventListener('DOMContentLoaded', function () {

const filter = document.getElementById('mobileFilter');

if (!filter) return;

const offsetTop = filter.offsetTop;

// create placeholder (prevents jump)
const placeholder = document.createElement('div');
placeholder.classList.add('filter-placeholder');

window.addEventListener('scroll', function () {

    if (window.scrollY >= offsetTop) {

        if (!filter.classList.contains('is-fixed')) {
            filter.classList.add('is-fixed');
            filter.parentNode.insertBefore(placeholder, filter);
        }

    } else {

        if (filter.classList.contains('is-fixed')) {
            filter.classList.remove('is-fixed');
            if (placeholder.parentNode) {
                placeholder.parentNode.removeChild(placeholder);
            }
        }

    }

});

});

</script>
<script>
function clearFilter() {
    localStorage.removeItem('filterInputValue');

    // clear input visually
    $('#filterInput').val('');

    // reset table
    $('#orderTable tbody tr').show();
}


$(document).on('click', '.preview-img', function () {
    let src = $(this).attr('src');

    $('#modalImg').attr('src', src);

    // 🔥 IMPORTANT → enable flex for centering
    $('#imgModal').css('display', 'flex').hide().fadeIn();
});

// ❌ close button
$('#closeImgModal').on('click', function () {
    $('#imgModal').fadeOut();
});

// ❌ close on background click
$('#imgModal').on('click', function (e) {
    if (e.target.id === 'imgModal') {
        $(this).fadeOut();
    }
});
</script>
<script>

let scanner;

$('#scanBarcodeBtn').on('click', function () {

    $('#scannerModal').show();

    scanner = new Html5Qrcode("scanner");

    scanner.start(
        { facingMode: "environment" },
        {
            fps: 10,
            qrbox: 250
        },
        (decodedText) => {
            console.log("SCAN:", decodedText);

            $('#filterInput').val(decodedText).trigger('keyup');

            stopScanner();
        }
    );
});

function stopScanner() {
    $('#scannerModal').hide();

    if (scanner) {
        scanner.stop().then(() => {
            scanner.clear();
        });
    }
}

$('#filterInput').on('keypress', function(e){
    if (e.which === 13) {
        $(this).trigger('keyup');
    }
});

$(document).ready(function(){
    $('#filterInput').focus();
});
</script>
@endpush