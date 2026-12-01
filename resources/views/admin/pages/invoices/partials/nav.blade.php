{{-- ინვოისების მოდულის ზედა ნავიგაცია + შეტყობინებები --}}
<div class="row">
    <div class="col-12">
        <div class="page-title-box d-sm-flex align-items-center justify-content-between">
            <h4 class="mb-sm-0 font-size-18">{{ $title ?? 'ინვოისები' }}</h4>
            <ul class="nav nav-pills">
                <li class="nav-item"><a class="nav-link {{ request()->routeIs('admin.invoices.index','admin.invoices.create','admin.invoices.show','admin.invoices.edit') ? 'active' : '' }}" href="{{ route('admin.invoices.index') }}"><i class="bx bx-receipt me-1"></i>ინვოისები</a></li>
                <li class="nav-item"><a class="nav-link {{ request()->routeIs('admin.invoices.senders.*') ? 'active' : '' }}" href="{{ route('admin.invoices.senders.index') }}"><i class="bx bx-building me-1"></i>გამგზავნები</a></li>
                <li class="nav-item"><a class="nav-link {{ request()->routeIs('admin.invoices.recipients.*') ? 'active' : '' }}" href="{{ route('admin.invoices.recipients.index') }}"><i class="bx bx-buildings me-1"></i>მიმღებები</a></li>
            </ul>
        </div>
    </div>
</div>
@if (session('success'))
    <div class="alert alert-success alert-dismissible fade show" role="alert">{{ session('success') }}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>
@endif
@if ($errors->any())
    <div class="alert alert-danger">
        <strong>შეამოწმეთ ველები:</strong>
        <ul class="mb-0 mt-1">@foreach ($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul>
    </div>
@endif
