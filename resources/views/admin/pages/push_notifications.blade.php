@extends('admin.layouts.app')
@push('css')
<style>
.removed {
    text-decoration: line-through;
    color: gray;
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
                        <h4 class="mb-sm-0 font-size-18">PUSH შეტყობინებები</h4>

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
                                        <strong>შეცდომა:</strong>
                                        <ul>
                                            @foreach ($errors->all() as $error)
                                                <li>{{ $error }}</li>
                                            @endforeach
                                        </ul>
                                    </div>
                                @endif
                                @if ($message = Session::get('success'))
                                    <br>
                                    <div class="alert alert-success alert-block">
                                        <strong>{{ $message }}</strong>
                                    </div>
                                @endif
                                <div class="alert alert-warning" style="margin-bottom:14px">შეტყობინება მიუვა აპლიკაციის <b>ყველა მომხმარებელს</b> — {{ $recipients ?? 0 }} მოწყობილობას. გაგზავნის შემდეგ უკან დაბრუნება შეუძლებელია.</div>
                                <form class="form-sample" action="{{ route('admin.push_notifications.send') }}" method="POST" enctype="multipart/form-data" onsubmit="var t=document.getElementById('send_text').value.trim();if(t.length<3){alert('ტექსტი ცარიელია');return false}return confirm('შეტყობინება გაეგზავნება {{ $recipients ?? 0 }} მოწყობილობას:\n\n'+t+'\n\nგავაგზავნო?')">
                                @csrf
                                <div class="row">

                                    
                                    <div class="col-md-12">
                                        <div class="row">

                                            <div class="col-md-12">
                                                <div class="form-group">
                                                    <label>ტექსტი</label>
                                                    <textarea class="form-control" name="text" id="send_text" cols="30" rows="6" maxlength="500" required>{{ old('text') }}</textarea>
                                                    @error('text')
                                                    <span class="invalid-feedback" style="display: block" role="alert">
                                                            <strong>{{ $message }}</strong>
                                                        </span>
                                                    @enderror
                                                </div>

                                            </div>
                                        </div>
                                    </div>




                                    

                                </div>


                                <div class="row">
                                    <div class="text-center col-md-12">
                                        <br/><br/>
                                        <button type="submit" class="btn btn-success mr-2">გაგზავნა</button>
                                    </div>

                                </div>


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
@endsection

@push('js')

@endpush