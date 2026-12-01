@extends('admin.layouts.app')


@section('content')

<div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">თანამშრომლის შეფასებები</h4>


                    </div>
                </div>
            </div>


            <div class="row">
                            <div class="col-xl-3">
                                <div class="card">
                                    <div class="card-body">
                                        <h5 class="fw-semibold">თანამშრომელი</h5>

                                        <div class="table-responsive">
                                            <table class="table">
                                                <tbody>
                                                    <tr>
                                                        <th scope="col">სახელი, გვარი:</th>
                                                        <td scope="col"> {{ $user->full_name }}</td>
                                                    </tr>
                                                    <tr>
                                                        <th scope="col">საწყობი:</th>
                                                        <td scope="col"> {{ $user->stock->address }}</td>
                                                    </tr>
                                                    <tr>
                                                        <th scope="row">ელ.ფოსტა:</th>
                                                        <td> {{ $user->email }}</td>
                                                    </tr>
                                                    <tr>
                                                        <th scope="row">მობილური:</th>
                                                        <td> {{ $user->tel }}</td>
                                                    </tr>
                                                    <tr>
                                                        <th scope="row">პირადი ნომერი:</th>
                                                        <td> {{ $user->personal_num }}</td>
                                                    </tr>
                                                    <tr>
                                                        <th scope="row">შეფასების პროცენტი:</th>
                                                        <td> {{ $user->getRatingStatistics()['percentage'] }}% / 100%</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                     
                                    </div>
                                </div>

                            
                            </div>


                            <div class="col-xl-9">


                                <div class="card">
                                @php
                                if(!currentUser()->hasRole('ადმინისტრატორი')){

                                    $pools = $user->polls()
    ->with(['poll_questions.question','order'])
    ->withSum('poll_questions','rating')
    ->whereDate('created_at','!=',date('Y-m-d'))
    ->get()
    ->filter(function($pool){
        return $pool->poll_questions_sum_rating >= 20 || $pool->show_on_employee == 1;
    })
    ->sortByDesc('created_at');

                                    }
        // მცირე რეფერენს-მასივი UI სთვის
        $labels = ['cancel'=>'გაუქმებული','pending'=>'მიმდინარე მოკვლევა','done'=>'შესრულებული','completed'=>'დასრულებული','show_user'=>'შეფასება გამოჩნდა თანამშრომელთან'];
        $badge  = ['pending'=>'bg-warning','done'=>'bg-info','preparing'=>'bg-info','show_user'=>'bg-success','completed'=>'bg-success','cancel'=>'bg-danger'];
@endphp
                                @foreach($pools as $pool)
<div class="card-body border-bottom">
    <div class="d-flex">
        <img src="assets/images/companies/wechat.svg" alt="" height="50">

        <div class="flex-grow-1 ms-3">

            @if(!currentUser()->hasRole('თანამშრომელი'))
                <h5 class="fw-semibold">
                    შეფასების ნომერი: {{ $pool->order->order_number }}
                    - შეკვეთის თარიღი: {{ $pool->order->formatted_order_date }}
                </h5>
                <h5 class="fw-semibold">
                    შეფასების თარიღი: {{ $pool->created_at->format('d.m.Y H:i') }}
                </h5>
            
            <div class="d-flex align-items-center mb-4">
                <span class="me-2">სტატუსი:</span>

                {{-- აქტუალური ბეჯი --}}
                <span id="status-badge"
                    class="badge {{ $badge[$pool->status] }} me-3">
                    {{ $labels[$pool->status] }}
                </span>
                
                {{-- პატარა select ‑ შეცვლისთვის --}}
                
                @php
                    $isEmployee = currentUser()->hasRole('თანამშრომელი');
                    $isAdmin = currentUser()->hasRole('ადმინისტრატორი');
                    $isShowUserStatus = $pool->status === 'show_user';
                @endphp

                <select id="status-select"
                        class="form-select form-select-sm w-auto"
                        data-url="{{ route('admin.users.poll.confirm',$pool->id) }}"
                        @if($isEmployee && $isShowUserStatus) disabled @endif
                >
                    @foreach($labels as $value => $text)
                        @if($value != 'completed' && $value != 'show_user' || $isAdmin)
                            <option value="{{ $value }}" @selected($pool->status == $value)>
                                {{ $text }}
                            </option>
                        @endif
                    @endforeach
                </select>
                {{-- კომენტარის შესატან textarea --}}
                <input type="text" id="status-comment" 
                    class="form-control form-control-sm w-auto me-2" 
                    placeholder="კომენტარი..." 
                    value=""
                >

                {{-- შენახვის ღილაკი --}}
                <button type="button" id="save-comment" class="btn btn-sm btn-primary">
                    შენახვა
                </button>
            </div>
            <hr />

