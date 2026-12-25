@extends('admin.layouts.app')

@section('title', $title)

@section('content')
{{-- ახალი საიტის მართვის გვერდი (giftoy.ge/admin/manage/...) ჩარჩოში; იქ საკუთარი მენიუ და ზედა ზოლი იმალება. --}}
<style>.main-content > .footer{display:none}</style>
<div class="page-content" style="padding-bottom:0">
    <iframe id="np-frame" src="{{ route('staff.next', $page) }}" title="{{ $title }}"
            style="display:block;width:100%;height:calc(100vh - 150px);min-height:420px;border:0;border-radius:12px;background:#f6f2f9"></iframe>
</div>
<script>
(function () {
    var f = document.getElementById('np-frame');
    function fit() {
        var b = document.getElementById('gm-bnav'), low = 8;   // ტელეფონის ქვედა ზოლი ჩარჩოს არ უნდა ფარავდეს
        if (b && getComputedStyle(b).display !== 'none') { low += b.getBoundingClientRect().height; }
        f.style.height = Math.max(320, window.innerHeight - f.getBoundingClientRect().top - low) + 'px';
    }
    fit(); window.addEventListener('resize', fit); setTimeout(fit, 400);
})();
</script>
@endsection
