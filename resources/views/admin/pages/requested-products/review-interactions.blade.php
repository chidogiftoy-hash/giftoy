<template id="dr-catalog-form">
    <form class="dr-review-form" method="post" action="{{ route('admin.requested-products.catalog-review') }}">
        @csrf
        <input type="hidden" name="term">
        <label>მოძებნე კატალოგში<input type="search" class="dr-catalog-query" placeholder="დასახელება ან ბარკოდი" autocomplete="off"></label>
        <div class="dr-review-choices"></div><small role="status" class="dr-review-note"></small>
        <div class="dr-review-chosen"></div>
        <button type="submit" name="decision" value="link">არჩეული პროდუქციის დაკავშირება</button>
        <details><summary>პროდუქტი ქსელში საერთოდ არ გვაქვს?</summary>
            <p>დადასტურების შემდეგ მოთხოვნა შესყიდვის კანდიდატებში გამოჩნდება.</p>
            <button type="submit" name="decision" value="absent">ვადასტურებ, ქსელში არაა</button>
        </details>
    </form>
</template>
<script>
(() => {
    const root = document.getElementById('demand-report');
    const catalogUrl = @json(route('admin.requested-products.catalog-products'));
    const historyUrl = @json(route('admin.requested-products.branch-history'));
    const period = {date_from:@json($dateFrom),date_to:@json($dateTo)};
    const saved = @json(session('reviewedDemand'));
    if (saved) {
        const item = Array.from(root.querySelectorAll('.dr-item')).find(row => row.dataset.name === saved);
        if (item) {item.open = true;item.scrollIntoView({block:'start'});}
    }
    const button = (label, action) => {
        const node = document.createElement('button');
        node.type = 'button';
        node.textContent = label;
        node.addEventListener('click', action);
        return node;
    };
    async function getJson(url) {
        const response = await fetch(url, {headers:{Accept:'application/json'}});
        if (!response.ok) throw new Error('request');
        return response.json();
    }
    function initEditor(editor) {
        if (editor.querySelector('form')) return;
        const form = document.getElementById('dr-catalog-form').content.firstElementChild.cloneNode(true);
        editor.append(form);
        const selected = new Map(Object.entries(JSON.parse(editor.dataset.current)));
        const term = editor.closest('.dr-item').dataset.name;
        form.elements.term.value = term;
        const query = form.querySelector('.dr-catalog-query'), choices = form.querySelector('.dr-review-choices');
        const chosen = form.querySelector('.dr-review-chosen'), note = form.querySelector('[role=status]');
        const save = form.querySelector('button[value=link]');
        const render = () => {
            chosen.replaceChildren();
            for (const [id,title] of selected) {
                const hidden = document.createElement('input');
                hidden.type = 'hidden'; hidden.name = 'product_ids[]'; hidden.value = id;
                const remove = button(title+' ×', () => {selected.delete(id); render();});
                remove.setAttribute('aria-label','ამოშლა: '+title);
                chosen.append(hidden, remove);
            }
            save.disabled = !selected.size;
        };
        render();
        let version = 0, timer;
        async function search(seq) {
            const q = query.value.trim();
            if (q.length < 2) return;
            const url = new URL(catalogUrl);
            url.searchParams.set('q',q);
            try {
                const items = await getJson(url);
                if (seq !== version) return;
                note.textContent = items.length ? 'აირჩიე შესაბამისი პროდუქცია.' : 'ამ ტექსტით შედეგი ვერ მოიძებნა. სცადე მოკლე სახელი ან ბარკოდი.';
                for (const product of items) {
                    choices.append(button(product.title+(product.barcode ? ' · '+product.barcode : ''), () => {
                        selected.set(String(product.id), product.title); render();
                    }));
                }
            } catch {
                if (seq === version) note.textContent = 'კატალოგი ვერ ჩაიტვირთა. სცადე ხელახლა.';
            }
        }
        const refresh = () => {
            const seq = ++version;
            clearTimeout(timer); choices.replaceChildren(); note.textContent = '';
            timer = setTimeout(() => search(seq),220);
        };
        query.value = term;
        query.addEventListener('input',refresh);
        refresh();
    }
    root.addEventListener('toggle', event => {
        if (event.target.matches('details.dr-link-editor[open]')) initEditor(event.target);
    }, true);
    root.addEventListener('click', event => {
        const control = event.target.closest('.dr-history-toggle, .dr-history-more');
        if (!control) return;
        const more = control.matches('.dr-history-more');
        const line = more ? control.closest('tr') : control.closest('tr').nextElementSibling;
        const toggle = line.previousElementSibling.querySelector('.dr-history-toggle');
        if (!more) {
            line.hidden = !line.hidden;
            toggle.setAttribute('aria-expanded',String(!line.hidden));
            if (line.hidden || line.dataset.loaded) return;
        }
        if (line.dataset.busy) return;
        const url = new URL(historyUrl);
        url.searchParams.set('term',toggle.closest('.dr-item').dataset.name);
        url.searchParams.set('branch',toggle.dataset.branch);
        if (!period.date_from && !period.date_to) url.searchParams.set('all_time','1');
        for (const [key,value] of Object.entries(period)) if (value) url.searchParams.set(key,value);
        const page = Number(line.dataset.page || 0)+1;
        url.searchParams.set('page',page);
        const list = line.querySelector('ol'), next = line.querySelector('button'), note = line.querySelector('[role=status]');
        line.dataset.busy = '1'; next.hidden = true; note.textContent = 'იტვირთება…';
        getJson(url).then(data => {
            for (const item of data.items) {
                const li = document.createElement('li'), head = document.createElement('strong'), detail = document.createElement('small');
                head.textContent = item.employee+' · '+item.date;
                const qty = item.quantity === null ? 'უცნობია' : item.quantity+' ც.';
                const result = {supplied:'მიაწოდა',not_supplied:'ვერ მიაწოდა'}[item.outcome] || 'მიწოდება არ არის მითითებული';
                detail.textContent = 'ნაშთი მოთხოვნისას: '+qty+' · '+result;
                li.append(head,detail); list.append(li);
            }
            line.dataset.loaded = '1'; line.dataset.page = String(page);
            next.textContent = 'მეტის ნახვა'; next.hidden = !data.more;
            note.textContent = data.items.length ? '' : 'ჩანაწერი არ მოიძებნა.';
        }).catch(() => {
            note.textContent = 'ჩანაწერები ვერ ჩაიტვირთა.'; next.textContent = 'ხელახლა ცდა'; next.hidden = false;
        }).finally(() => { delete line.dataset.busy; });
    });
})();
</script>
