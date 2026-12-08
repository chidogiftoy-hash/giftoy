<input type="hidden" name="catalog_id" id="request-catalog-id">
<details class="my-2" id="request-catalog-picker">
    <summary>კატალოგიდან არჩევა</summary>
    <input type="search" class="form-control my-2" aria-label="კატალოგში ძიება" placeholder="პროდუქტის სახელი ან ბარკოდი">
    <div class="d-grid gap-1" style="max-height:220px;overflow:auto"></div><small role="status"></small>
</details>
<script>
(() => {
    const picker = document.getElementById('request-catalog-picker'), id = document.getElementById('request-catalog-id');
    const input = document.getElementById('productSearch'), query = picker.querySelector('input');
    const results = picker.querySelector('div'), status = picker.querySelector('[role=status]');
    let timer, version = 0, picked = '';
    function reset() { if (input.value !== picked) { id.value = ''; picked = ''; } }
    input.addEventListener('input', reset);
    input.form.addEventListener('submit', reset);
    function search() {
        const ticket = ++version, text = query.value.trim();
        clearTimeout(timer); results.replaceChildren(); status.textContent = '';
        if (text.length < 2) return;
        timer = setTimeout(async () => {
            const url = new URL(@json(route('admin.requested-products.catalog-products')));
            url.searchParams.set('q',text);
            try {
                const response = await fetch(url,{headers:{Accept:'application/json'}});
                if (!response.ok) throw new Error('request');
                const items = await response.json();
                if (ticket !== version) return;
                status.textContent = items.length ? '' : 'კატალოგში ვერ მოიძებნა. შეგიძლია მოთხოვნა სახელით შეინახო.';
                for (const product of items) {
                    const option = document.createElement('button');
                    option.type = 'button'; option.className = 'btn btn-light text-start';
                    option.textContent = product.title+(product.barcode ? ' · '+product.barcode : '');
                    option.addEventListener('click', () => {
                        picked = product.title; input.value = picked; id.value = product.id;
                        const counter = document.getElementById('descriptionCounter');
                        if (counter) counter.textContent = '';
                        const hints = document.getElementById('productSuggestions');
                        if (hints) hints.classList.add('d-none');
                        picker.open = false;
                    });
                    results.append(option);
                }
            } catch { if (ticket === version) status.textContent = 'კატალოგი ვერ ჩაიტვირთა.'; }
        }, 220);
    }
    picker.addEventListener('toggle', () => { if (picker.open) {query.value=input.value;search();} });
    query.addEventListener('input', search);
})();
</script>
