<style>
.catalog-launch-wide{display:flex;align-items:center;gap:.75rem;width:100%;min-height:44px;padding:0 1rem;border:1px solid #ddd6df;border-radius:24px;background:white;color:#45394a;text-align:start;font:inherit}
#siteHeader .catalog-launch-small{display:none}
@media(max-width:991.98px){#siteHeader .catalog-launch-small{display:inline-grid;place-items:center;min-width:40px;min-height:40px;font-size:19px}}
#catalogDialog{box-sizing:border-box;width:min(1000px,94vw);max-width:100%;height:min(780px,86dvh);max-height:100%;padding:0;border:1px solid #e8e3e9;border-radius:20px;background:#fff;color:#281e2a;box-shadow:0 18px 64px #22102729;overflow:hidden}
#catalogDialog[open]{display:flex;flex-direction:column}#catalogDialog::backdrop{background:#21142566}
#catalogDialog [hidden]{display:none!important}
#catalogDialog button,#catalogDialog input,#catalogDialog select{font:inherit}
.catalog-toolbar{display:flex;align-items:center;gap:8px;padding:14px;border-bottom:1px solid #ece7ed;background:#fff;flex-shrink:0}
.catalog-icon,.catalog-submit,.catalog-clear{display:grid;place-items:center;flex:none;border:0;background:transparent;color:#493e4b;width:44px;height:44px;border-radius:50%;cursor:pointer}
.catalog-icon[aria-expanded=true]{color:#95380a;background:#fff0e4}
.catalog-input-box{display:flex;align-items:center;flex:1;min-width:0;padding:3px 4px 3px 14px;background:#f8f6f8;border:1px solid #ddd7df;border-radius:28px}
.catalog-input-box:focus-within{border-color:#c85515;background:#fff}
#mobileSearchInput{width:100%;min-width:0;border:0;padding:6px 0;background:transparent;font-size:17px;outline:none;color:inherit}
#mobileSearchInput::-webkit-search-cancel-button{display:none}
.catalog-submit{width:42px;height:42px;background:#bb4d10;color:#fff;font-size:20px!important}
.catalog-clear{width:38px;height:42px}
.catalog-content{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;padding:0 18px 20px}
.catalog-filters{display:flex;align-items:end;gap:10px;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid #eee}
.catalog-filters label{display:grid;gap:4px;flex:1;min-width:90px;font-size:14px}
.catalog-filters label:first-child{flex:2;min-width:160px}
.catalog-filters select,.catalog-filters input,.catalog-secondary{width:100%;min-height:44px;border:1px solid #ddd6df;border-radius:10px;background:#fff;padding:7px 10px;color:inherit}
.catalog-filters button,.catalog-secondary{width:auto;cursor:pointer}
.catalog-hint{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;border:0;border-bottom:1px solid #f0edf0;background:white;color:inherit;text-align:start;padding:8px 4px}
.catalog-hint i{color:#786e7a}.catalog-hint span{flex:1;overflow-wrap:anywhere}
.catalog-hint:hover,.catalog-hint:focus-visible{background:#faf5f0}
.catalog-status{margin:12px 0;color:#655c66;font-size:14px}.catalog-status:empty{display:none}
#mobileSearchResults.catalog-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 12px;align-content:start;min-height:0}
@media(min-width:640px){#mobileSearchResults.catalog-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:26px 16px}}
@media(min-width:960px){#mobileSearchResults.catalog-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.catalog-card{position:relative;min-width:0}
.catalog-card:only-child{grid-column:1/-1;width:100%;max-width:320px}
.catalog-card a{display:block;text-decoration:none;color:inherit;border-radius:14px}
.catalog-photo{position:relative;display:grid;place-items:center;overflow:hidden;aspect-ratio:1;border:1px solid #ede9ed;border-radius:14px;background:#faf9fa}
.catalog-card:only-child .catalog-photo{aspect-ratio:4/3}
.catalog-photo img{position:absolute;inset:0;display:block;width:100%;height:100%;box-sizing:border-box;object-fit:contain;padding:6px;mix-blend-mode:multiply}
.catalog-photo .bi-image{color:#827982;font-size:30px}
.catalog-discount{position:absolute;top:8px;left:8px;padding:4px 8px;border-radius:7px;background:#a93612;color:#fff;font-size:13px;font-weight:700;line-height:1.25;font-variant-numeric:tabular-nums}
.catalog-card .add-to-cart{position:absolute;top:6px;right:6px;display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid #e8e2e6;border-radius:50%;background:white;color:#50294a;font-size:18px;box-shadow:0 2px 6px #2c173016}
.catalog-card .add-to-cart:hover{background:#fff3eb}
.catalog-card a:focus-visible,.catalog-card button:focus-visible{outline:2px solid #9b4217;outline-offset:2px}
.catalog-prices{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px;margin:8px 0 3px;font-variant-numeric:tabular-nums}
.catalog-price{color:#281e2a;font-size:clamp(19px,2.2vw,24px);font-weight:750;line-height:1.25;white-space:nowrap}
.catalog-prices.is-sale .catalog-price{color:#a93612}
.catalog-prices del{color:#716871;font-size:14px;white-space:nowrap}
.catalog-name{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;font-size:15px;line-height:1.45}
.catalog-code{display:block;margin-top:2px;color:#706671;overflow-wrap:anywhere;font-size:12px}
#catalogMore{margin:14px auto;display:block}
@media(max-width:600px){#catalogDialog{position:fixed;inset:var(--lookup-top,0px) 0 auto;margin:0;width:100%;max-width:none;height:var(--lookup-height,100dvh);max-height:none;border:0;border-radius:0}.catalog-toolbar{gap:2px;padding:8px 6px}.catalog-content{padding:0 12px max(14px,env(safe-area-inset-bottom))}.catalog-filters label:first-child{flex-basis:100%}}

#catalogDialog.catalog-home{position:relative;inset:auto;display:block;width:min(1280px,100%);height:auto;max-height:none;margin:0 auto;padding:clamp(10px,2vw,24px) clamp(12px,3vw,40px);overflow:visible;border:0;border-radius:0;box-shadow:none;background:transparent;scroll-margin-top:90px}
.catalog-home .catalog-toolbar{position:relative;max-width:860px;margin:auto;padding:0;border:0;background:transparent}
.catalog-home .catalog-input-box{min-height:50px;border-color:#d8d2dc;box-shadow:0 2px 8px #301e3212;background:#fff}
.catalog-home .catalog-input-box:focus-within{border-color:#b34a14}
.catalog-home .catalog-content{overflow:visible;padding:0}
.catalog-home #closeGiftoySearch{display:none}
.catalog-home .catalog-icon{background:white;border:1px solid #ddd6df}
.catalog-home #catalogHints:not(:empty){position:absolute;z-index:8;inset-inline:0 52px;top:calc(100% + 4px);padding:4px 10px;background:#fff;border:1px solid #ddd6df;border-radius:16px;box-shadow:0 9px 26px #27102b20;max-height:min(46dvh,370px);overflow:auto}
.catalog-home .catalog-hint{min-height:43px;border:0;border-radius:9px;padding-inline:8px}
.catalog-home .catalog-status{margin:13px 0}
@media(min-width:1100px){.catalog-home #mobileSearchResults.catalog-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}

#siteHeader .catalog-header-slot {position:relative;z-index:5;min-width:0}
.catalog-header-slot #catalogHints:not(:empty){width:min(100%,32rem);inset-inline:0 auto;max-height:min(195px,32dvh);overflow-y:auto;overscroll-behavior:contain}
.catalog-header-slot [hidden]{display:none!important}
#catalogDialog.catalog-home:has(.catalog-content #lookupFilters[hidden]):has(#catalogStatus:empty):has(#mobileSearchResults:empty):not(:has(.catalog-toolbar)){padding:0;height:0}
@media(max-width:991.98px){#siteHeader .catalog-header-slot{order:10;flex:0 0 100%;width:100%;margin-block:5px}}
a.catalog-product-hint {gap:10px;min-height:48px;padding:5px 8px;text-decoration:none;}
.catalog-product-hint > .catalog-photo {
    flex:0 0 36px;width:36px;height:36px;aspect-ratio:1;border-radius:7px;
}
.catalog-product-hint .catalog-photo img {width:100%;height:100%;object-fit:contain;}
.catalog-product-hint .catalog-hint-title {min-width:0;font-size:14px;line-height:1.3;}
.catalog-product-hint .catalog-hint-price {flex:none;color:#743514;font-size:13px;white-space:nowrap;}
.catalog-home #catalogHints:has(.catalog-product-hint) {
    width:100%;max-height:min(390px,52dvh);
}
@media(min-width:701px) {
    #catalogDialog[open]:has(.catalog-product-hint):has(#catalogStatus:empty):has(#lookupFilters[hidden]) {
        height:auto;max-height:72dvh;margin:12dvh auto auto;
    }
}
@media(max-width:991.98px) {
    #siteHeader .catalog-search-row {position:relative;}
    #siteHeader .catalog-search-row .catalog-header-slot {
        display:none;position:absolute;inset-inline:0;top:var(--catalog-search-center,50%);transform:translateY(-50%);
        width:100%;margin:0;padding-inline:8px;z-index:30;
    }
    #siteHeader .catalog-search-row .catalog-header-slot.is-search-open {display:block;}
    #siteHeader .catalog-header-slot.is-search-open .catalog-toolbar {
        max-width:none;padding:3px;background:#fff;border-radius:26px;
        box-shadow:0 3px 16px #26152c24;
    }
    #siteHeader .catalog-header-slot.is-search-open .catalog-input-box {min-height:44px;}
    #siteHeader .catalog-header-slot.is-search-open #catalogHints:not(:empty) {
        inset-inline:0;width:100%;max-height:min(390px,52dvh);
    }
}
</style>
<dialog id="catalogDialog" aria-label="პროდუქტის ძიება">
    <form class="catalog-toolbar" id="catalogForm" role="search">
        <button type="button" id="closeGiftoySearch" class="catalog-icon" aria-label="უკან"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
        <div class="catalog-input-box">
            <input id="mobileSearchInput" type="search" enterkeyhint="search" autocomplete="off" maxlength="80" aria-label="პროდუქტის ძიება" placeholder="სახელი ან კოდი">
            <button type="button" class="catalog-clear" id="catalogClear" aria-label="ტექსტის წაშლა" hidden><i class="bi bi-x-lg" aria-hidden="true"></i></button>
            <button type="submit" class="catalog-submit" aria-label="ძიება"><i class="bi bi-arrow-right" aria-hidden="true"></i></button>
        </div>
        <button type="button" id="lookupToggle" class="catalog-icon" aria-label="ფილტრები" aria-controls="lookupFilters" aria-expanded="false"><i class="bi bi-sliders" aria-hidden="true"></i></button>
    </form>
    <div class="catalog-content">
        <div id="lookupFilters" class="catalog-filters" hidden>
            <label>კატეგორია<select id="mobileCategory" form="catalogForm"><option value="">ყველა კატეგორია</option>
                @foreach($categories as $category)
                    <option value="{{ $category->infinati_category_id }}">{{ $category->title }}</option>
                    @foreach($category->subCategories as $sub)
                        <option value="{{ $sub->infinati_category_id }}">└ {{ $sub->title }}</option>
                    @endforeach
                @endforeach
            </select></label>
            <label>ფასი მინ.<input type="number" form="catalogForm" step="any" min="0" id="mobilePriceMin"></label>
            <label>ფასი მაქს.<input type="number" form="catalogForm" step="any" min="0" id="mobilePriceMax"></label>
            <button type="button" id="mobileSearchReset" class="catalog-secondary">გასუფთავება</button>
        </div>
        <div id="catalogHints" aria-label="ძიების შეთავაზებები"></div>
        <p id="catalogStatus" class="catalog-status" role="status"></p>
        <div id="mobileSearchResults" class="catalog-grid"></div>
        <button type="button" id="catalogMore" class="catalog-secondary" hidden>მეტის ნახვა</button>
    </div>
</dialog>
<script>
(() => {
    let dialog = document.getElementById('catalogDialog');
    const headerTrigger = document.querySelector('#siteHeader .catalog-launch-wide');
    const content = document.querySelector('main');
    const mobileTrigger = document.querySelector('#siteHeader .catalog-launch-small');
    const mobileSearch = window.matchMedia('(max-width:991.98px)');
    const inline = Boolean(headerTrigger && content);
    if (inline) {
        const section = document.createElement('section');
        section.id = dialog.id;
        section.className = 'catalog-home';
        section.setAttribute('aria-label', dialog.getAttribute('aria-label'));
        section.append(...dialog.childNodes);
        dialog.remove();
        content.prepend(section);
        dialog = section;
    }
    const find = selector => dialog.querySelector(selector) || document.querySelector('.catalog-header-slot '+selector);
    const form = find('#catalogForm'), field = find('#mobileSearchInput'), clear = find('#catalogClear');
    const hints = find('#catalogHints'), results = find('#mobileSearchResults'), status = find('#catalogStatus');
    const more = find('#catalogMore'), filters = find('#lookupFilters'), toggle = find('#lookupToggle');
    const category = find('#mobileCategory'), min = find('#mobilePriceMin'), max = find('#mobilePriceMax');
    const slot = inline ? headerTrigger.parentElement : null;
    if (inline) {
        form.append(hints);
        slot.classList.remove('d-none');
        slot.classList.add('catalog-header-slot','catalog-home');
        headerTrigger.replaceWith(form);
        if (mobileTrigger) {
            const row = slot.parentElement;
            row.classList.add('catalog-search-row');
            const alignSearch = () => {
                const button = mobileTrigger.getBoundingClientRect();
                slot.style.setProperty('--catalog-search-center', (button.top - row.getBoundingClientRect().top + button.height / 2) + 'px');
            };
            window.addEventListener('resize', () => { if (slot.classList.contains('is-search-open')) alignSearch(); });
            mobileTrigger.removeAttribute('data-open-catalog');
            mobileTrigger.removeAttribute('aria-haspopup');
            mobileTrigger.setAttribute('aria-controls', form.id);
            mobileTrigger.setAttribute('aria-expanded','false');
            mobileTrigger.addEventListener('click', () => {
                alignSearch();
                slot.classList.add('is-search-open');
                mobileTrigger.setAttribute('aria-expanded','true');
                field.focus({preventScroll:true});
                if (field.value) preview();
            });
        }
        field.placeholder = 'მოძებნე პროდუქტი სახელით ან კოდით';
    }
    let hintsDismissed = false;
    const productsUrl = @json(route('products.ajax'));
    const suggestUrl = @json(url('/catalog-demand/suggestions'));
    const demandUrl = @json(url('/catalog-demand'));
    const detailUrl = "{{ route('product.detail',['__id__','__slug__']) }}";
    const lastKey = 'giftoy.lastSearch';
    let task, timer, page = 0, query, recorded = '', opener;
    function element(tag, cls, label) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (label != null) node.textContent = label;
        return node;
    }
    function icon(name) {
        const node = element('i','bi bi-'+name);
        node.setAttribute('aria-hidden','true');
        return node;
    }
    function cancel() {
        clearTimeout(timer);
        if (task) task.abort();
        task = new AbortController();
        return task.signal;
    }
    async function get(url, params, signal) {
        const address = new URL(url, location.href);
        for (const [key,value] of Object.entries(params)) if (value !== '') address.searchParams.set(key,value);
        const response = await fetch(address,{signal,headers:{Accept:'application/json'}});
        if (!response.ok) throw Error('catalog');
        return response.json();
    }
    function criteria() {
        return {title:field.value.trim(),category_id:category.value,price_min:min.value,price_max:max.value};
    }
    let recordResult;
    function record(term) {
        if (term.length < 2) return Promise.resolve(false);
        if (recorded === term) return recordResult;
        recorded = term;
        try {localStorage.setItem(lastKey,term);} catch {}
        recordResult = fetch(demandUrl,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Accept:'application/json','X-CSRF-TOKEN':@json(csrf_token())},body:JSON.stringify({term,intent:crypto.randomUUID()})}).then(response=>response.ok && response.headers.get('X-Demand-Recorded') === '1').catch(()=>false);
        return recordResult;
    }
    function showHints(labels, recent = false) {
        if (inline && hintsDismissed) return;
        const focused = hints.contains(document.activeElement) ? document.activeElement.textContent : null;
        hints.replaceChildren();
        for (const label of labels) {
            const choice = element('button','catalog-hint');
            choice.type = 'button';
            choice.append(icon(recent ? 'clock-history':'search'),element('span','',label),icon('arrow-up-left'));
            choice.addEventListener('click',() => { field.value = label; submit(); });
            hints.append(choice);
            if (focused === label) choice.focus({preventScroll:true});
        }
    }
    function preview() {
        const signal = cancel();
        hintsDismissed = false;
        query = null; page = 0; recorded = '';
        results.replaceChildren(); hints.replaceChildren(); status.textContent = ''; more.hidden = true;
        const data = criteria();
        clear.hidden = !field.value;
        if (!data.title) {
            if (data.category_id || data.price_min || data.price_max) {submit();return;}
            try {const last = localStorage.getItem(lastKey); if (last) showHints([last],true);} catch {}
            return;
        }
        timer = setTimeout(() => {
            let history = [], products = [];
            const update = () => {
                if (signal.aborted) return;
                if (products.length) {
                    showProductHints(products);
                    return;
                }
                const term = data.title.toLocaleLowerCase();
                const rank = value => value.toLocaleLowerCase() === term ? 0 : value.toLocaleLowerCase().startsWith(term) ? 1 : 2;
                const labels = [...new Set(history.filter(Boolean))].sort((a,b)=>rank(a)-rank(b)).slice(0,8);
                showHints(labels);
            };
            get(suggestUrl,{term:data.title},signal).then(list=>{history=list;if(!products.length)update();}).catch(()=>{});
            get(productsUrl,{...data,suggest:1},signal).then(body=>{if(signal.aborted)return;
                products = body.data.slice(0, 8);
                update();
                }).catch(()=>{});
        },200);
    }
    const priceFormat = new Intl.NumberFormat('ka-GE',{maximumFractionDigits:2});
    const fractionFormat = new Intl.NumberFormat('ka-GE',{minimumFractionDigits:2,maximumFractionDigits:2});
    function amount(value) {
        if (value == null || String(value).trim() === '') return null;
        const number = Number(value);
        return Number.isFinite(number) && number >= 0 ? Math.round(number * 100) : null;
    }
    function money(cents) {
        const format = cents % 100 === 0 ? priceFormat : fractionFormat;
        return format.format(cents / 100) + ' ₾';
    }
    function productPhoto(item, compact = false) {
        const frame = element('span','catalog-photo');
        const thumb = item.get_thumb_image || item.get_image;
        if (!thumb) {frame.append(icon('image'));return frame;}
        const original = item.get_image || thumb.replace('/storage/images/thumbnail/','/storage/images/');
        const photo = element('img');
        photo.alt = ''; photo.loading = 'lazy'; photo.decoding = 'async';
        let triedFallback = original === thumb;
        photo.addEventListener('error',() => {
            if (triedFallback) {photo.replaceWith(icon('image'));return;}
            triedFallback = true; photo.src = compact ? original : thumb;
        });
        photo.src = compact ? thumb : original;
        frame.append(photo);
        return frame;
    }
    function productHref(item) {
        return detailUrl.replace('__id__',encodeURIComponent(item.id)).replace('__slug__',encodeURIComponent(item.slug));
    }
    function showProductHints(items) {
        if (inline && hintsDismissed) return;
        const focused = hints.contains(document.activeElement) ? document.activeElement.getAttribute('href') : null;
        const choices = items.map(item => {
            const link = element('a', 'catalog-hint catalog-product-hint');
            link.href = productHref(item);
            link.append(productPhoto(item, true), element('span','catalog-hint-title',item.title));
            const cents = amount(item.sale_price) ?? amount(item.price);
            if (cents !== null) link.append(element('strong','catalog-hint-price',money(cents)));
            link.append(icon('arrow-up-left'));
            link.addEventListener('click', () => { record(item.title); });
            return link;
        });
        hints.replaceChildren(...choices);
        if (focused) choices.find(link => link.getAttribute('href') === focused)?.focus({preventScroll:true});
    }
    function productCard(item) {
        const card = element('article','catalog-card'), link = element('a');
        link.href = productHref(item);
        const photo = productPhoto(item);
        const regular = amount(item.price), current = amount(item.sale_price) ?? regular;
        const prices = element('span','catalog-prices');
        if (current !== null) prices.append(element('strong','catalog-price',money(current)));
        if (current !== null && regular !== null && current < regular) {
            prices.classList.add('is-sale');
            prices.append(element('del','',money(regular)));
            const percent = Math.round((regular-current)*1000/regular)/10;
            const badge = element('span','catalog-discount',percent ? '−'+priceFormat.format(percent)+'%' : 'ფასდაკლება');
            photo.append(badge);
        }
        const title = element('span','catalog-name',item.title);
        link.title = item.title;
        link.append(photo,prices,title);
        if (item.barcode && !String(item.title).includes(String(item.barcode))) {
            link.append(element('small','catalog-code','კოდი '+item.barcode));
        }
        link.addEventListener('click',()=>{try {localStorage.setItem(lastKey,item.title);} catch {}});
        const cart = element('button','giftoy-cart add-to-cart'); cart.type='button'; cart.dataset.id=item.id;
        cart.setAttribute('aria-label',item.title+' — კალათაში დამატება'); cart.append(icon('cart'));
        card.append(link,cart); return card;
    }
    function renderPage(body) {
            results.append(...body.data.map(productCard));
            page = Number(body.current_page);
            status.textContent = body.total ? 'ნაპოვნია '+body.total+' პროდუქტი' : 'ამ ძიებით პროდუქტი ვერ მოიძებნა.';
            more.textContent = 'მეტის ნახვა'; more.hidden = page >= Number(body.last_page);
        more.disabled = false;
    }
    async function loadPage(next,signal) {
        more.disabled = true;
        if (next === 1) status.textContent = 'ვეძებთ…';
        try {
            const body = await get(productsUrl,{...query,page:next},signal);
            if (signal.aborted) return;
            renderPage(body);
            if (!body.total && next === 1 && !query.category_id && !query.price_min && !query.price_max && await recordResult && !signal.aborted) {
                status.textContent = 'ამ ძიებით პროდუქტი ვერ მოიძებნა. თქვენი მოთხოვნა დაფიქსირდა.';
            }
        } catch {
            if (signal.aborted) return;
            status.textContent = 'შედეგები ვერ ჩაიტვირთა.';
            more.textContent = 'ხელახლა ცდა'; more.hidden = false;
        } finally {if (!signal.aborted) more.disabled = false;}
    }
    function collapseMobileSearch(restoreFocus = false) {
        if (!inline || !mobileTrigger || !mobileSearch.matches) return;
        slot.classList.remove('is-search-open');
        mobileTrigger.setAttribute('aria-expanded','false');
        if (restoreFocus) mobileTrigger.focus({preventScroll:true});
    }
    function submit() {
        if (!form.reportValidity()) return;
        const data = criteria();
        if (!Object.values(data).some(Boolean)) {field.focus();preview();return;}
        const signal = cancel();
        clear.hidden = !field.value; page = 0; query = data;
        hints.replaceChildren(); results.replaceChildren(); more.hidden = true;
        filters.hidden = true; toggle.setAttribute('aria-expanded','false');
        field.blur(); collapseMobileSearch(); find('.catalog-content').scrollTop = 0;
        recordResult = record(data.title); loadPage(1,signal);
        if (inline && dialog.getBoundingClientRect().top < 0) dialog.scrollIntoView({block:'start'});
    }
    function fitKeyboard() {
        if (!dialog.open || !window.visualViewport) return;
        dialog.style.setProperty('--lookup-height',visualViewport.height+'px');
        dialog.style.setProperty('--lookup-top',visualViewport.offsetTop+'px');
    }
    document.querySelectorAll('[data-open-catalog]').forEach(button=>button.addEventListener('click',()=>{
        if (inline) {
            dialog.scrollIntoView({block:'start'});
            field.focus({preventScroll:true});
            return;
        }
        form.reset(); filters.hidden = true; toggle.setAttribute('aria-expanded','false');
        opener = button; dialog.showModal(); fitKeyboard();
        document.documentElement.style.overflow = 'hidden';
        field.focus({preventScroll:true}); preview();
    }));
    window.visualViewport?.addEventListener('resize',fitKeyboard);
    window.visualViewport?.addEventListener('scroll',fitKeyboard);
    find('#closeGiftoySearch').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{
        if(event.target!==dialog)return;
        const rect=dialog.getBoundingClientRect();
        if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
    });
    dialog.addEventListener('close',()=>{
        if (dialog.open) return;
        cancel();
        document.documentElement.style.overflow = ''; opener?.focus({preventScroll:true});
    });
    if (inline) {
        const dismiss = () => { hintsDismissed=true; hints.replaceChildren(); };
        document.addEventListener('pointerdown',event=>{
            if(form.contains(event.target) || filters.contains(event.target) || mobileTrigger?.contains(event.target)) return;
            dismiss();
            collapseMobileSearch();
        });
        form.addEventListener('focusout',event=>{if(event.relatedTarget && !form.contains(event.relatedTarget))dismiss();});
        form.addEventListener('keydown',event=>{if(event.key==='Escape'){dismiss();if(mobileTrigger && mobileSearch.matches)collapseMobileSearch(true);else field.focus();}});
        field.addEventListener('focus',()=>{if(!field.value && !hints.children.length) preview();});
        for (const trigger of document.querySelectorAll('[data-open-catalog]')) trigger.removeAttribute('aria-haspopup');
    }
    form.addEventListener('submit',event=>{event.preventDefault();submit();});
    field.addEventListener('input',preview);
    field.addEventListener('keydown',event=>{
        if (event.key==='ArrowDown' && hints.firstElementChild) {event.preventDefault();hints.firstElementChild.focus();}
    });
    hints.addEventListener('keydown',event=>{
        if(event.key!=='ArrowUp' && event.key!=='ArrowDown')return;
        event.preventDefault();
        const choice=event.target.closest('.catalog-hint');
        if(choice) (event.key==='ArrowDown' ? choice.nextElementSibling||choice : choice.previousElementSibling||field).focus();
    });
    clear.addEventListener('click',()=>{field.value='';field.focus();preview();});
    toggle.addEventListener('click',()=>{filters.hidden=!filters.hidden;toggle.setAttribute('aria-expanded',String(!filters.hidden));});
    find('#mobileSearchReset').addEventListener('click',()=>{form.reset();field.focus();preview();});
    more.addEventListener('click',()=>{if(query && !more.disabled)loadPage(page+1,task.signal);});
})();
</script>
