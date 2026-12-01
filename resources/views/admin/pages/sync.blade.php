@extends('admin.layouts.app')

@section('content')

<div class="page-content">
    <div class="container-fluid">

        <!-- start page title -->
        <div class="row mb-4">
            <div class="col-12">
                <div class="page-title-box d-flex align-items-center justify-content-between">
                    <h4 class="mb-0 fw-bold">🔄 სინქრონიზაცია</h4>
                </div>
            </div>
        </div>
        <!-- end page title -->

        @if(session('success'))
            <div class="alert alert-success shadow-sm rounded">
                ✅ {{ session('success') }}
            </div>
        @endif

        <div class="row g-4">
            
            <!-- Product Stock Sync -->
            <div class="col-md-4">
                <div class="card shadow-sm border-0 h-100">
                    <div class="card-body text-center p-4">
                        <div class="mb-3 text-success fs-1">
                            <i class="bi bi-box-seam"></i>
                        </div>
                        <h5 class="card-title mb-3">კატეგორიების განახლება</h5>
                        <form action="{{ route('admin.sync.categories') }}" method="POST">
                            @csrf
                            <button type="submit" class="btn btn-success w-100">
                                განახლება
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <!-- Products Sync -->
            <div class="col-md-4">
                <div class="card shadow-sm border-0 h-100">
                    <div class="card-body text-center p-4">
                        <div class="mb-3 text-warning fs-1">
                            <i class="bi bi-tags"></i>
                        </div>
                        <h5 class="card-title mb-3">პროდუქციის განახლება</h5>
                        <form action="{{ route('admin.sync.products') }}" method="POST">
                            @csrf
                            <button type="submit" class="btn btn-success w-100">
                                განახლება
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <!-- Products Sync -->
            <div class="col-md-4">
                <div class="card shadow-sm border-0 h-100">
                    <div class="card-body text-center p-4">
                        <div class="mb-3 text-warning fs-1">
                            <i class="bi bi-tags"></i>
                        </div>
                        <h5 class="card-title mb-3">ნაშთის განახლება</h5>
                        <form action="{{ route('admin.sync.product.stocks') }}" method="POST">
                            @csrf
                            <button type="submit" class="btn btn-success w-100">
                                განახლება
                            </button>
                        </form>
                    </div>
                </div>
            </div>

        </div>

    </div> <!-- container-fluid -->
</div>

@endsection
