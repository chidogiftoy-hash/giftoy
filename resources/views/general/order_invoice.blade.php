<!DOCTYPE html>
<html xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" lang="en">
    <body style="font-family:Arial Unicode MS, Helvetica , Sans-Serif;">
        <table style="table-layout: fixed; width: 100%;">
            <tbody>
                <tr>
                    <td class="">
                        <div>
                            <img src="https://giftoy.ge/assets/images/logo.png" alt="Top Auto Parts" style="max-width: 30%;">
                        </div>
                    </td>
                    <td width="15%">
                        
                    </td>
                    <td>    
                        <table class="tbl-padded">
                            <caption style=" text-align: left; font-size: 29px;">
                                <strong>
                                    ინვოისი
                                </strong>
                            </caption> 
                            <tbody>
                                <tr>
                                    <td style="padding:5px;">
                                        <strong >ინვოისის No.</strong>
                                    </td>
                                    <td style="padding:5px;">
                                        <div>
                                        {{ $order->order_number }}
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:5px;">
                                        <strong >თარიღი</strong>                            
                                    </td>
                                    <td style="padding:5px;">
                                        {{ $order->formatted_order_date }}
                                    </td>
                                </tr>
                                <!---
                                <tr>
                                    <td style="padding:5px;">
                                        <strong >გადახდის ვადა</strong>                            
                                    </td>
                                    <td style="padding:5px;">
                                        {{ $order->formatted_date }}
                                    </td>
                                </tr>
                                ---->

                                @if($type == 1)
                                <tr>
                                    <td style="padding:5px;">
                                        <strong >გადახდის ტიპი</strong>                                
                                    </td>
                                    <td style="padding:5px;">
                                        {{ $order->formatted_payment_status }} / @if($order->payment_method == 1)
                                 <span>ადგილზე გადახდა</span>
                                 @else
                                 <span>ონლაინ გადახდა</span>
                                 @endif
                                    </td>
                                </tr>
                                @endif
                            </tbody>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>
        @php
                                    $shipping_address = json_decode($order->shipping_address);
                                 @endphp
        <div style="padding-top: 1cm; padding-bottom: 1cm;">
            <table style="table-layout: fixed; width: 100%;">
                <tbody>
                    <tr>
                    @if($type == 1)
                        <td>
                            <div style="padding-bottom: 10px;">
                                <strong style="">კომპანია</strong>
                            </div>                                                                                           
                            <div>
                            შპს გიფთოი <br>
                            საიდენტიფიკაციო კოდი: 446983417<br>
                            ტელ: +995 577 11 75 11 <br>
                            ელ. ფოსტა: info@giftoy.ge<br />
                            ვებ-გვერდი: www.giftoy.ge
                            </div>
                        </td>
                        
                        <td width="15%">
                            
                        </td>
                        @endif
                        <td>
                            <div style="padding-bottom: 10px;">
                                <strong style="">@if($type == 1) მყიდველი @else შემკვეთი @endif</strong>
                            </div>
                            <div>
                                {{ $order->user->full_name }} <br>
                                @if($order->user->hasRole('თანამშრომელი')) {{ $order->user->stock->title ?? '' }} <br> @endif
                                @if($order->user->hasRole('საბითუმო') && $order->user->company_name && $order->user->identification_code) {{ $order->user->company_name }} <br> {{ $order->user->identification_code }} <br> @endif
                                {{$order->user->tel}}<br>
                                @if($order->order_type == 1) {{$shipping_address->address}} , {{\App\Models\City::findOrFail($shipping_address->city)->city_ka}} <br>@endif
                                @if($type == 1){{ $order->formatted_order_type }}@endif
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
       
        <div>
            <table style="table-layout: fixed; width: 100%;">
                <thead>
                    <tr>
                        <th  width="40%" align="left" style="border-top: 1px solid #eee; padding: 5px;">
                            დასახელება
                        </th>
                        <th align="center" style="border-top: 1px solid #eee; padding: 5px;">
                          კოდი
                        </th>
                        @if($type == 2)
                        <th align="center" style="border-top: 1px solid #eee; padding: 5px;">
                            რ-ბა
                        </th>
                        @endif
                        <th align="center" style="border-top: 1px solid #eee; padding: 5px;">
                            ფასი
                        </th>
                        @if($type == 2)
                        <th align="center" style="border-top: 1px solid #eee; padding: 5px;">
                            ც. საწყობი
                        </th>
                        
                        <th align="center" style="border-top: 1px solid #eee; padding: 5px;">
                            &nbsp;
                        </th>
                        @endif
                        @if($type != 2)
                        <th align="right" style="border-top: 1px solid #eee; padding: 5px;">
                            თანხა
                        </th>
                        @endif
                    </tr>
                </thead>
                <tbody>

                @foreach($order->order_details()->get()->sortBy('product.barcode') as $detail)
                                      
                                
                                      
                    <tr>
                        <td style="border-top: 1px solid #eee; padding: 5px;">
                        @if($detail->product->img)<img style="width:50px" src="{{ $detail->product->get_image }}"> @endif{{ $detail->product->title }}
                        </td>
                        <td align="center" style="border-top: 1px solid #eee; padding: 5px;">
                        {{ $detail->product->barcode }}
                        </td>
                        @if($type == 2)
                        <td align="center" style="border-top: 1px solid #eee; padding: 5px;">
                        {{ $detail->quantity }} <span style="font-size:23px">□<span>
                        </td>
                        @endif
                        <td align="center" style="border-top: 1px solid #eee; padding: 5px;">
                        @if($type == 1){{ $detail->quantity }} x @endif {{ number_format($detail->base_price,2) }} @if($type == 1) GEL @endif
                        </td>
                        @if($type == 2)
                        <td align="center" style="border-top: 1px solid #eee; padding: 5px;">
                        {{ $detail->product->product_stocks()->where('stock_id',693079)->sum('quantity') }}
                        </td>
                        
                        
                        <td align="center" style="border-top: 1px solid #eee; padding: 5px; font-size:23px">
                        □
                        </td>
                        @endif
                        @if($type != 2)
                            <td align="right" style="border-top: 1px solid #eee; padding: 5px;">
                            {{ number_format($detail->total_price,2) }} GEL
                            </td>
                        @endif
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>

        <div style="border-top: 1px solid #eee;">
            <table style="table-layout: fixed; width: 100%; border-collapse: collapse;">
                <tbody>

                @if($order->shipping_charge)

                <tr>
                        <td align="right" style="padding: 5px;">
                        მიწოდების თანხა
                        </td>
                        <td align="right" width="20%" style="padding: 5px;">
                        @if($order->shipping_charge)
                                                {{ number_format($order->shipping_charge,2) }} GEL
                                            @endif
                        </td>
                    </tr>
                                       
                                       @endif

                                       @if($type == 1)
                    <tr>
                        <td align="right" style="border-top: 2px solid #eee; padding: 8px;">
                            <span style="font-size: 16pt;">
                            სულ თანხა        
                            </span>
                        </td>
                        <td align="right" width="20%" style="border-top: 2px solid #eee; padding: 8px;">
                            <strong style="font-size: 16pt;">
                            {{ number_format($order->order_details->sum('total_price') + $order->shipping_charge,2) }} GEL
                            </strong>
                        </td>
                    </tr>
                    @endif
                </tbody>
            </table>
        </div>
        @if($type == 1)
        <div>
        
            <div style="padding-top:1cm; padding-bottom: 1cm;">
                <div>
                    <strong>საბანკო რეკვიზიტები</strong>
                </div>
                	
                <p style="font-size: 10pt; line-height: 14pt;">
                მიმღები:			შპს გიფთოი 
                </p>
                <p style="font-size: 10pt; line-height: 14pt;">
                ბანკის დასახელება:			საქართველოს ბანკი	
                </p>
                <p style="font-size: 10pt; line-height: 14pt;">
                ბანკის კოდი:			BAGAGE22	
                </p>
                <p style="font-size: 10pt; line-height: 14pt;">
                ანგარიშის ნომერი:			GE02BG0000000540105698	
                </p>
            </div>
        </div>
        @endif
</body>

</html>


                                      
                                      
                                    

                                