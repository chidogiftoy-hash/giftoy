@auth
@php try { $gmrC = \App\Services\GmRestrict::menuInfo((int) auth()->id()); } catch (\Throwable $e) { $gmrC = null; } @endphp
@if($gmrC && $gmrC['total'] > 0)
@if(($gmrStyle ?? 'side') === 'side')
        <a href="{{ url('/user/warnings') }}"
           class="list-group-item d-flex align-items-center justify-content-between {{ request()->is('user/warnings') ? 'active' : '' }}">
            <div class="d-flex align-items-center">
                <i class="bi bi-exclamation-triangle" style="color:#b45309"></i>
                <span>გაფრთხილებები</span>
            </div>
            @if($gmrC['new'])<span style="background:#dc2626;color:#fff;font-size:11px;font-weight:800;border-radius:20px;padding:2px 8px;white-space:nowrap">{{ $gmrC['new'] }} ახალი</span>@endif
        </a>
@else
        <a href="{{ url('/user/warnings') }}">
            <i class="bi bi-exclamation-triangle" style="color:#b45309"></i>
            <span>გაფრთხილებები</span>
            @if($gmrC['new'])<strong style="background:#dc2626;color:#fff;font-size:11px;font-weight:800;border-radius:20px;padding:2px 8px;white-space:nowrap">{{ $gmrC['new'] }} ახალი</strong>@endif
        </a>
@endif
@endif
@endauth
