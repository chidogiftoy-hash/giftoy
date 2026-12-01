/* Receipt drafts use server revisions; unsent camera captures survive reload in IndexedDB. */
(() => {
    'use strict';
    const keys = ['cash', 'tbc', 'bog'], labels = { cash: 'ნაღდი', tbc: 'TBC ბანკი', bog: 'საქართველოს ბანკი', deposit: 'ჩარიცხვის ქვითარი' }, $ = id => document.getElementById(id);
    let ctx = null, localId = null, chain = Promise.resolve(), pending = 0, error = '', edits = {}, photos = [], timers = {}, stream = null, camera = null, handoverBusy = false, preparingPhotos = 0;
    const priorRender = render, priorSave = saveStage, priorDue = expectedDue, priorBox = recommendationBox;
    const dbp = new Promise((resolve, reject) => { const r = indexedDB.open('vanilla-cash-receipt-captures', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'uploadId' }); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
    dbp.catch(() => { });
    async function photoStore(action, value) { const db = await dbp; return new Promise((resolve, reject) => { const tx = db.transaction('photos', action === 'getAll' ? 'readonly' : 'readwrite'); const r = tx.objectStore('photos')[action](value); tx.oncomplete = () => resolve(r.result); tx.onerror = () => reject(tx.error); }); }
    function cacheKey() { return 'vanilla-cash-receipt-edits-' + ctx.id; }
    function keep() { try {
        localStorage.setItem(cacheKey(), JSON.stringify(edits));
    }
    catch { } }
    async function request(body) { if (!ctx?.id || ctx.id !== current()?.id)
        throw Error('სმენა ჯერ არ ჩატვირთულა. სცადეთ ხელახლა.');
        const path = 'employee/receipts' + (body ? '' : '?id=' + encodeURIComponent(ctx.id) + (live ? '' : '&demo=1')); try {
        const data = await liveApi(path, body ? { ...body, id: ctx.id, version: ctx.version, demo: !live } : undefined);
        accept(data.shift);
        return ctx;
    }
    catch (e) {
        if (e.status === 409) {
            try {
                accept((await liveApi('employee/receipts?id=' + encodeURIComponent(ctx.id) + (live ? '' : '&demo=1'))).shift);
            }
            catch { }
        }
        throw e;
    } }
    function accept(sh) { if (!sh?.id || sh.id !== current()?.id)
        throw Error('აქტიური სმენა შეიცვალა. განაახლეთ გვერდი.');
        ctx = sh; const c = current(); if (c && localId === c.id) {
        c.receipts = sh.receipts;
        if (live)
            Object.assign(c, sh);
    } }
    async function ensure(force = false) { const c = current(); if (!c)
        throw Error('აქტიური სმენა ვერ მოიძებნა'); if (ctx?.version && localId === c.id && !force)
        return; localId = c.id; let id = c.id; if (!live)
        throw Error('ჯერ დაელოდეთ თანამშრომლის პროფილის ჩატვირთვას'); ctx = { id }; await request(); try {
        edits = JSON.parse(localStorage.getItem(cacheKey()) || '{}');
    }
    catch {
        edits = {};
    } try {
        photos = (await photoStore('getAll')).filter(p => p.shiftId === ctx.id);
    }
    catch {
        photos = [];
    } if (ctx.receipts?.completedAt) {
        for (const k of [...keys, 'comment'])
            delete edits[k];
        photos = photos.filter(p => p.category === 'deposit');
    } if (ctx.depositCompletedAt) {
        edits = {};
        photos = [];
    } keep(); }
    function queue(body) { pending++; updateUI(); const job = chain.catch(() => { }).then(() => request(body)); chain = job; return job.catch(e => { error = e.message; throw e; }).finally(() => { pending--; updateUI(); }); }
    function amount(v) { const s = String(v).trim().replace(',', '.'); return /^\d+(\.\d{0,2})?$/.test(s) && Number(s) <= 1000000 ? Math.round(Number(s) * 100) : null; }
    function value(k) { return Object.hasOwn(edits, k) ? edits[k] : ctx?.receipts?.amounts[k] == null ? '' : (ctx.receipts.amounts[k] / 100).toFixed(2); }
    const isDeposit = () => draft().phase === 'deposit';
    function ready() { if (handoverBusy || preparingPhotos || !ctx?.receipts)
        return false; if (isDeposit())
        return !!ctx && !pending && !error && !Object.keys(edits).length && !photos.length && Array.isArray(ctx.withdrawnSelection); return !!ctx && !pending && !error && !Object.keys(edits).length && !photos.length && Number.isSafeInteger(ctx.receipts.amounts.cash) && ctx.receipts.amounts.cash >= 0; }
    function updateUI() { if (isDeposit()) {
        updateDeposit();
        return;
    } if (!$('receiptContinue'))
        return; $('receiptContinue').disabled = !ready(); $('receiptSync').textContent = pending ? 'ინახება…' : error ? 'შეცდომა' : !ctx ? 'იტვირთება…' : Object.keys(edits).length ? 'შესანახია' : (window.GIFTOY_CONFIG?.mode === 'demo' ? 'ამ ბრაუზერში შენახულია' : 'სერვერზე შენახულია'); $('receiptSync').className = 'receipt-sync' + (error ? ' error' : ''); $('receiptGate').textContent = error || (!ctx ? 'მონაცემები იტვირთება…' : ready() ? 'ყველა სავალდებულო მონაცემი შენახულია' : 'შეავსეთ ნაღდი გაყიდვების თანხა. თუ ნაღდი გაყიდვა არ ყოფილა, ჩაწერეთ 0.'); $('receiptRetry').hidden = !error; keys.forEach(k => { photoRow(k); const p = ctx?.receipts?.photos.filter(p => p.category === k && !p.deletedAt) || []; const status = $('receiptStatus-' + k); status.className = 'category-status';
        status.textContent = Object.hasOwn(edits, k) ? 'ინახება…' : ctx?.receipts?.amounts[k] == null ? (k === 'cash' ? 'სავალდებულო' : 'არასავალდებულო') : 'შენახულია'; }); }
    function photoRow(k) { const p = ctx?.receipts?.photos.filter(p => p.category === k && !p.deletedAt) || []; const row = $('receiptPhotos-' + k); row.innerHTML = p.map(p => GiftoyCamera.thumbnail(p.id, employeeFileUrl(p.id), 'ატვირთულია')).join('') + photos.filter(p => p.category === k).map(p => GiftoyCamera.thumbnail(p.uploadId, p.data, p.failed ? 'შეცდომა' : 'იტვირთება')).join(''); row.querySelectorAll('[data-open]').forEach(b => b.onclick = () => viewPhoto(b.dataset.open)); row.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => removePhoto(b.dataset.remove)); }

    function draw() { document.body.classList.add('receipt-flow'); $('body').innerHTML = `<div class="receipt-content"><div class="receipt-title"><div><h2>ჩეკების დაფიქსირება</h2><p>ნაღდი გაყიდვების თანხა მიუთითეთ დაბრუნებების გამოკლებამდე. ბანკების თანხები სურვილისამებრ დაამატეთ. ყოველ მითითებულ თანხას ჩეკის ფოტო უნდა ახლდეს — უფოტოდ მენეჯერთან შეცდომად გამოჩნდება.</p></div><span id="receiptSync" role="status"></span></div>${keys.map(k => `<section class="receipt-category ${k}"><div class="receipt-cat-top"><label class="receipt-cat-label" for="receiptAmount-${k}"><img class="payment-logo" src="assets/payment-${k}.svg" alt="">${labels[k]}</label><span class="category-status" id="receiptStatus-${k}"></span></div><div class="receipt-money"><input id="receiptAmount-${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${esc(value(k))}" aria-required="${k === 'cash'}"><span>₾</span></div><div class="receipt-sources" data-category="${k}">${GiftoyCamera.receiptPicker()}</div><div class="receipt-photos" id="receiptPhotos-${k}"></div></section>`).join('')}<div class="receipt-comment"><label for="receiptComment">კომენტარი <span>(არასავალდებულო)</span></label><textarea id="receiptComment" maxlength="4000" rows="2" placeholder="დამატებითი ინფორმაცია…">${esc(edits.comment ?? ctx?.receipts?.comment ?? '')}</textarea></div></div><div class="receipt-footer"><button id="receiptContinue" class="primary" disabled>შენახვა და გაგრძელება →</button><p id="receiptGate" class="receipt-gate" role="status"></p><button id="receiptRetry" class="receipt-retry" hidden>ხელახლა შენახვა</button></div>`; document.querySelectorAll('[data-category].receipt-sources').forEach(group => {
        group.onchange = event => {
            const input = event.target;
            if (input.files?.[0]) openCamera(group.dataset.category, undefined, input.files[0], input.dataset.receiptSource);
            input.value = '';
        };
    }); keys.forEach(k => $('receiptAmount-' + k).oninput = e => edit(k, e.target.value)); $('receiptComment').oninput = e => edit('comment', e.target.value); $('receiptRetry').onclick = retry; $('receiptContinue').onclick = next; updateUI(); }
    function drawDeposit() { document.body.classList.add('receipt-flow'); $('body').innerHTML = `<div class="receipt-content"><div class="receipt-title"><div><h2>ჩარიცხვის ქვითრის ფოტო</h2><p>ატვირთეთ ჩარიცხვის ქვითრის ფოტო — უფოტოდ მენეჯერთან შეცდომად გამოჩნდება. შეიძლება რამდენიმე ფოტოც.</p></div><span id="depositSync" class="receipt-sync" role="status"></span></div><section class="receipt-category deposit-category"><div id="depositSources" class="receipt-sources">${GiftoyCamera.receiptPicker('ფოტოს ატვირთვა')}</div><div class="receipt-photos" id="receiptPhotos-deposit"></div></section><div class="receipt-comment"><label for="depositComment">კომენტარი <span>(არასავალდებულო)</span></label><textarea id="depositComment" rows="2" maxlength="4000" placeholder="დამატებითი ინფორმაცია…">${esc(edits.depositComment ?? ctx?.receipts?.depositComment ?? '')}</textarea></div></div><div class="receipt-footer"><button id="depositFinish" class="primary" disabled>სმენის დასრულება ✓</button><p class="receipt-gate" id="depositGate" role="status"></p><button id="depositRetry" class="receipt-retry" hidden>ხელახლა შენახვა</button><div class="deposit-next-shift"><button id="depositNewShift" class="primary deposit-new-shift" disabled>ახალი სალაროს გახსნა →</button><p>მიმდინარე სალაროს გადაბარება შეინახება და ახალი სმენის დათვლას დაიწყებთ. ჩარიცხვა ცალკე მიმდინარე საქმედ დარჩება.</p></div><p class="deposit-hint">ქვითარი მოგვიანებითაც შეგიძლიათ ატვირთოთ დასახური სალაროების სიიდან.</p></div>`; $('depositSources').onchange = event => {
        const input = event.target, file = input.files?.[0];
        if (file) openCamera('deposit', undefined, file, input.dataset.receiptSource);
        input.value = '';
    }; $('depositComment').oninput = e => edit('depositComment', e.target.value); $('depositRetry').onclick = retry; $('depositFinish').onclick = finish; $('depositNewShift').onclick = () => handoverWithoutReceipt(true); updateDeposit(); }
    function updateDeposit() { if (!$('depositFinish'))
        return; photoRow('deposit'); $('depositSources').querySelectorAll('input').forEach(input => input.disabled = handoverBusy || !!ctx?.depositCompletedAt); $('depositComment').readOnly = handoverBusy || !!ctx?.depositCompletedAt; $('receiptPhotos-deposit').querySelectorAll('button').forEach(n => n.disabled = handoverBusy); if (ctx?.depositCompletedAt) {
        $('depositSources').hidden = true;
        $('depositComment').readOnly = true;
        $('receiptPhotos-deposit').querySelectorAll('.receipt-add,.no-photo,.photo-remove').forEach(n => n.hidden = true);
    } $('depositFinish').disabled = !ready(); $('depositNewShift').disabled = handoverBusy || preparingPhotos > 0 || pending > 0 || !ctx?.withdrawnSelection; $('depositNewShift').textContent = handoverBusy ? 'ინახება…' : 'ახალი სალაროს გახსნა →'; $('depositSync').textContent = pending ? 'ინახება…' : error ? 'შეცდომა' : Object.keys(edits).length ? 'შესანახია' : 'შენახულია'; $('depositGate').textContent = error || (ready() ? 'მონაცემები შენახულია — შეგიძლიათ დაასრულოთ' : 'დაელოდეთ ცვლილებების შენახვას.'); $('depositRetry').hidden = !error; }
    async function closeForHandover(openNew = false) {
        const shiftId = current()?.id;
        if (!shiftId || !Array.isArray(ctx?.withdrawnSelection))
            throw Error('სალაროს მონაცემები ჯერ არ ჩატვირთულა');
        draft().phase = 'withdraw';
        draft().withdrawn = [...ctx.withdrawnSelection];
        persist();
        await priorSave();
        // The save layer reports network errors itself. Only move on after a confirmed close.
        if (current() || draft().phase !== 'completed') {
            if (current()?.id === shiftId) {
                draft().phase = 'deposit';
                persist();
                render();
            }
            return;
        }
        if (openNew) {
            newShift();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    async function finish() { if (!ready())
        return; handoverBusy = true; updateUI(); try {
        await queue({ action: 'deposit-complete' });
        await closeForHandover();
    }
    catch (e) {
        draft().phase = 'deposit';
        persist();
        error = e.message;
        render();
    }
    finally {
        handoverBusy = false;
        updateUI();
    } }
    async function handoverWithoutReceipt(openNew = false) { if (handoverBusy)
        return; if (pending || error || Object.keys(edits).length || photos.length)
        return toast('ჯერ შეინახეთ მიმდინარე ქვითრის ცვლილებები'); handoverBusy = true; updateUI(); try {
        await closeForHandover(openNew);
    }
    catch (e) {
        draft().phase = 'deposit';
        persist();
        toast(e.message);
        render();
    }
    finally {
        handoverBusy = false;
        updateUI();
    } }
    function edit(k, v) { if (handoverBusy)
        return; if ((k === 'depositComment' ? ctx?.depositCompletedAt : ctx?.receipts?.completedAt))
        return; edits[k] = v; keep(); error = ''; clearTimeout(timers[k]); timers[k] = setTimeout(() => saveEdit(k).catch(() => { }), 250); updateUI(); }
    async function saveEdit(k) { if (!ctx?.version || ctx.id !== current()?.id) await ensure(); clearTimeout(timers[k]); if (!Object.hasOwn(edits, k))
        return; const v = edits[k]; if (!['comment', 'depositComment'].includes(k) && amount(v) === null && v !== '') {
        error = 'თანხა ჩაწერეთ მაქსიმუმ ორი ათწილადი ნიშნით';
        updateUI();
        return;
    } await queue(k === 'depositComment' ? { action: 'deposit-comment', comment: v } : k === 'comment' ? { action: 'comment', comment: v } : { action: 'amount', category: k, value: amount(v) }); if (edits[k] === v) {
        delete edits[k];
        keep();
    } updateUI(); }
    async function retry() { if (!current()) return; const reload = !ctx?.receipts; try { await ensure(); if (reload) render(); } catch(e) { error = e.message; updateUI(); return; } error = ''; for (const k of Object.keys(edits)) {
        try {
            await saveEdit(k);
        }
        catch {
            return;
        }
    } for (const p of [...photos]) {
        try {
            await upload(p);
        }
        catch {
            return;
        }
    } updateUI(); }
    async function next() { if (!ready())
        return; try {
        await queue({ action: 'continue' });
        draft().phase = 'withdraw';
        persist();
        render();
        window.scrollTo(0, 0);
    }
    catch {
        updateUI();
    } }
    async function upload(p) { p.failed = false; updateUI(); try {
        await queue({ action: 'photo', ...p });
        await photoStore('delete', p.uploadId);
        photos = photos.filter(x => x.uploadId !== p.uploadId);
    }
    catch (e) {
        p.failed = true;
        await photoStore('put', p).catch(() => { });
        throw e;
    }
    finally {
        updateUI();
    } }
    async function removePhoto(id) { if (handoverBusy || pending)
        return; try {
        const p = photos.find(p => p.uploadId === id);
        if (p) {
            await photoStore('delete', id);
            photos = photos.filter(p => p.uploadId !== id);
            error = '';
        }
        else
            await queue({ action: 'delete', fileId: id });
        document.querySelector('.receipt-viewer')?.remove();
        updateUI();
    }
    catch (e) {
        toast(e.message);
    } }
    function viewPhoto(id) {
        const local = photos.find(photo => photo.uploadId === id);
        const photo = local || ctx?.receipts?.photos.find(item => item.id === id);
        if (!photo) return;
        const viewer = document.createElement('dialog');
        viewer.className = 'receipt-viewer';
        viewer.setAttribute('aria-label', 'ჩეკის ფოტო · ' + labels[photo.category]);
        viewer.innerHTML = `<header><strong>${labels[photo.category]}</strong><button type="button" data-close>დახურვა ×</button></header>
            <img alt="ჩეკის სრული ფოტო" src="${esc(local ? photo.data : employeeFileUrl(id))}">
            <footer>${local ? '<button data-retry>ხელახლა ატვირთვა</button>' : '<div class="receipt-sources">' + GiftoyCamera.receiptPicker('ფოტოს შეცვლა') + '</div>'}
            <button data-delete>ფოტოს წაშლა</button></footer>`;
        document.body.append(viewer);
        viewer.onclose = () => viewer.remove();
        viewer.querySelector('[data-close]').onclick = () => viewer.close();
        viewer.querySelector('[data-delete]').onclick = () => removePhoto(id);
        viewer.onchange = event => {
            const input = event.target, file = input.files?.[0];
            if (!file) return;
            viewer.close();
            openCamera(photo.category, id, file, input.dataset.receiptSource);
        };
        if (local) viewer.querySelector('[data-retry]').onclick = () => {
            viewer.close();
            if (local.failed) upload(local).catch(() => {});
        };
        viewer.showModal();
    }
    function closeCamera() { camera?.remove(); camera = null; stream?.getTracks().forEach(t => t.stop()); stream = null; }
    async function openCamera(category, replaceId, file, source) { if (handoverBusy || (category === 'deposit' ? ctx?.depositCompletedAt : ctx?.receipts?.completedAt))
        return; preparingPhotos++; updateUI(); try {
        const shiftId = current()?.id;
        await ensure();
        if (!shiftId || ctx?.id !== shiftId) return;
        const context = { title: labels[category], branchName: liveBranch?.name || window.GIFTOY_EMPLOYEE?.branchName, employeeName: employee().name };
        const capture = file ? await GiftoyCamera.prepareReceipt(file, source, context) : await GiftoyCamera.capture(context);
        if (!capture || ctx?.id !== shiftId)
            return;
        const p = { uploadId: crypto.randomUUID(), shiftId: ctx.id, category, replaceId, ...capture };
        await photoStore('put', p);
        photos.push(p);
        updateUI();
        upload(p).catch(() => { });
    }
    catch (e) {
        toast(e.message);
    } finally { preparingPhotos--; updateUI(); } }
    let loadingShift = null;
    function loadReceiptScreen() {
        const id = current()?.id;
        if (ctx?.id === id && ctx?.receipts) return;
        document.querySelectorAll('.receipt-content input, .receipt-content textarea, .receipt-content button').forEach(control => control.disabled = true);
        if (!id || loadingShift === id) return;
        loadingShift = id;
        ensure().then(() => {
            if (current()?.id === id && ['receipts','deposit'].includes(draft().phase)) {
                error = '';
                render();
            }
        }).catch(e => { error = e.message; updateUI(); }).finally(() => {
            if (loadingShift === id) loadingShift = null;
        });
    }
    render = function () { document.body.classList.remove('receipt-flow'); priorRender(); if (typeof bootReady !== 'undefined' && (!bootReady || (!live && !demoAdmin)))
        return; const phase = draft().phase; if (['departure', 'receipts', 'withdraw', 'deposit'].includes(phase)) {
        $('steps').innerHTML = ['დათვლა', 'ჩეკები', 'თანხის აღება', 'ქვითარი და დასრულება'].map((label, i) => `<div class="step ${i === ['departure', 'receipts', 'withdraw', 'deposit'].indexOf(phase) ? 'active' : ''}"><i>${i < ['departure', 'receipts', 'withdraw', 'deposit'].indexOf(phase) ? '✓' : i + 1}</i>${label}</div>`).join('');
    } if (phase === 'receipts')
        draw(); if (phase === 'deposit')
        drawDeposit(); if (phase === 'receipts' || phase === 'deposit') loadReceiptScreen(); if (phase === 'withdraw') {
        const b = document.querySelector('.actions .primary');
        if (b)
            b.textContent = 'შემდეგი · სალაროს გადაბარება';
    } if (phase === 'departure') {
        const b = document.querySelector('.actions .primary');
        if (b)
            b.textContent = 'შემდეგი · ჩეკების დაფიქსირება →';
    } };
    saveStage = async function () { const phase = draft().phase; if (typeof bootReady !== 'undefined' && !bootReady)
        return toast('ანგარიშის შემოწმება მიმდინარეობს'); if (phase === 'departure') {
        if (pending)
            return;
        try {
            if (live) {
                await syncBeforeHandover();
                if (operationQueue().length)
                    throw Error('ჯერ გააგზავნეთ შენახული სალაროს ოპერაციები');
            }
            await ensure(true);
            draft().counts = D.map((_, i) => draft().counts[i] || 0);
            try { await queue({ action: 'count', counts: draft().counts }); }
            catch (e) {
                if (e.status !== 422 || !/ნაკლებია/.test(e.message)) throw e;
                error = '';
                // less than was received at the opening: the person re-counts, or confirms that this is really what is in the register
                const agreed = await warnDialog('დათვლილი თანხა ნაკლებია, ვიდრე სმენის დაწყებისას ჩაიბარეთ',
                    '<p>ახლა დათვლილია <b>' + money(sum(draft().counts)) + '</b>. შეიძლება კუპიურა გამოგრჩათ — გადათვალეთ სალარო.</p><p>თუ სალაროში ნამდვილად ამდენია, დაადასტურეთ: დანაკლისი თქვენს სმენაზე დაფიქსირდება და მენეჯერი დაინახავს.</p>',
                    'გადავთვლი', 'ვადასტურებ, ამდენია');
                if (!agreed) return;
                await queue({ action: 'count', counts: draft().counts, confirmShort: true });
            }
            draft().phase = 'receipts';
            persist();
            render();
            window.scrollTo(0, 0);
        }
        catch (e) {
            toast(e.message);
        }
    }
    else if (phase === 'withdraw') {
        if (handoverBusy) return;
        // What is due has to be taken out before the cash is handed over; notes that were not counted cannot be taken.
        const due = expectedDue(), least = due === null ? 0 : recommendation(draft().counts, due, 0.5).total, chosen = sum(draft().withdrawn);
        const extra = D.findIndex((_, i) => (draft().withdrawn[i] || 0) > (draft().counts[i] || 0));
        const line = document.getElementById('selectedWithdrawal');
        line?.classList.remove('required');
        let confirmLess = false;
        if (extra >= 0) {
            line?.classList.add('required');
            await warnDialog('ასაღებად მეტია მითითებული, ვიდრე სალაროში დათვალეთ', '<p>' + (D[extra] >= 1 ? D[extra] + '-ლარიანი' : Math.round(D[extra] * 100) + '-თეთრიანი') + ' იმაზე მეტია არჩეული, ვიდრე დათვლისას შეიყვანეთ. შეასწორეთ რაოდენობა.</p>', 'შევასწორებ');
            (document.querySelector('.deposit-box') || line)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        if (chosen + 1e-9 < least) {
            line?.classList.add('required');
            // what is due was not taken out: go back, or confirm that only this much is being taken
            const agreed = await warnDialog(chosen > 0 ? 'ჩასარიცხი თანხა სრულად არ გაგაქვთ' : 'ჩასარიცხი თანხა არ გაგაქვთ',
                '<p>ჩასარიცხად უნდა აიღოთ <b>' + money(least) + '</b>, არჩეულია <b>' + money(chosen) + '</b>.</p><p>შეიყვანეთ ასაღები კუპიურები. თუ ნამდვილად ' + (chosen > 0 ? 'მხოლოდ ამდენს იღებთ' : 'არაფერს იღებთ') + ', დაადასტურეთ: დარჩენილი თანხა სალაროში რჩება და მენეჯერი ამას დაინახავს.</p>',
                'შევიყვან', chosen > 0 ? 'ვადასტურებ, ამდენს ვიღებ' : 'ვადასტურებ, არ ვიღებ');
            if (!agreed) { (document.querySelector('.deposit-box') || line)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
            line?.classList.remove('required');
            confirmLess = true;
        }
        handoverBusy = true;
        try {
            await ensure();
            if (!ctx.receipts?.completedAt) {
                draft().phase = 'receipts';
                persist();
                render();
                return;
            }
            await queue({ action: 'withdrawal', withdrawn: D.map((_, i) => draft().withdrawn[i] || 0), ...(confirmLess ? { confirmLess: true } : {}) });
            await closeForHandover();
            window.scrollTo(0, 0);
        }
        catch (e) {
            toast(e.message);
        } finally { handoverBusy = false; updateUI(); }
    }
    else
        await priorSave(); };
    expectedDue = function () { const r = current()?.receipts; if (r?.completedAt) {
        draft().depositDue = Math.max(0, r.amounts.cash + (current()?.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0)) / 100;
        return draft().depositDue;
    } return priorDue(); };
    async function restore() { if (typeof bootReady !== 'undefined' && (!bootReady || (!live && !demoAdmin)))
        return; if (!current())
        return; try {
        await ensure(true);
        if (['receipts', 'withdraw', 'deposit'].includes(ctx.flowPhase)) {
            draft().phase = ctx.flowPhase;
            draft().counts = ctx.counted || draft().counts;
            draft().withdrawn = ctx.withdrawnSelection || draft().withdrawn;
            persist();
            render();
        }
        if (Object.keys(edits).length || photos.length) {
            if (['receipts', 'withdraw', 'deposit'].includes(draft().phase)) {
                if (!isDeposit())
                    draft().phase = 'receipts';
                render();
                await retry();
            }
        }
    }
    catch (e) {
        if (['receipts', 'deposit'].includes(draft().phase)) {
            error = e.message;
            render();
        }
    } }
    const priorSwitch = switchEmployee;
    switchEmployee = function (id) { if (pending || Object.keys(edits).length || photos.length) {
        toast('ჯერ შეინახეთ მიმდინარე ცვლილებები');
        return;
    } closeCamera(); ctx = null; localId = null; error = ''; priorSwitch(id); restore(); };
    window.addEventListener('giftoy-ready', restore);
    window.addEventListener('online', () => retry());
    window.addEventListener('pagehide', closeCamera);
    document.addEventListener('visibilitychange', () => { if (document.hidden)
        closeCamera(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') {
        closeCamera();
        document.querySelector('.receipt-viewer')?.remove();
    } });
    window.addEventListener('beforeunload', e => { if (pending || Object.keys(edits).length || photos.length) {
        e.preventDefault();
        e.returnValue = '';
    } });
    render();
})();
