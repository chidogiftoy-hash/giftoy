@foreach($carts as $cart)
    <li class="list-group-item py-3 ps-0 " style="border: 0;border-bottom: 1px solid #efefef;">

        <div class="row align-items-center">
            <div class="col-6 col-md-6 col-lg-7">
                <div class="d-flex">
                    <img src="{{ $cart->product->get_image }}" alt="" class="icon-shape icon-xxl" />
                    <div class="ms-3">

                        <a href="{{ route('product.detail',$cart->product->id) }}" class="text-inherit">
                            <h6 class="mb-0">{{ $cart->product->title }}</h6>
                        </a>
                        <span><small class="text-muted">{{ $cart->product->price }} ₾ </small></span>

                        <div class="mt-2 small lh-1">
                            <a href="javascript:void()" data-id="{{ $cart->id }}" class="text-decoration-none text-inherit remove-cart">
                                       <span class="me-1 align-text-bottom">
                                          <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              width="14"
                                              height="14"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              stroke="currentColor"
                                              stroke-width="2"
                                              stroke-linecap="round"
                                              stroke-linejoin="round"
                                              class="feather feather-trash-2 text-success">
                                             <polyline points="3 6 5 6 21 6"></polyline>
                                             <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                             <line x1="10" y1="11" x2="10" y2="17"></line>
                                             <line x1="14" y1="11" x2="14" y2="17"></line>
                                          </svg>
                                       </span>
                                <span class="text-muted">წაშლა</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <div class="col-4 col-md-3 col-lg-3">

              
            </div>

            <div class="col-2 text-lg-end text-start text-md-end col-md-2">
            @if($cart->product->is_hot_offer == 1)
                <span class="fw-bold">{{ number_format($cart->quantity * $cart->product->sale_price,2) }} ₾</span>
                @else

                <span class="fw-bold">{{ number_format($cart->quantity * $cart->product->sale_price,2) }} ₾</span>
                    @if($cart->product->sale_price < $cart->product->price)
                    <span class="text-decoration-line-through text-muted"
                        style="text-align:right;margin-left:20%;">{{ $cart->product->price }}₾</span>
                        @endif
                @endif
            </div>
        </div>
    </li>
@endforeach
