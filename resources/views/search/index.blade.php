<form action="{{ route('search.image') }}" method="POST" enctype="multipart/form-data" class="isb">
    @csrf
    <label class="isb-btn" title="ფოტოთი ძიება">
        <input type="file" name="photo" accept="image/*" capture="environment" hidden
               onchange="this.closest('form').classList.add('busy'); this.form.submit()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
        </svg>
        <span class="sr-only">ფოტოთი ძიება</span>
    </label>
</form>