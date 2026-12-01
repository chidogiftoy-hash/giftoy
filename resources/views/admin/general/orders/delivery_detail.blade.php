<div class="card">
    <div class="card-body">
        <div class="row">
                                 <div class="col-lg-6 col-md-6 col-12">
                                    <div class="mb-6">
                                       <h6>გამგზავნის ინფორმაცია</h6>
                                       
                                       <p class="mb-1 lh-lg">
                                        <span class="mb-0"><strong>მისამართი:</strong> <span id="copy_name">{{ $deliveryData['sender']['address']['address'] }}</span> </span>
                                       </p>
                                       <p class="mb-1 lh-lg">
                                        <span class="mb-0"><strong>ტელ:</strong> <span id="copy_name">{{ $deliveryData['sender']['phone_number'] }}</span> </span>
                                       </p>
                                    </div>
                                 </div>
                                 <div class="col-lg-6 col-md-6 col-12">
                                    <div class="mb-6">
                                       <h6>მიმღების ინფორმაცია</h6>
                                       <p class="mb-1 lh-lg">
                                        <span class="mb-0"><strong>სახელი:</strong> <span id="copy_name">{{ $deliveryData['receiver']['receiver_name'] }}</span> </span>
                                       </p>
                                       <p class="mb-1 lh-lg">
                                        <span class="mb-0"><strong>მისამართი:</strong> <span id="copy_name">{{ $deliveryData['receiver']['address']['address'] }}</span> </span>
                                       </p>
                                       <p class="mb-1 lh-lg">
                                        <span class="mb-0"><strong>ტელ:</strong> <span id="copy_name">{{ $deliveryData['receiver']['phone_number'] }}</span> </span>
                                       </p>
                                    </div>
                                    
                                 </div>
        
        
        <br>
        <h4>ამანათის ისტორია</h4>
        <div class="table-responsive">
            <table class="table">
                <tr>
                    <th>თარიღი</th>
                    <th>სტატუსი</th>
                </tr>
                @foreach($deliveryData['statuses'] as $history)
                <tr>
                    <td>{{ Carbon\Carbon::parse($history['created_at'])->format('d.m.Y H:i') }}</td>
                    <td>{{ $history['status_text'] }}</td>
                </tr>
                @endforeach
            </table>

        </div>

    </div>

</div>