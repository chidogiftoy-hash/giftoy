{{-- წაშლის / სტატუსის დადასტურება (SweetAlert2 უკვე ჩართულია admin layout-ში) --}}
@push('js')
<script>
document.addEventListener('submit', function (e) {
    var form = e.target.closest('form.js-confirm');
    if (!form || form.dataset.confirmed) return;
    e.preventDefault();
    var go = function () { form.dataset.confirmed = '1'; form.submit(); };
    if (window.Swal) {
        Swal.fire({ text: form.dataset.confirm, icon: 'warning', showCancelButton: true, confirmButtonText: 'დიახ', cancelButtonText: 'გაუქმება' })
            .then(function (r) { if (r.isConfirmed) go(); });
    } else if (confirm(form.dataset.confirm)) { go(); }
}, true);
</script>
@endpush
