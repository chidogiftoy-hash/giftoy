@extends('website.layouts.app')

@section('content')

    <style>

        td {
            padding: 10px 10px 10px 0px !important;
        }

        div.zoom img {
            height: 220px;
            object-fit: contain;
        }
    </style>

    <main>

        <div class="mt-4">
            <div class="container">

                <div class="row mrg-btn">

                    <div class="col-12">

                        <nav aria-label="breadcrumb">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                                <li class="breadcrumb-item active" aria-current="page">პირადი ინფორმაცია</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>

        <section style="padding-bottom:50px;">
            <div class="container">

                <div class="row">

                    <div class="col-12">
                        <div class="d-flex justify-content-between align-items-center d-md-none py-4">

                            <h3 class="fs-5 mb-0">ჩემი შეკვეთები</h3>

                            <button
                                class="btn btn-outline-gray-400 text-muted d-md-none btn-icon btn-sm ms-3"
                                type="button"
                                data-bs-toggle="offcanvas"
                                data-bs-target="#offcanvasAccount"
                                aria-controls="offcanvasAccount">
                                <i class="bi bi-text-indent-left fs-3"></i>
                            </button>
                        </div>
                    </div>

                    <div class="col-lg-3 col-md-4 col-12 border-end d-none d-md-block">
                        <div class="pe-lg-10">

                            @include('user.general.sidebar')
                        </div>
                    </div>
                    <div class="col-lg-9 col-md-8 col-12">
                        <div class="py-6 p-md-6 ">

                            <h2 class="mb-6">ჩემი შეკვეთები  </h2>

                            <div class="table-responsive-xxl border-0">

                                <table class="table mb-0 text-nowrap table-centered">

                                    <thead class="bg-light">
                                    <tr>
                                        <th>შეკვეთის ნომერი</th>
                                        <th>თარიღი</th>

                                        <th>სტატუსი</th>
                                        <th>ტრანსპორტირება</th>
                                        <th>თანხა</th>
                                        <th>გადახდა</th>
                                        <th>ქმედება</th>
                                    </tr>
                                    </thead>
                                    <tbody>


                                    @foreach($orders as $order)

                                        <tr>
                                            {{--
                                            <td class="align-middle border-top-0 w-0">
                                                <a href="#"><img src="/assets/images/products/1.png" alt=""
                                                                 class="icon-shape icon-xl"/></a>
                                            </td>

                                            <td class="align-middle border-top-0">
                                                <a href="#" class="fw-semibold text-inherit">
                                                    <h6 class="mb-0">სახატავი ნაკრები</h6>
                                                </a>
                                                <span><small class="text-muted">გორგილაძის ფილიალი</small></span>
                                            </td>
                                            --}}
                                            <td class="text-center border-top-0">
                                                <a href="{{ route('user.orders.show',$order->id) }}" class="text-inherit"> {{ $order->order_number }}</a>
                                            </td>
                                            <td class="text-center border-top-0">{{ $order->formatted_order_date }}</td>

                                            <td class="text-center border-top-0">
                                                {!!  $order->order_status !!}
                                            </td>

                                            <td class="text-center border-top-0">
                                                {{ $order->formatted_order_type }}
                                            </td>



                                            <td class="text-center border-top-0"
                                                style="color:red;">{{ $order['order_details']->sum('total_price') + $order->shipping_charge }} ₾
                                            </td>
                                            <td class="text-center border-top-0">
                                                @if($order->payment_status == 2 || ($order->payment_status == 1 && $order->order_type == 3))
                                                <span class="{{ $order->formatted_payment_status_color }}">{{  $order->formatted_payment_status }}</span>
                                                @else
                                                <a href="{{ route('user.orders.pay',$order->id) }}" class="{{ $order->formatted_payment_status_color }}">{{  $order->formatted_payment_status }}</a>
                                                @endif
                                            </td>
                                            <td class="text-muted text-center border-top-0">
                                                <a href="{{ route('user.orders.show',$order->id) }}"
                                                   class="text-inherit" data-bs-toggle="tooltip" data-bs-placement="top"
                                                   data-bs-title="სრულად ნახვა"><i
                                                        class="feather-icon icon-eye"></i></a>

                                                @if($order->payment_status == 1)
                                                <a href="javascript:void(0)"
                                                    onclick="deleteOrder({{ $order->id }})"
                                                   class="text-inherit" data-bs-toggle="tooltip" data-bs-placement="top"
                                                   data-bs-title="წაშლა"><i
                                                        class="feather-icon icon-trash"></i></a>
                                                @endif
                                            </td>
                                        </tr>

                                    @endforeach


                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

@endsection
@push('js')
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

<script>
function deleteOrder(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ შეკვეთის წაშლა?',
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
                            url: "{{ route('user.orders.delete.order') }}",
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
                                        text: "შეკვეთა წარმატებით წაიშალა",
                                        icon: 'success',
                                        showCancelButton: false
                                    }).then((result) => {
                                        if (result.value) {
                                            location.reload()
                                        }
                                    })
                                }else if(response.status == 2){
                                    Swal.fire('წაშლა შეუძლებელია!', 'შეკვეთაზე თანხა უკვე გადახდილია!', 'error');
                                } 
                                else {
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
</script>
@endpush