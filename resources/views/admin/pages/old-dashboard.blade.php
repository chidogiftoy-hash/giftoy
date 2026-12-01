@extends('admin.layouts.app')

@section('content')
    <div class="page-content">
        <div class="container-fluid">
            <div class="row">

                <div class="col-xl-8">
                    <div class="row">

                        <div class="col-lg-4">
                            <a href="{{ route('admin.products.index') }}">
                                <div class="card mini-stats-wid">
                                    <div class="card-body">

                                        <div class="d-flex flex-wrap">
                                            <div class="me-3">
                                                <p class="text-muted mb-2">პროდუქციები</p>
                                                <h5 class="mb-0">{{ $propertiesCount }}</h5>
                                            </div>

                                            <div class="avatar-sm ms-auto">
                                                <div
                                                    class="avatar-title bg-light rounded-circle text-primary font-size-20">
                                                    <i class="bx bxs-book-bookmark"></i>
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </a>
                        </div>
                        
                        <div class="col-xl-4">
                            <div class="card card-height-100">
                                <!-- end card header -->

                                <div class="card-body">
                                    @if ($message = Session::get('error'))
                                        <div class="alert alert-danger alert-dismissible fade show mb-xl-0" role="alert">
                                            <strong>{{ $message }}</strong>
                                            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                                        </div>
                                    @endif
                                    @if ($message = Session::get('success'))
                                        <div class="alert alert-success alert-block">
                                            <strong>{{ $message }}</strong>
                                            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                                        </div>
                                    @endif
                            
                                    
                                    <p>სამუშაო დაწყება/დასრულება ღილაკზე დაჭერით</p>
                                        @isset($todayMovement)
                                        @if($todayMovement && \Carbon\Carbon::parse($todayMovement)->diffInMinutes(\Carbon\Carbon::now()) > 5)
                                                <a class="btn btn-outline-danger waves-effect waves-light btn_action"
               href="javascript:void(0)" onclick="movementAction(2)">
                სამუშაოს დასრულება <i class="ri-arrow-right-line"></i>
            </a>
                                            @endif
                                        @else
                                            <a class="btn btn-outline-success waves-effect waves-light btn_action"
               href="javascript:void(0)" onclick="movementAction(1)">
                სამუშაოს დაწყება <i class="ri-arrow-right-line"></i>
            </a>
                                        @endisset
                                    <script>
							function movementAction(type) {
								let lbl = '';
								if(type == 1){
									lbl = 'ნამდვილად გსურთ სამუშაოს დაწყება?';
								}else{
									lbl = 'ნამდვილად გსურთ სამუშაოს დასრულება?'
								}
            Swal.fire({
                title: lbl,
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
                            url: "{{ route('admin.movement.action') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                            },
                        })
                            .done(function (response) {
                                if (response.status == 1) {
                                    Swal.fire('წარმატებული','მონაცემები წარმატებით შეინახა','success');
									$('.btn_action').hide();
                                }else if(response.status == 0){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    
                                } 
                                else {
                                    Swal.fire('შეცდომა!', response.msg, 'error');
                                }
                            })
                            .fail(function (xhr, status, error) {
    let message = 'Unknown error';

    if (xhr.responseJSON && xhr.responseJSON.message) {
        message = xhr.responseJSON.message;
    } else if (xhr.responseText) {
        message = xhr.responseText;
    } else {
        message = error;
    }

    console.log(xhr); // 🔥 VERY IMPORTANT for debugging

    Swal.fire('შეცდომა!', message, 'error');
});
                    });
                },
                allowOutsideClick: true
            });
        }
						</script>
                                </div>

                            </div> <!-- .card-->
                        </div>

                        
                    </div>
                    <!-- end row -->


                </div>
                <!-- end col -->
                @isset($workingSchedule['week_days'])
                    <div class="col-xl-12">
                        <div class="card shadow-sm">
                            <div class="card-header bg-primary text-white fw-bold">
                                {{ $workingSchedule['title'] }}
                            </div>

                            <div class="card-body">
                                <h5 class=" mb-2">📅 სამუშაო დღეები</h5>
                                <table class="table table-bordered ">
                                    <thead class="table-light">
                                        <tr>
                                            <th>დღე</th>
                                            <th>დაწყება</th>
                                            <th>დასრულება</th>
                                            <th>შესვენება</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        @foreach ($workingSchedule['week_days'] as $day => $info)
                                            <tr>
                                                <td>{{ $dayTranslations[$day] }}</td>
                                                <td>{{ $info['start_time'] ?? '-' }}</td>
                                                <td>{{ $info['end_time'] ?? '-' }}</td>
                                                <td>{{ $info['break_duration'] ?? '-' }}</td>
                                            </tr>
                                        @endforeach
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    @endisset
                <!-- end col -->

            </div>
            <!-- end row -->


        </div> <!-- container-fluid -->
    </div>
@endsection
