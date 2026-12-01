/*
 * Giftoy სალარო — ადმინ პანელში (Blade) ჩაშენების დამხმარე. v44-ის ფაილებს არ ცვლის.
 *
 * 1) body-ში ჩასმული სალაროს დიალოგები (კამერა, ფოტოს ნახვა, ოპერაციები) გადადის #gcash-portal-ში,
 *    რომ სალაროს სტილები მათზეც გავრცელდეს (CSS მხოლოდ #gcash / #gcash-portal-ის შიგნით მოქმედებს).
 * 2) ფარდობითი ბმულები (assets/..., brand/..., employee.html, admin.html) → სწორი მისამართი,
 *    რადგან გვერდი ახლა /admin/cash/...-ზეა და არა /cash-ui/cash/...-ზე.
 */
(function (root) {
    'use strict';
    const embed = root.GIFTOY_EMBED || {};
    const assetBase = String(embed.assetBase || '/cash-ui/cash/').replace(/\/?$/, '/');
    const sharedBase = String(embed.sharedBase || assetBase.replace(/cash\/$/, 'shared/')).replace(/\/?$/, '/');
    const links = embed.links || {};
    const doc = root.document;

    function mapUrl(value) {
        if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/|#|\{)/i.test(value)) return null;
        const page = /^(?:\.\.\/)?(employee|admin|index|my-history)\.html(.*)$/.exec(value);
        if (page) {
            const target = links[page[1] === 'admin' ? 'admin' : 'employee'];
            return target ? target + page[2] : null;
        }
        if (/^\.\.\/shared\//.test(value)) return sharedBase + value.slice(10);
        if (/^(?:assets|brand|vendor)\//.test(value) || /^[\w-]+\.(?:svg|png|webp|jpe?g|ico)$/i.test(value)) return assetBase + value;
        return null;
    }

    const pattern = /\b(src|href)=(["'])((?:\.\.\/)?(?:assets\/|brand\/|vendor\/|shared\/|employee\.html|admin\.html|index\.html|my-history\.html)[^"']*)\2/g;
    function fixHtml(html) {
        if (typeof html !== 'string' || html.indexOf('.html') === -1 && html.indexOf('assets/') === -1 && html.indexOf('brand/') === -1 && html.indexOf('vendor/') === -1 && html.indexOf('shared/') === -1) return html;
        return html.replace(pattern, (all, attr, q, url) => {
            const mapped = mapUrl(url);
            return mapped ? attr + '=' + q + mapped + q : all;
        });
    }

    // innerHTML / outerHTML / insertAdjacentHTML
    for (const prop of ['innerHTML', 'outerHTML']) {
        const desc = Object.getOwnPropertyDescriptor(Element.prototype, prop);
        if (desc?.set) {
            Object.defineProperty(Element.prototype, prop, {
                configurable: true, enumerable: desc.enumerable, get: desc.get,
                set(value) { desc.set.call(this, fixHtml(value)); }
            });
        }
    }
    const insertAdjacentHTML = Element.prototype.insertAdjacentHTML;
    Element.prototype.insertAdjacentHTML = function (position, html) { return insertAdjacentHTML.call(this, position, fixHtml(html)); };

    // დარჩენილი src/href ატრიბუტები (მაგ. setAttribute-ით)
    function fixNode(node) {
        if (node.nodeType !== 1 || !node.closest('#gcash,#gcash-portal')) return;
        for (const el of [node, ...node.querySelectorAll('[src],[href]')]) {
            for (const attr of ['src', 'href']) {
                const mapped = mapUrl(el.getAttribute(attr));
                if (mapped) el.setAttribute(attr, mapped);
            }
        }
    }

    function portal() {
        let el = doc.getElementById('gcash-portal');
        if (!el) {
            el = doc.createElement('div');
            el.id = 'gcash-portal';
            el.className = (doc.getElementById('gcash')?.className || 'gcash suite-embedded');
            doc.body.appendChild(el);
        }
        return el;
    }
    const belongsToCash = node => node instanceof HTMLDialogElement || ['cash-demo-banner', 'confirm-overlay'].some(c => node?.classList?.contains(c));

    function patchBody() {
        const body = doc.body;
        if (!body || body.__gcashPatched) return;
        body.__gcashPatched = true;
        const append = body.append, prepend = body.prepend, appendChild = body.appendChild;
        body.append = function (...nodes) {
            const own = nodes.filter(belongsToCash);
            if (own.length) portal().append(...own);
            const rest = nodes.filter(n => !belongsToCash(n));
            return rest.length ? append.apply(this, rest) : undefined;
        };
        body.prepend = function (...nodes) {
            const own = nodes.filter(belongsToCash);
            if (own.length) portal().prepend(...own);
            const rest = nodes.filter(n => !belongsToCash(n));
            return rest.length ? prepend.apply(this, rest) : undefined;
        };
        body.appendChild = function (node) { return belongsToCash(node) ? portal().appendChild(node) : appendChild.call(this, node); };
        // #gcash არის container (container query-სთვის), ამიტომ position:fixed ელემენტები (შეტყობინება/toast)
        // ფანჯრის მიმართ რომ დარჩეს, გადადის #gcash-portal-ში.
        const box = portal();
        doc.querySelectorAll('#gcash .toast, #gcash #toast').forEach(el => box.append(el));
        const scope = doc.getElementById('gcash');
        if (scope) fixNode(scope);
        new MutationObserver(records => records.forEach(r => {
            if (r.type === 'attributes') fixNode(r.target);
            else r.addedNodes.forEach(fixNode);
        })).observe(body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'href'] });
    }

    // დინამიურად ჩატვირთული ბიბლიოთეკები (vendor/html2canvas.min.js, vendor/jspdf.umd.min.js — PDF ექსპორტი)
    const headAppend = doc.head.appendChild;
    doc.head.appendChild = function (node) {
        if (node?.tagName === 'SCRIPT') {
            const src = node.getAttribute('src');
            if (src && /^vendor\//.test(src)) node.setAttribute('src', assetBase + src);
        }
        return headAppend.call(this, node);
    };

    if (doc.body) patchBody();
    else doc.addEventListener('DOMContentLoaded', patchBody, { once: true });
})(window);
