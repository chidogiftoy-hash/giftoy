{{-- სალაროს მენიუს პუნქტები. admin/partials/sidebar.blade.php-ში, კარიერის პუნქტის შემდეგ:
     @include('admin.partials.cash-menu-item') --}}
@if(auth()->check() && (int) auth()->user()->is_admin === 1 && auth()->user()->hasAnyRole(config('cash.staff_roles', [])))
    <li class="bacsss"><a href="{{ route('admin.cash.register') }}" class="waves-effect"><i class="bx bx-wallet" style="font-size:22px;vertical-align:middle;color:#a78bfa;margin-right:10px"></i><span>თანამშრომლის სალარო</span></a></li>
    @if(auth()->user()->hasAnyRole(array_merge(config('cash.owner_roles', []), config('cash.manager_roles', []))))
        <li class="bacsss"><a href="{{ route('admin.cash.index') }}" class="waves-effect"><i class="bx bx-bar-chart-square" style="font-size:22px;vertical-align:middle;color:#a78bfa;margin-right:10px"></i><span>სალარო · მართვა</span></a></li>
    @endif
@endif
