{{-- ინვოისების მენიუ. admin/partials/sidebar.blade.php-ში (მაგ. სალაროს პუნქტის შემდეგ):
     @include('admin.partials.invoices-menu-item') --}}
@if(auth()->check() && (int) auth()->user()->is_admin === 1 && auth()->user()->hasAnyRole(config('invoices.roles', [])))
    <li class="bacsss">
        <a href="javascript:void(0);" class="has-arrow waves-effect">
            <i class="bx bx-receipt" style="font-size:22px;vertical-align:middle;color:#a78bfa;margin-right:10px"></i><span>ინვოისები</span>
        </a>
        <ul class="sub-menu" aria-expanded="false">
            <li><a href="{{ route('admin.invoices.index') }}">ყველა ინვოისი</a></li>
            <li><a href="{{ route('admin.invoices.create') }}">ახალი ინვოისი</a></li>
            <li><a href="{{ route('admin.invoices.senders.index') }}">გამგზავნები</a></li>
            <li><a href="{{ route('admin.invoices.recipients.index') }}">მიმღებები</a></li>
        </ul>
    </li>
@endif
