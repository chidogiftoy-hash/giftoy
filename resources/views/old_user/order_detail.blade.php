@extends('website.layouts.app')
@section('metatags')
<title>შეკვეთის დეტალები</title>
@endsection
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

                                <li class="breadcrumb-item active" aria-current="page">შეკვეთის ნომერი</li>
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
                        <!-- order page -->

<!-- card -->
<div class=" h-100 ">
                        <div class=" p-6">
                           <div class="d-md-flex justify-content-between">
                              <div class="d-flex align-items-center mb-2 mb-md-0">
                                 <h2 class="mb-0">შეკვეთის ნომერი: {{ $order->order_number }}</h2>&nbsp;&nbsp;{!! $order->order_status !!}
                              </div>
                             
                              <div class="d-md-flex">
                                 
                                 
                                 <div class="ms-md-3">
                                    <a href="{{ route('user.orders.invoice',$order->id) }}" target="_blank" class="btn btn-primary">ინვოისის გადმოწერა</a>
                                  
                                 </div>
                              </div>
                           </div>
                           <div class="mt-8">
                              <div class="row">
                                 @if($order->order_type == 1)
                                 @php
                                    $shipping_address = json_decode($order->shipping_address);
                                 @endphp
                                 <div class="col-lg-4 col-md-4 col-12">
                                    <div class="mb-6">
                                       <h6>მყიდველის ინფორმაცია</h6>
                                       <p class="mb-1 lh-lg">
                                        {{$shipping_address->firstname}} {{$shipping_address->lastname}}
                                          <br />
                                          მეილი
                                          <br />
                                         ტელეფონი
                                       </p>
                                     
                                    </div>
                                 </div>
                               
                                 <div class="col-lg-4 col-md-4 col-12">
                                    <div class="mb-6">
                                       <h6>მიწოდების დეტალები</h6>
                                       <p class="mb-1 lh-lg">
                                       {{$shipping_address->address}}
                                          <br />
                                          {{\App\Models\City::findOrFail($shipping_address->city)->city_ka}}
                                          <br />
                                          {{ $order->formatted_order_type }}
                                     
                                       </p>
                                    </div>
                                 </div>
                                 @endif
                                 <div class="col-lg-4 col-md-4 col-12">
                                    <div class="mb-6">
                                       <h6>შეკვეთის დეტალები</h6>
                                       <p class="mb-1 lh-lg">
                                          შეკვეთის ID:
                                          <span class="text-dark">{{ $order->order_number }}</span>
                                          <br />
                                          შეკვეთის თარიღი:
                                          <span class="text-dark">{{ $order->formatted_order_date }}</span>
                                          <br />
                                          სულ თანხა:
                                          <span class="text-dark">{{ number_format($order->order_details->sum('total_price') + $order->shipping_charge,2) }} ₾</span>
                                          @if($order->tracking_code && $order->order_type == 1)
                                          <br />
                                            გზავნილის ნომერი:
                                            <span class="text-dark"> {{ $order->tracking_code }} <a class="delivery_detail" style="cursor:pointer;font-size:21px" data-id="{{ $order->tracking_code }}">ამანათის სტატუსი</a> <br> ამანათის შესახებ ინფორმაციასთან დაკავშირებით მიმართეთ საკურიერო კომპანიას <a href="tel:+995322112007"> 0322 11 20 07 </a></span>
                                            @endif
                                          
                                       </p>
                                    </div>
                                 </div>



                                 
                              </div>
                           </div>
                        </div>
                        <div class="row">
                           <div class="col-12">
                              <div class="table-responsive">
                                
                                 <table class="table mb-0 text-nowrap table-centered">
                                  
                                    <thead class="bg-light">
                                       <tr>
                                       <th class="text-center">პროდუქტი</th>
                                       

                                        <th class="text-center">ფასი</th>
                                        <th class="text-center">რაოდენობა</th>
                                        <th class="text-center">სულ თანხა</th>
                                       </tr>
                                    </thead>
                                   
                                    <tbody>
                                    @foreach($order['order_details'] as $detail)
                                       <tr>
                                          <td class="text-center">
                                             <a href="{{ route('product.detail',['id' => $detail->product->id,'slug' => $detail->product->slug]) }}" class="text-inherit">
                                                <div class="d-flex align-items-center">
                                                   @if($detail->product->img)
                                                      <div>
                                                         <img src="{{ $detail->product->get_image }}" alt="" class="icon-shape icon-lg" />
                                                      </div>
                                                   @endif
                                                   <div class="ms-lg-4 mt-2 mt-lg-0">
                                                      <h5 class="mb-0 h6">{{ $detail->product->title }}</h5>
                                                   </div>
                                                </div>
                                             </a>
                                          </td>
                                          <td class="text-center"><span class="text-body">{{ number_format($detail->base_price,2) }} ₾</span></td>
                                          <td class="text-center">{{ $detail->quantity }}</td>
                                          <td class="text-center">{{ number_format($detail->total_price,2) }} ₾</td>
                                       </tr>
                                       @endforeach
                                      
                                      
                                      
                                       @if($order->shipping_charge)
                                       <tr>
                                          <td class="border-bottom-0 pb-0"></td>
                                          <td class="border-bottom-0 pb-0"></td>
                                          <td colspan="1" class="fw-medium text-dark">
                                            
                                             მიწოდების თანხა
                                          </td>
                                          <td class="fw-medium text-dark">
                                             <!-- text -->
                                             @if($order->shipping_charge)
                                                {{ number_format($order->shipping_charge,2) }} ₾
                                            @endif
                                          </td>
                                       </tr>
                                       @endif
                                       <tr>
                                          <td></td>
                                          <td></td>
                                          <td colspan="1" class="fw-semibold text-dark">
                                            
                                             სულ თანხა
                                          </td>
                                          <td class="fw-semibold text-dark">
                                       
                                             {{ number_format($order->order_details->sum('total_price') + $order->shipping_charge,2) }} ₾
                                          </td>
                                       </tr>
                                    </tbody>
                                 </table>
                              </div>
                           </div>
                        </div>
                        <div class="card-body p-6">
                           <div class="row">
                              <div class="col-md-6 mb-4 mb-lg-0">
                                 <h6>გადახდის მეთოდი</h6>
                                 @if($order->payment_method == 1)
                                 <span>ადგილზე გადახდა</span>
                                 @elseif($order->card_payment_method == 'paid_cod')
                                 <span>კურიერთან გადახდა</span>
                                 @else
                                 <span>ონლაინ გადახდა</span>
                                 @endif
                              </div>
                             
                           </div>
                        </div>
                     </div>

                        <!-- ... order page -->
                    </div>
                </div>
            </div>
            </div>
        </section>
    </main>
<div class="modal fade" id="modal_form_detail" tabindex="-1" role="dialog"
     aria-labelledby="exampleStandardModalLabel"
     data-bs-backdrop="static"
     aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modal_title">შეკვეთის დეტალები</h5>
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
@endsection
@push('js')
<script>
$(document.body).on('click', '.delivery_detail', function () {
    var tracking = $(this).data('id');
    $('#modal_form_detail').modal('show'); // show bootstrap modal when complete loaded
    $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
    $("#ModalTaskLabel").html('');
    $('#SaveProfile').hide();
    $.ajax({
        url: "{{ route('user.orders.delivery.detail') }}",
        method: "POST",
        data: {
            '_token': '{{ csrf_token() }}',
            'tracking': tracking
        },
        success: function (msg) {
            if (msg.status == 0) {
                $('.htmlDisplay').html(msg.html);
            }else if(msg.status == 2){
                $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
            }
            else {
                $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> ამანათზე ინფორმაცია ვერ მოიძებნა!</h3>');
            }
        },
        error: function () {
            alert('შეცდომა, გაიმეორეთ მოქმედება.');
        }
    })
    $('#ModalTask').modal({backdrop: 'static'});
})
</script>
@endpush