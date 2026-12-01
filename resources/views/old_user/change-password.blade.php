@extends('website.layouts.app')

@section('content')


<style>

td {
    padding: 10px 10px 10px 0px!important;
}
div.zoom img {
    height:220px;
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
                          
                                <li class="breadcrumb-item active" aria-current="page">პაროლის შეცვლა</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>
         
         <section>
            <div class="container">
      
               <div class="row">
            
                  <div class="col-12">
                     <div class="d-flex justify-content-between align-items-center d-md-none py-4">
                
                        <h3 class="fs-5 mb-0">პარამეტრები</h3>
                     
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
                     <div class=" pe-lg-10">
                      
                    @include('user.general.sidebar')

                     </div>
                  </div>
                  <div class="col-lg-9 col-md-8 col-12">
                     <div class="py-6 p-md-6 ">
                        
                        <h2 class="mb-6">პაროლის შეცვლა</h2>

                        <div>
                         
                        @if ($message = Session::get('success'))
                    <div class="alert alert-success alert-dismissible fade show" role="alert">
                        {{ $message }}
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                @endif
                           <div class="row">
                              <div class="col-lg-12">
                             
                                 <form class="row" action="{{ route('user.update.password') }}"  method="POST" enctype="multipart/form-data">
                                 @csrf
                             
                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">მიმდინარე პაროლი</label>
                                       <input type="password" class="form-control" id="current_password" name="current_password" placeholder="მიმდინარე პაროლი" />

                                       @error('current_password')
                                <span class="" style="color: red" role="alert">
                                                        <strong>{{ $message }}</strong>
                                                    </span>
                                @enderror


                                    </div>
                                </div>

                                <div class="col-md-12">
                                    <p>შეიყვანეთ ახალი პაროლი</p>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">ახალი პაროლი</label>
                                       <input type="password" class="form-control" id="password" name="password" placeholder="ახალი პაროლი"  />

                                       @error('password')
                                <span class="" style="color: red" role="alert">
                                                        <strong>{{ $message }}</strong>
                                                    </span>
                                @enderror
                                    </div>
                                </div>


                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">გაიმეორეთ პაროლი</label>
                                       <input type="password" class="form-control" id="password" name="password_confirmation" placeholder="გაიმეორეთ პაროლი"  />

                                       @error('password')
                                <span class="" style="color: red" role="alert">
                                                        <strong>{{ $message }}</strong>
                                                    </span>
                                @enderror
                                    </div>
                                </div>



                                
                                
                                    <div class="mb-3">
                                       <button class="btn btn-primary" type="submit">შენახვა</button>
                                    </div>


                                 </form>
                              </div>
                           </div>
                        </div>
                        
                     </div>
                  </div>
               </div>
            </div>
         </section>
      </main>
@endsection
