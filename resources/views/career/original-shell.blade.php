<!doctype html>
<html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>CHIDO · კარიერა</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap">
    <link rel="stylesheet" href="{{ asset('career/css/giftoy-latest-exact.css') }}?v=19-full-interview-questions">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <!-- giftoy: locations-on-top -->
    <script>
        /* ვაკანსიის გვერდი: „ლოკაციები“ გადადის „ფილიალები და მისამართის“ ადგილას, ძველი ბლოკი იშლება.
           თუ ვაკანსია მხოლოდ ერთ ადგილასაა (ცალკე „ლოკაციები“ არ იხატება), ფილიალების სია იმავე სტილით გადაეწყობა. */
        (function () {
            function title(card) { var h = card.querySelector('h3'); return h ? (h.textContent || '').trim() : ''; }
            function fix() {
                var vtext = document.getElementById('vtext');
                if (!vtext) return;
                var scope = vtext.closest('.vmain') || document;
                var cards = Array.prototype.slice.call(scope.querySelectorAll('.card.sec'));
                var branches = cards.filter(function (c) { return /^ფილიალები და (მისამართ|ლოკაცი)/.test(title(c)); })[0];
                if (!branches) return;
                var locs = cards.filter(function (c) { return /^ლოკაციები$/.test(title(c)); })[0];
                if (locs) { branches.parentNode.replaceChild(locs, branches); return; }
                var icon = branches.querySelector('.sic');
                var pin = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.1-7-12a7 7 0 0 1 14 0c0 5.9-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/></svg>';
                var card = document.createElement('div');
                card.className = 'card sec';
                var h3 = document.createElement('h3');
                if (icon) h3.appendChild(icon.cloneNode(true));
                h3.appendChild(document.createTextNode('ლოკაციები'));
                var list = document.createElement('div');
                list.className = 'locs';
                branches.querySelectorAll('li').forEach(function (li) {
                    var b = li.querySelector('b'), name = b ? b.textContent.trim() : '';
                    var addr = li.textContent.replace(name, '').replace(/^\s*·\s*/, '').trim();
                    var item = document.createElement('div');
                    item.className = 'loc';
                    item.innerHTML = pin;
                    var text = document.createElement('div'), nb = document.createElement('b'), sp = document.createElement('span');
                    nb.textContent = name; sp.textContent = addr;
                    text.appendChild(nb); text.appendChild(sp); item.appendChild(text); list.appendChild(item);
                });
                card.appendChild(h3); card.appendChild(list);
                branches.parentNode.replaceChild(card, branches);
            }
            function start() {
                fix();
                var busy = false;
                new MutationObserver(function () {
                    if (busy) return;
                    busy = true;
                    requestAnimationFrame(function () { fix(); busy = false; });
                }).observe(document.body, { childList: true, subtree: true });
            }
            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
        })();
    </script>
    @unless($adminMode)
        <!-- giftoy: share-links-removed -->
        <style>
            [data-act="copy"], [data-share], .vshare, .go-share { display: none !important; }
        </style>
        <script>
            /* საჯარო კარიერის გვერდი: გაზიარების ღილაკები/ბმულები იშლება ყოველი გადახატვის შემდეგ (ადმინ პანელზე არ მოქმედებს) */
            (function () {
                if (window.__CAREER_ADMIN) return;
                var TEXT = /^(↗\s*)?(გაზიარება|ბმულის გაზიარება|პოსტერის ბმული|ტექსტის კოპირება|ბმულის კოპირება|კოპირება)$/;
                var HREF = /facebook\.com\/sharer|api\.whatsapp\.com\/send|wa\.me\/|t\.me\/share|twitter\.com\/intent|x\.com\/intent|viber:\/\/forward|linkedin\.com\/sharing/i;
                var TITLE = /გაუზიარე|^\s*↗?\s*გაზიარება\s*$/;
                var HINT = /ასაზიარებლად|გასაზიარებლად დააჭირე/;
                function hide(el) { if (el && el.style.display !== 'none') el.style.setProperty('display', 'none', 'important'); }
                function clean(root) {
                    root.querySelectorAll('[data-act="copy"],[data-share],.vshare,.go-share').forEach(hide);
                    root.querySelectorAll('a[href]').forEach(function (a) { if (HREF.test(a.getAttribute('href'))) hide(a); });
                    root.querySelectorAll('button,a').forEach(function (b) { if (TEXT.test((b.textContent || '').trim())) hide(b); });
                    root.querySelectorAll('h2,h3,h4').forEach(function (h) { if (TITLE.test((h.textContent || '').trim())) hide(h.closest('.card') || h); });
                    root.querySelectorAll('.small,small').forEach(function (s) { if (HINT.test(s.textContent || '')) hide(s); });
                }
                function start() {
                    clean(document);
                    var busy = false;
                    new MutationObserver(function () {
                        if (busy) return;
                        busy = true;
                        requestAnimationFrame(function () { clean(document); busy = false; });
                    }).observe(document.body, { childList: true, subtree: true });
                }
                if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
            })();
        </script>
    @endunless
</head><body><div id="app"></div><div id="toast" class="toast" hidden></div>
<script>
    window.__CAREER_ADMIN = @json($adminMode);
    window.__CAREER_ROLE = @json($userRole);
    window.__CAREER_STATE = {{ \Illuminate\Support\Js::from($careerState) }};
    window.__CAREER_BR = {{ \Illuminate\Support\Js::from($careerBranches) }};
    window.__CAREER_REVISION = @json($careerRevision);
    window.__CAREER_CSRF = {{ \Illuminate\Support\Js::from(csrf_token()) }};
    window.__CAREER_SYNC_URL = {{ \Illuminate\Support\Js::from(route('admin.career.original.sync')) }};
    window.__CAREER_ADMIN_URL = {{ \Illuminate\Support\Js::from(route('admin.career.index')) }};
    window.__CAREER_APPLY_BASE = {{ \Illuminate\Support\Js::from(url('/career/vacancies')) }};
    window.__CAREER_TOKEN_BASE = {{ \Illuminate\Support\Js::from(url('/career/respond')) }};
    window.__CAREER_CV_BASE = {{ \Illuminate\Support\Js::from(url('/admin/career/candidates')) }};
    if(!location.hash){location.replace(location.pathname+location.search+(window.__CAREER_ADMIN?'#admin-vacancies':'#home'));}
</script>
<script src="{{ asset('career/js/giftoy-latest-exact.js') }}?v=19-full-interview-questions" defer></script>
<script src="{{ asset('career/js/gm-back.js') }}?v={{ @filemtime(public_path('career/js/gm-back.js')) ?: 1 }}"></script>
</body></html>