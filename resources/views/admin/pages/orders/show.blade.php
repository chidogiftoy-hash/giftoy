@extends('admin.layouts.app')

@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">შეკვეთის დეტალები</h4>

                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-body">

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
{{--                                <form action="{{ route('admin.blogs.update',$blog->id) }}" method="POST" enctype="multipart/form-data">--}}

                                    <div class="mb-3 row">
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">დასახელება</label>
                                        <div class="col-md-10">
                                            <input class="form-control" type="text" value="{{ $order->order_number }}"
                                                   name="title" id="example-text-input">
                                        </div>
                                    </div>
                                    @php
                                    $shipping_address = json_decode($order->shipping_address);
                                @endphp

                                <div class="row">
                                 <div class="col-lg-4 col-md-4 col-12">
                                    <div class="mb-6">
                                       <h6>მყიდველის ინფორმაცია</h6>
                                       <p class="mb-1 lh-lg">
                                        <strong> სახელი გვარი </strong>
                                       <span class="text-dark">   {{$shipping_address->firstname}} {{$shipping_address->lastname}}</span>
                                     
                                          <br />
                                          <strong> მეილი </strong> {{ $order->user->email }} 
                                          <br />
                                          <strong> ტელეფონი </strong> @if($order->order_type == 1) {{$shipping_address->mobile}} @else {{ $order->user->tel }} @endif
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
                                          {{\App\Models\City::findOrFail($shipping_address->city)->city_ka}}
                                          <br />
                                          {{ $order->formatted_order_type }}

                                         @if($order->order_type == 1 && $order->admin_id && $order->admin_stock_id)
                                         <br><br><span style='color:green'>ამზადებს საწყობი:</span> <br><br> {{ $order->admin->full_name.' - '.$order->admin_stock->title ?? '' }}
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
                                          <span class="text-dark">{{ $order->formatted_date }}</span>
                                          <br />
                                          <strong> სულ თანხა:</strong> 
                                          <span class="text-dark">{{ number_format($order->order_details->sum('total_price') + $order->shipping_charge,2) }} ₾</span>
                                          <br />
                                          <strong> გადახდის სტატუსი:</strong> 
                                          <span class="{{ $order->formatted_payment_status_color }}">{{ $order->formatted_payment_status }}</span>
                                       </p>
                                    </div>
                                    
                                 </div>
                                 
                                 
                                 </div>
                                    <table class="table">
                                        <tr>
                                            <th>დასახელება</th>
                                            <th>ერთ. ფასი</th>
                                            <th>რაოდენობა</th>
                                            <th>ჯამური ფასი</th>
                                        </tr>
                                        @foreach($order['order_details'] as $detail)
                                        <tr>
                                            <td>{{ $detail->product->title }}</td>
                                            <td>{{ $detail->base_price }}</td>
                                            <td>{{ $detail->quantity }}</td>
                                            <td>{{ $detail->total_price }}</td>
                                        </tr>
                                        @endforeach
                                    </table>



{{--                                </form>--}}
                            </div>

                        </div>
                    </div>
                </div> <!-- end col -->
            </div> <!-- end row -->
        </div> <!-- container-fluid -->
    </div>

@endsection
@push('js')
    <script src="https://cdn.ckeditor.com/4.14.0/full/ckeditor.js"></script>
    <script type="text/javascript">
        CKEDITOR.replace('text', {
            language: 'en',
            toolbarGroups: [
                {name: 'document', groups: ['mode', 'document', 'doctools']},
                {name: 'clipboard', groups: ['clipboard', 'undo']},
                {name: 'editing', groups: ['find', 'selection', 'spellchecker', 'editing']},
                {name: 'forms', groups: ['forms']},
                '/',
                {name: 'basicstyles', groups: ['basicstyles', 'cleanup']},
                {name: 'paragraph', groups: ['list', 'indent', 'blocks', 'align', 'bidi', 'paragraph']},
                {name: 'links', groups: ['links']},
                {name: 'insert', groups: ['insert']},
                '/',
                {name: 'styles', groups: ['styles']},
                {name: 'colors', groups: ['colors']},
                {name: 'tools', groups: ['tools']},
                {name: 'others', groups: ['others']},
                {name: 'about', groups: ['about']}
            ],
            removeButtons: 'Source,Save,Form,Checkbox,Radio,TextField,Textarea,Select,Button,ImageButton,HiddenField,Image,Flash,Iframe,About',
        })
    </script>
@endpush