<div class="card-body" id="chat-box">
                                            @foreach($pool->poll_comments->reverse() as $msg)
                                                <div class="mb-3">
                                                    <small class="text-muted">
                                                        <strong>{{ $msg->user->full_name }}@if(currentUser()->hasRole('ადმინისტრატორი')), {{ $msg->user->tel }}, {{ $msg->user->stock?->address }}@endif</strong>,
                                                        {{ $msg->created_at->format('H:i d.m.Y') }}
                                                    </small>
                                                    <p class="mb-0">{{ $msg->message }}</p>
                                                    @if($msg->image)
                                                        <a href="{{ asset('storage/'.$msg->image) }}"
                                                        target="_blank"
                                                        class="d-inline-block mt-2">
                                                            <img src="{{ asset('storage/'.$msg->image) }}"
                                                                alt="attachment"
                                                                class="img-thumbnail"
                                                                style="max-width:120px;">
                                                        </a>
                                                    @endif
                                                </div>
                                            @endforeach
                                        </div>

          @endif
          <hr />
                @if(currentUser()->hasRole('ადმინისტრატორი'))


            <h5 class="fw-semibold">კომენტარი: {{ $pool->comment }}</h5>
                @endif
            @foreach($pool->poll_questions as $question)
                <ul class="list-unstyled hstack gap-2 mb-0">
                    <li>
                        <span class="text">შეფასება:</span>
                    </li>
                    <li>
                        <span class="text">{{ $question->rating }}</span>
                    </li>
                </ul>
            @endforeach
            

        </div>
    </div>
</div>
@endforeach


                                </div>
                            </div>
                        </div>

                 
</div>
    </div>
    <script>
$(function () {
    $('#status-select').on('change', function () {
        const $select = $(this);
        $.ajax({
            url:   $select.data('url'),
            type:  'POST',
            data:  {
                _method: 'PUT',
                _token:  '{{ csrf_token() }}',
                status:  $select.val()
            },
            success(res) {
                location.reload();
                // location.href = res.redirect_url;
                // badge ტექსტი + კლასი შევცვალოთ
                //$('#status-badge')
                  //  .text(res.label)
                    //.attr('class', 'badge ' + res.badge_class + ' me-3');
            },
            error() {
                alert('სტატუსის შეცვლა ვერ მოხერხდა');
                // შეცდომაზე ფორსად ძველი მნიშვნელობა დააბრუნე
                @if(!currentUser()->hasRole('თანამშრომელი') && $pools->count() > 0)
                $select.val('{{ $pool->status }}');
                @endif
            }
        });
    });
});
    </script>
    <script>
document.getElementById('save-comment').addEventListener('click', function() {
    const comment = document.getElementById('status-comment').value;
    @if(!currentUser()->hasRole('თანამშრომელი')  && $pools->count() > 0)
    const url = "{{ route('admin.users.poll.comment', $pool->id) }}";
@endif
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': '{{ csrf_token() }}'
        },
        body: JSON.stringify({ comment })
    })
    .then(res => res.json())
    .then(data => {
        if(data.success) {
            location.reload();
        } else {
            alert('შენახვა ვერ მოხერხდა.');
        }
    })
    .catch(err => console.error(err));
});
</script>
@endsection
