(() => {
    'use strict';
    const $ = id => document.getElementById(id), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const money = v => v == null ? '—' : (v / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₾';
    const date = v => v ? window.GiftoyCashDomain.fmtDate(v) : '—', dayLabel = d => window.GiftoyCashDomain.fmtDay(d);
    const day = v => new Date(Date.parse(v) + 14400000).toISOString().slice(0, 10), currentMonth = () => day(new Date().toISOString()).slice(0, 7);
    const labels = { matched: 'ემთხვევა', difference: 'სხვაობაა', missing: 'მონაცემი აკლია', pending: 'გადაბარებას ელოდება', investigating: 'მოწმდება', resolved: 'განხილვა დასრულებულია', active: 'მიმდინარე', suspended: 'შეჩერებული', approved: 'დადასტურებული', rejected: 'უარყოფილი', high: 'მაღალი პრიორიტეტი', medium: 'შესამოწმებელია', low: 'ინფორმაცია', employee: 'თანამშრომელი', admin: 'ადმინისტრატორი', manager: 'მენეჯერი', reviewer: 'განმხილველი', resolve: 'განხილვის დასრულება', adjustment: 'თანხის შესწორება', exception: 'გამონაკლისით დახურვა', reopen: 'თვის ხელახლა გახსნა', correction: 'ველების შესწორება', recovery: 'ნაშთის აღდგენა', counting: 'დათვლის შეცდომა', technical: 'ტექნიკური პრობლემა', documents: 'დოკუმენტის ნაკლებობა', unexplained: 'დაუდგენელი სხვაობა', other: 'სხვა', addition: 'თანხის დამატება', refund: 'დაბრუნება', expense: 'ხარჯი', withdrawal: 'შუალედური გატანა' };
    const pill = (key, label) => `<span class="pill ${esc(key)}">${esc(label || labels[key] || key)}</span>`;
    const titles = { overview: ['სალაროს მოქმედებები', 'ერთი ჩანაწერი — სრული სმენა, ჩაბარებიდან დასრულებამდე.'], risks: ['სმენების ისტორია', 'აირჩიეთ სალარო ან თანამშრომელი და ნახეთ მოქმედებები დღეების მიხედვით.'], reports: ['თვის ანგარიშები', 'დანაკლისი და ზედმეტობა თითოეული თანამშრომლის მიხედვით.'], staff: ['თანამშრომლები', 'ახალი თანამშრომელი ავტომატურად ჩნდება. თქვენ მხოლოდ სამუშაოზე დაშვებას ადასტურებთ.'], settings: ['დამატებით', 'ობიექტები, დასადასტურებელი ცვლილებები და ისტორია.'], branches: ['ობიექტები', 'დაამატეთ მხოლოდ ობიექტის სახელი.'], approvals: ['დასადასტურებელი ცვლილებები', 'ფინანსურ შესწორებას მეორე უფლებამოსილი პირი ადასტურებს.'], audit: ['ცვლილებების ისტორია', 'ყველა მოქმედება ავტომატურად ინახება.'], backups: ['სარეზერვო ასლები', 'შენახული მონაცემები და აღდგენა.'] };
    const directoryAccounts = !!(window.ChidoCashDemo || window.GIFTOY_CONFIG?.serverAuth);
    const viewOnly = new URLSearchParams(location.search).get('viewOnly') === '1', viewBranch = new URLSearchParams(location.search).get('branch') || '';
    let viewInit = false, viewChecked = false;
    const isViewOnly = () => viewOnly || document.body.classList.contains('view-only');
    if (viewOnly) document.body.classList.add('view-only');
    /* საცდელი რეჟიმი ინტერფეისიდან ამოღებულია: ბრაუზერში დარჩენილი ძველი ნიშანი აღარ მოქმედებს (ადრე მის გამო ადმინი საცდელ მონაცემებს აჩვენებდა, თანამშრომლის გვერდი კი — ჩვეულებრივს). */
    try { localStorage.removeItem('vanilla-cash-giftoy-training'); } catch { }
    let trainingReady = false, autoBackupStarted = false, appliedRange = null, training = !directoryAccounts && new URLSearchParams(location.search).get('practice') === '1', shiftDay = '', scopeMode = 'all', selectedEmployees = new Set(), selectedBranches = new Set();
    function workInProgress(s) { return !s.closedAt || (Number(s.analysis.withdrawn) > 0 && !s.depositCompletedAt); }
    function caseStatus(s) {
        if (workInProgress(s)) return 'active';
        if (s.analysis.clarified) return 'correct';
        if (needsReview(s)) return 'issue';
        return 'correct';
    }
    const overviewFilters = {
        all: ['ყველა ჩანაწერი', () => true],
        active: ['მიმდინარე', s => caseStatus(s) === 'active'],
        correct: ['სწორი', s => caseStatus(s) === 'correct'],
        issue: ['არასწორი', s => caseStatus(s) === 'issue'],
        bank: ['ბანკის დასტურს ელოდება', needsBankConfirmation],
        done: ['დასრულებული საქმეები', s => !workInProgress(s)]
    };
    function moneyDifferences(s) { return [{ stage: 'arrival', label: 'ჩაბარებისას', amount: s.analysis.handoverDelta }, { stage: 'count', label: 'ნავაჭრთან შედარებით', amount: s.analysis.cashDelta }].filter(x => Number.isSafeInteger(x.amount) && x.amount !== 0); }
    function differenceTotal(s, kind) { return moneyDifferences(s).reduce((n, x) => n + Math.max(0, kind === 'shortage' ? -x.amount : x.amount), 0); }
    function differenceStage(s, kind) { return moneyDifferences(s).find(x => kind === 'shortage' ? x.amount < 0 : x.amount > 0)?.stage || 'arrival'; }
    function differenceSummary(s) { return moneyDifferences(s).map(x => `<div class="difference-amount ${x.amount < 0 ? 'shortage' : 'surplus'}"><span>${x.amount < 0 ? 'დანაკლისი' : 'ზედმეტობა'}<small>${x.label}</small></span><strong>${x.amount > 0 ? '+' : ''}${money(x.amount)}</strong></div>`).join(''); }
    const amountFilters = { shortage: ['დანაკლისის ჩაშლა', s => differenceTotal(s, 'shortage') > 0], surplus: ['ზედმეტობის ჩაშლა', s => differenceTotal(s, 'surplus') > 0] };
    function statusMenu(ss) { return `<div class="status-menu" aria-label="ჩანაწერების სტატუსი">${Object.entries(overviewFilters).filter(([key]) => !['bank', 'all', 'done'].includes(key)).map(([key, [name, test]]) => `<button data-status="${key}" class="status-tile ${key} ${status === key ? 'selected' : ''}" aria-pressed="${status === key}"><span>${name}</span><strong>${ss.filter(test).length}</strong></button>`).join('')}</div>`; }
    /* თარიღის ველები: ბრაუზერის ენის მიუხედავად ჩანს დდ.თთ.წწწწ და თარიღი კალენდრით ირჩევა.
       ველი ჩვეულებრივი (ბრაუზერისეული) რჩება: ძველ ბრაუზერში (showPicker-ის გარეშე), Firefox-ში და
       კომპიუტერზე სხვა საიტის ჩარჩოში (iframe) გახსნისას — იქ ბრაუზერი კალენდრის პროგრამულად გახსნას კრძალავს. */
    const crossFramed = (() => { if (window.top === window) return false; try { void window.top.location.href; return false; } catch { return true; } })();
    const DATE_HINT = 'დდ.თთ.წწწწ', fancyDates = typeof HTMLInputElement.prototype.showPicker === 'function' && !('MozAppearance' in document.documentElement.style) && !(crossFramed && !matchMedia('(pointer: coarse)').matches);
    if (fancyDates) document.documentElement.classList.add('fancy-dates');
    function dateShow(el) {
        const t = el?.parentElement?.querySelector('.date-text'); if (!t) return;
        t.textContent = el.value ? dayLabel(el.value) : DATE_HINT; t.classList.toggle('empty', !el.value);
        const cs = getComputedStyle(el); t.style.fontSize = cs.fontSize; t.style.paddingLeft = cs.paddingLeft;
    }
    function dateField(el) {
        if (!el || el.dataset.fancy) return; el.dataset.fancy = '1';
        const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        Object.defineProperty(el, 'value', { configurable: true, get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); dateShow(this); } });
        for (const ev of ['input', 'change']) el.addEventListener(ev, () => dateShow(el));
        if (fancyDates) {
            const pick = () => { try { el.showPicker(); } catch { } };
            el.addEventListener('click', () => { if (!matchMedia('(pointer: coarse)').matches) pick(); });
            el.addEventListener('keydown', e => { if (['Tab', 'Escape'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (e.key === 'Enter' || e.key === ' ') pick(); });
        }
        dateShow(el);
    }
    dateField($('dateFrom')); dateField($('dateTo'));
    window.addEventListener('resize', () => ['dateFrom', 'dateTo', 'shiftDay'].forEach(id => dateShow($(id))));
    /* დიაპაზონები ყოველთვის თბილისის დროით ითვლება (სერვერიც ასე ყოფს დღეებს) — მოწყობილობის სასაათო სარტყელზე არ არის დამოკიდებული. */
    const tbNow = () => new Date(Date.now() + 14400000), isoDay = d => d.toISOString().slice(0, 10);
    function defaultRange() { const t = isoDay(tbNow()); return { from: t, to: t }; }   // the manager's page opens on today
    function quickRange(k) { const now = tbNow(); let from = new Date(now), to = new Date(now); if (k === 'yesterday') { from.setUTCDate(from.getUTCDate() - 1); to = new Date(from); } else if (k === '7') from.setUTCDate(from.getUTCDate() - 6); else if (k === '30') from.setUTCDate(from.getUTCDate() - 29); else if (k === 'month') from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)); return { from: isoDay(from), to: isoDay(to) }; }
    function markQuick() { const cur = { from: $('dateFrom').value, to: $('dateTo').value }; document.querySelectorAll('[data-quick]').forEach(b => { const r = quickRange(b.dataset.quick); b.classList.toggle('active', r.from === cur.from && r.to === cur.to); }); }
    let data = null, view = 'overview', status = 'all', page = 0, loading = false, loadSeq = 0, auditPage = 0;
    $('month').value = currentMonth();
    function toast(s) { $('toast').textContent = s; $('toast').hidden = false; clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => $('toast').hidden = true, 6500); }
    async function api(path, body) { const r = await fetch('/api/control/' + path + (training ? (path.includes('?') ? '&' : '?') + 'training=1' : ''), { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify({ ...body, ...(training ? { training: true } : {}) }) : undefined }); let d; try {
        d = await r.json();
    }
    catch {
        throw Error('სერვერთან კავშირი ვერ დამყარდა. სცადეთ განახლება.');
    } if (!r.ok) {
        if (r.status === 401)
            throw Error('საჭიროა ანგარიშში შესვლა. გახსენით საიტი ხელახლა.');
        throw Error(d.error || 'მოქმედება ვერ შესრულდა');
    } return d; }
    const branchName = id => data.branches.find(x => x.id === id)?.name || 'ობიექტი არ არის მინიჭებული';
    function options(rows, selected = '', empty = 'აირჩიეთ') { return (empty !== null ? `<option value="">${empty}</option>` : '') + rows.map(x => `<option value="${esc(x.id)}" ${x.id === selected ? 'selected' : ''}>${esc(x.name)}</option>`).join(''); }
    const actionIndex = new WeakMap();
    function actionText(s) {
        if (actionIndex.has(s)) return actionIndex.get(s);
        const a = s.analysis, r = s.receipts || {};
        const fields = [s.id, s.employeeName, branchName(s.branchId), overviewFilters[caseStatus(s)][0],
            labels[a.status], a.clarified && 'გასწორებული', s.closedAt && 'სალაროს გადაბარება',
            s.depositCompletedAt && 'ჩარიცხვა დასრულებული', 
            s.openedAt && 'სალაროს გახსნა ჩაბარება', s.counted && 'დათვლა', s.withdrawn && 'თანხის აღება',
            r.comment, r.depositComment, a.case?.lastComment, ...Object.values(s.comments || {})];
        for (const at of [s.openedAt, s.closedAt, s.depositCompletedAt].filter(Boolean)) fields.push(day(at), date(at));
        for (const event of s.actions || []) fields.push(event.action, event.actor, event.comment, date(event.at));
        for (const stage of a.stages || []) {
            if (stage.status !== 'waiting') fields.push(stage.title, ...(stage.issues || []));
        }
        for (const reason of a.reasons || []) fields.push(reason.label);
        for (const [key, label] of [['cash','ნაღდი'], ['tbc','TBC თიბისი ბანკი'], ['bog','საქართველოს ბანკი']]) {
            if (r.amounts?.[key] != null) fields.push(label, money(r.amounts[key]), (r.amounts[key] / 100).toFixed(2));
        }
        for (const key of ['opening','closing','withdrawn','remaining','handoverDelta','cashDelta']) {
            if (Number.isFinite(a[key])) fields.push(money(a[key]), (a[key] / 100).toFixed(2));
        }
        for (const kind of ['shortage','surplus']) {
            const amount = differenceTotal(s, kind);
            if (amount > 0) fields.push(kind === 'shortage' ? 'დანაკლისი' : 'ზედმეტობა', money(amount));
        }
        const text = fields.filter(Boolean).join(' ').toLocaleLowerCase();
        actionIndex.set(s, text);
        return text;
    }
    function rows() { const terms = $('actionSearch').value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean); const q = $('search').value.toLowerCase(); return data.shifts.filter(s => terms.every(term => ['სწორი','არასწორი','მიმდინარე'].includes(term) ? overviewFilters[caseStatus(s)][0] === term : actionText(s).includes(term)) && (!selectedEmployees.size || selectedEmployees.has(s.employeeId)) && (!selectedBranches.size || selectedBranches.has(s.branchId)) && (!$('branch').value || s.branchId === $('branch').value) && (!$('employee').value || s.employeeId === $('employee').value) && (!q || (s.employeeName + ' ' + branchName(s.branchId) + ' ' + (data.employees.find(e => e.id === s.employeeId)?.email || '')).toLowerCase().includes(q))); }
    const panel = (title, sub, body, action = '') => `<section class="panel"><div class="panel-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${action}</div>${body}</section>`;
    const empty = (title, desc, action = '') => `<div class="empty"><span class="empty-icon">◫</span><h3>${title}</h3><p>${desc}</p>${action}</div>`;
    const button = (action, label, id = '', cl = 'secondary') => training && ['correct-fields', 'resolve', 'adjustment', 'exception', 'recovery', 'bank', 'backup-create', 'period-close', 'period-reopen'].includes(action) ? '' : `<button class="${cl}" data-action="${action}" data-id="${esc(id)}">${label}</button>`;
    async function load() { const seq = ++loadSeq; loading = true;  try {
        if (training && !trainingReady) {
            await api('training-start', {});
            trainingReady = true;
        }
        const rng = appliedRange || (view === 'overview' ? defaultRange() : null);
        const d = await api('dashboard?month=' + $('month').value + (rng ? '&from=' + rng.from + '&to=' + rng.to + (!appliedRange && view === 'overview' ? '&includeOngoing=1' : '') : ['overview', 'risks'].includes(view) ? '&latest=1' + (view === 'overview' ? '&includeOngoing=1' : '') : '') + '&scopeEmployee=' + encodeURIComponent([...selectedEmployees].join(',')) + '&scopeBranch=' + encodeURIComponent([...selectedBranches].join(',')));
        if (seq !== loadSeq)
            return;
        data = d;
        if (d.viewer) document.body.classList.add('view-only');
        if ((viewOnly || d.viewer) && (d.viewer || viewBranch || new URLSearchParams(location.search).get('employee')) && !viewInit) { viewInit = true; const mine = new URLSearchParams(location.search).get('mine') === '1', me = new URLSearchParams(location.search).get('employee'), vb = d.viewer ? d.branches[0]?.id : viewBranch; selectedBranches = new Set(vb ? [vb] : []); selectedEmployees.clear(); if (mine && me) selectedEmployees.add(me); scopeMode = 'branches'; view = 'overview'; status = mine ? 'done' : 'all'; return load(); }
        if ((viewOnly || d.viewer) && viewInit && !viewChecked) { viewChecked = true; if (status === 'done' && !data.shifts.some(s => s.employeeId === new URLSearchParams(location.search).get('employee') && !workInProgress(s))) { selectedEmployees.clear(); status = 'all'; const bar = document.getElementById('viewOnlyNote'); if (bar) bar.querySelector('b').textContent = 'შენ ჯერ დასრულებული საქმე არ გაქვს · ნაჩვენებია ობიექტის ბოლო 30 დღე'; return load(); } }
        $('month').value = d.month;
        if (!appliedRange && d.range && !document.activeElement?.matches('#dateFrom, #dateTo')) {
            $('dateFrom').value = d.range.from;
            $('dateTo').value = d.range.to;
        }
        markQuick();
        const branch = $('branch').value, employee = $('employee').value;
        $('branch').innerHTML = options(d.branches, branch, 'ყველა სალარო');
        $('employee').innerHTML = options(d.employees, employee, 'ყველა თანამშრომელი');
        document.querySelectorAll('[data-owner]').forEach(x => x.hidden = !d.owner);
        render();
        if (!training && d.owner && !autoBackupStarted && !d.records.some(r => r.kind === 'backup' && day(r.createdAt) === day(new Date().toISOString()))) {
            autoBackupStarted = true;
            api('backup', { automatic: true }).then(() => { if (view === 'backups')
                load(); }).catch(err => toast('ავტომატური ასლი ვერ შეიქმნა: ' + err.message));
        }
    }
    catch (e) {
        if (seq !== loadSeq) return;
        $('content').innerHTML = empty('მონაცემები ვერ ჩაიტვირთა', esc(e.message), button('refresh', 'ხელახლა ცდა') + ' <a class="secondary" href="employee.html">თანამშრომლის გვერდი</a>');
    }
    finally {
        if (seq === loadSeq)
            loading = false;
    } }
    function stats(ss) { const shortage = ss.reduce((n, s) => n + differenceTotal(s, 'shortage'), 0), surplus = ss.reduce((n, s) => n + differenceTotal(s, 'surplus'), 0);
        const differences = `<button type="button" data-status="shortage" class="stat red stat-filter ${status === 'shortage' ? 'selected' : ''}" aria-pressed="${status === 'shortage'}"><small>დანაკლისი</small><strong>${money(shortage)}</strong><small>ჩაბარება და ნავაჭრი · ნახვა →</small></button><button type="button" data-status="surplus" class="stat green stat-filter ${status === 'surplus' ? 'selected' : ''}" aria-pressed="${status === 'surplus'}"><small>ზედმეტობა</small><strong>${money(surplus)}</strong><small>ჩაბარება და ნავაჭრი · ნახვა →</small></button>`;
        if (view === 'overview') return `<div class="cards">${differences}</div>`;
        const c = { active: 0, correct: 0, issue: 0 }; ss.forEach(s => { c[caseStatus(s)]++; });
        return `<div class="cards report-cards"><div class="stat"><small>სმენები</small><strong>${ss.length}</strong></div><div class="stat st-active"><small>მიმდინარე</small><strong>${c.active}</strong></div><div class="stat st-correct"><small>სწორი</small><strong>${c.correct}</strong></div><div class="stat st-issue"><small>არასწორი</small><strong>${c.issue}</strong></div>${differences}</div>`;
    }
    function needsReview(s) { return s.analysis.hasIssue ?? (stageIssue(s) || s.analysis.status === 'investigating'); }
    function needsBankConfirmation(s) { return !!s.closedAt && Number(s.analysis.withdrawn) > 0 && !s.bankConfirmation; }
    function staffPending() { return data.employees.filter(e => e.status === 'pending' && !(data.owner && e.id === data.me.id && !e.requested_branch_id)); }
    const reviewNames = { accurate: 'სწორი', issue: 'არასწორი', clarified: 'გასწორებული' };
    function reviewButtons(s) { if (workInProgress(s))
        return `<div class="current-shift-status">${s.closedAt ? `<button type="button" class="primary finish-btn" data-action="finish" data-id="${esc(s.id)}">✓ დასრულება</button>` : button('exception', 'დახურვა', s.id)}${pill('active', 'მიმდინარე')}${needsReview(s) ? '<small>შევსებულ ეტაპზე არის უზუსტობა</small>' : '<small>საბოლოო შემოწმება სმენის დასრულების შემდეგ</small>'}</div>`; const selected = s.analysis.reviewStatus || (needsReview(s) ? 'issue' : 'accurate'); return `<div class="review-status-buttons">${(selected === 'accurate' ? ['accurate', 'issue'] : ['clarified', 'issue']).map(k => `<button class="review-status-button ${k} ${selected === k ? 'selected' : ''}" data-action="review-status" data-id="${esc(s.id)}|${k}" aria-pressed="${selected === k}">${k === 'issue' ? '!' : '✓'} ${reviewNames[k]}</button>`).join('')}</div>`; }
    const floatDefaults = { minimum: 25000, coins: 3000, notes: 21000, counts: { 10: 20, 20: 20, 50: 20, 500: 10, 1000: 8, 2000: 4 } };
    function floatBadge(s) { return s.floatAssessment?.deficit ? `<span class="pill float-badge">ℹ️ საყურადღებო · ხურდის დეფიციტი</span>` : ''; }
    /* მომხმარებლის მოთხოვნით ხურდის დეფიციტის დეტალური ბლოკი ჩანაწერში აღარ ჩანს. */
    function floatDetails(s) { const a = null; if (!a)
        return ''; const alert = detail?.floatAlert || data.records?.find(r => r.kind === 'float-alert' && r.shiftId === s.id); const statuses = { missing_phone: 'ნომერი არ არის', duplicate_phone: 'ნომერი მეორდება', not_configured: 'SMS სერვისი არ არის ჩართული', pending: alert?.dispatchClaim ? 'გაგზავნის შედეგი დაუდასტურებელია' : 'გაგზავნას ელოდება', provider_accepted: 'პროვაიდერმა მიიღო — მიწოდება ჯერ დაუდასტურებელია', unknown: 'გაგზავნის შედეგი დაუდასტურებელია', rejected: 'პროვაიდერმა უარყო', ineligible: 'მიმღებს წვდომა ან ობიექტი შეეცვალა', simulated: 'საცდელი ჩანაწერი — SMS არ გაგზავნილა' }; return `<section class="float-summary"><h3>გადაბარებისას დატოვებული ხურდა</h3>${floatBadge(s) || '<span class="pill saved">ხურდა ნორმაშია</span>'}${metricRows([['გამოსადეგი ხურდა / მინიმუმი', a.eligible], ['მონეტები', a.coins], ['წვრილი კუპიურები', a.notes]])}<p>მინიმუმები: ${money(a.policy.minimum)} · მონეტები ${money(a.policy.coins)} · წვრილი კუპიურები ${money(a.policy.notes)}</p>${a.missing.length ? '<p>აკლდა: ' + a.missing.map(m => money(m.denomination) + ' × ' + m.missing).join(', ') + '</p>' : ''}<small>${date(a.at)} · გადაბარების მომენტის ჩანაწერი${a.acknowledgementMethod === 'explicit' ? ' · დაადასტურა ' + esc(a.acknowledgedBy) : ''}</small>${alert ? `<details><summary>SMS შეტყობინების სტატუსი</summary><p>${esc(alert.body)}</p>${alert.recipients.length ? alert.recipients.map(r => `<p>${esc(r.name)} · ${esc(statuses[r.status] || r.status)}</p>`).join('') : '<p>ამ ობიექტზე შესაბამისი თანამშრომელი არ არის.</p>'}</details>` : ''}</section>`; }
    function handoverNotice(check) {
        if (!check?.differences.length) return '';
        const entries = check.differences.map(row => `<li><strong>${denomName(row.value / 100)}</strong> · დატოვა ${row.left} ცალი · დახვდა ${row.found} ცალი</li>`).join('');
        return `<section class="callout error"><strong>გადაბარებისას ნომინალები არ დაემთხვა</strong><p>${esc(check.from)} · დატოვა ${date(check.closedAt)}<br>${esc(check.to)} · გადათვალა ${date(check.openedAt)}</p><ul>${entries}</ul><strong>${check.amount === 0 ? 'ჯამური თანხა ემთხვევა' : (check.amount < 0 ? 'ნაკლები დახვდა · ' : 'მეტი დახვდა · ') + money(Math.abs(check.amount))}</strong></section>`;
    }
    function cycleCard(s) { const issue = needsReview(s), bankPending = needsBankConfirmation(s); return `<article class="cycle-card ${issue ? 'has-issue' : s.analysis.clarified ? 'is-clarified' : ''}"><header><div><strong>${esc(s.employeeName)}</strong><small>${esc(branchName(s.branchId))} · ${s.shift === 'evening' ? 'საღამოს' : 'დილის'} სმენა</small><small>${date(s.openedAt)} → ${s.closedAt ? date(s.closedAt) : 'მიმდინარეობს'}</small></div>${pill(workInProgress(s) ? 'active' : s.analysis.status, workInProgress(s) ? (s.closedAt ? 'მიმდინარე · ჩარიცხვა' : 'მიმდინარე · სმენა') : s.analysis.verified ? 'გადამოწმებულია' : 'დასრულებული')}</header>${floatBadge(s)}${handoverNotice(s.handoverCheck)}<p class="cycle-flow">① სალაროს ჩაბარება <span>→</span> ② გადაბარება: დათვლა · ჩეკები · თანხის აღება · ჩარიცხვა</p>${(bankPending || (s.closedAt && workInProgress(s))) ? `<div class="deposit-pending"><strong>${workInProgress(s) ? 'ჩარიცხვა დასასრულებელია' : 'ბანკის დასტურს ელოდება'} · ${money(s.analysis.withdrawn)}</strong><span>${workInProgress(s) ? 'თანამშრომელს შეუძლია ჩარიცხვის დასრულება.' : 'თანამშრომელმა ჩარიცხვა დაასრულა.'}</span><button class="secondary" data-action="open-stage" data-id="${esc(s.id)}|deposit">ჩარიცხვის ნახვა →</button></div>` : ''}<div class="cycle-totals"><span>ჩაიბარა <b>${money(s.analysis.opening)}</b></span><span>დათვალა <b>${money(s.analysis.closing)}</b></span><span>გაიტანა <b>${money(s.analysis.withdrawn)}</b></span><span>დარჩა <b>${money(s.analysis.remaining)}</b></span></div>${differenceSummary(s)}<div class="actions">${button('open-stage', 'სრული მოქმედების ნახვა', s.id + '|' + (amountFilters[status] ? differenceStage(s, status) : 'arrival'))}${s.hasCorrectionHistory ? button('correction-history', 'უზუსტობის ისტორია', s.id) : ''}${reviewButtons(s)}</div></article>`; }
    function timeOnly(v) { return v ? new Date(v).toLocaleTimeString('en-GB', { timeZone: 'Asia/Tbilisi', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) : ''; }
    function dayKey(s) { return day(s.openedAt); }
    function cycleRow(s, withBranch) {
        const issue = needsReview(s), wip = workInProgress(s), bankPending = needsBankConfirmation(s), delta = moneyDifferences(s).reduce((n, x) => n + x.amount, 0), check = s.handoverCheck;
        const cst = caseStatus(s), cstLabel = { active: wip && !s.closedAt ? 'მიმდინარე' : 'მიმდინარე · ჩარიცხვა', correct: s.analysis.clarified ? '✓ გასწორებული' : '✓ სწორი', issue: s.exceptionClosed ? '! მენეჯერმა დახურა' : '! არასწორი' }[cst];
        const state = wip ? (s.closedAt ? 'ჩარიცხვა' : 'მიმდინარე') : s.analysis.verified ? 'გადამოწმებულია' : 'დასრულებული';
        const sign = n => (n > 0 ? '+' : '') + money(n), diffs = moneyDifferences(s);
        const chips = [
            ...diffs.map(x => `<span class="rc-chip ${x.amount < 0 ? 'neg' : 'pos'}">${x.stage === 'arrival' ? 'ჩაბარებისას' : 'ნავაჭრთან'} ${sign(x.amount)}</span>`),
            (s.closedAt && wip) ? `<button type="button" class="rc-chip warn" data-action="open-stage" data-id="${esc(s.id)}|deposit">ჩასარიცხი ${money(s.analysis.withdrawn)} →</button>` : '',
            (check?.differences?.length && !diffs.some(x => x.stage === 'arrival')) ? `<span class="rc-chip neg">ნომინალები არ დაემთხვა${check.amount ? ' · ' + sign(check.amount) : ''}</span>` : '',
            s.floatAssessment?.deficit ? `<span class="rc-chip warn">ხურდის დეფიციტი</span>` : '',
            s.acceptedWithoutCount ? `<span class="rc-chip warn">დათვლის გარეშე ჩაიბარა</span>` : '',
            s.fewCountConfirmed ? `<span class="rc-chip warn">ჩაბარებისას არასრული დათვლა · დაადასტურა</span>` : '',
            s.shortCountConfirmed ? `<span class="rc-chip neg">ჩაბარებულზე ნაკლები დათვალა · დაადასტურა</span>` : '',
            s.lessWithdrawalConfirmed ? `<span class="rc-chip neg">ჩასარიცხი სრულად არ აიღო · დაადასტურა</span>` : '',
            s.concealed ? `<span class="rc-chip">დათვლა დამალულია შემდეგ ჩაბარებამდე</span>` : ''
        ].join('');
        const hasHist = !!(s.hasHistory || s.hasCorrectionHistory || s.analysis.case?.statusReview);
        return `<article class="cycle-row ${issue ? 'has-issue' : s.analysis.clarified ? 'is-clarified' : ''}">
            <div class="rc-when"><b>${timeOnly(s.openedAt)}</b><span>${s.closedAt ? timeOnly(s.closedAt) : '…'}</span></div>
            <div class="rc-main">
                <div class="rc-head"><strong>${esc(s.employeeName)}</strong><small>${withBranch ? esc(branchName(s.branchId)) + ' · ' : ''}${s.shift === 'evening' ? 'საღამოს' : 'დილის'}</small></div>
                <div class="rc-money"><span>ჩაიბარა <b>${money(s.analysis.opening)}</b></span><span>დათვალა <b>${money(s.analysis.closing)}</b></span><span>გაიტანა <b>${money(s.analysis.withdrawn)}</b></span><span>დარჩა <b>${money(s.analysis.remaining)}</b></span></div>
                ${chips ? `<div class="rc-chips">${chips}</div>` : ''}
            </div>
            <button type="button" hidden data-action="open-stage" data-id="${esc(s.id)}|${amountFilters[status] ? differenceStage(s, status) : 'arrival'}" aria-hidden="true" tabindex="-1"></button><div class="rc-side ${hasHist ? 'two' : ''}"><span class="rc-status ${cst}">${cstLabel}</span>${hasHist ? button('record-history', '↺ ისტორია', s.id, 'history-btn') : ''}</div>
        </article>`;
    }
    function shiftsTable(ss, limit = 60) {
        const total = ss.length, current = Math.min(page, Math.max(0, Math.ceil(total / limit) - 1));
        if (!total) return document.body.classList.contains('view-only') ? empty('ჩანაწერი არ არის', 'ბოლო 30 დღეში ამ ობიექტზე სმენა არ ყოფილა.') : empty('ჩანაწერი არ არის', 'არჩეული ფილტრებით სმენა არ მოიძებნა.');
        const oneBranch = selectedBranches.size === 1, sorted = ss.slice().sort((a, b) => Date.parse(b.openedAt) - Date.parse(a.openedAt));
        const groups = [];
        sorted.slice(current * limit, (current + 1) * limit).forEach(s => { const k = dayKey(s), g = groups[groups.length - 1]; if (g && g.k === k) g.items.push(s); else groups.push({ k, items: [s] }); });
        return `<div class="cycle-timeline">${groups.map(g => { const sh = g.items.reduce((n, s) => n + differenceTotal(s, 'shortage'), 0), su = g.items.reduce((n, s) => n + differenceTotal(s, 'surplus'), 0); return `<section class="cycle-daygroup"><h3><span>${esc(dayLabel(g.k))}</span><small>${g.items.length} სმენა${sh ? ` · <i class="neg">დანაკლისი ${money(sh)}</i>` : ''}${su ? ` · <i class="pos">ზედმეტობა ${money(su)}</i>` : ''}</small></h3>${g.items.map(s => cycleRow(s, !oneBranch)).join('')}</section>`; }).join('')}</div>${total > limit ? `<div class="page-controls">${button('prev', '←')} ${current + 1} / ${Math.ceil(total / limit)} ${button('next', '→', String(Math.ceil(total / limit)))}</div>` : ''}`;
    }
    function calendarHistory(ss) { const start = data.range?.from || data.month + '-01', end = data.range?.to || new Date(Date.UTC(Number(data.month.slice(0, 4)), Number(data.month.slice(5)), 0)).toISOString().slice(0, 10), count = Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1; return `<div class="cycle-calendar">${Array.from({ length: count }, (_, i) => { const d = new Date(Date.parse(start) + i * 86400000).toISOString().slice(0, 10), all = ss.filter(s => day(s.openedAt) === d), visible = all.filter(s => status === 'attention' ? needsReview(s) : status === 'active' ? workInProgress(s) : status === 'done' ? !workInProgress(s) : status === 'clarified' ? !!s.analysis.clarified : status === 'correct' ? caseStatus(s) === 'correct' : status === 'verified' ? !!s.analysis.verified : true); return `<section class="cycle-day"><h3><b>${d.slice(8)}</b><span>${d}<small>${all.length} სმენა${all.some(needsReview) ? ' · არის უზუსტობა' : ''}</small></span></h3>${visible.length ? visible.sort((a, b) => a.openedAt.localeCompare(b.openedAt)).map(cycleCard).join('') : `<p class="cycle-empty">${all.length ? 'არჩეული სტატუსით ჩანაწერი არ არის' : 'სმენა არ არის დაფიქსირებული'}</p>`}</section>`; }).join('')}</div>`; }
    // მთავარი გვერდი სალაროების მიხედვით: თითო ობიექტი/საწყობი ერთი ბარათია.
    function registerCards(ss) {
        const byBranch = new Map();
        for (const s of ss) { if (!byBranch.has(s.branchId)) byBranch.set(s.branchId, []); byBranch.get(s.branchId).push(s); }
        const items = data.branches.filter(b => !b.archived).slice().sort((a, b) => a.name.localeCompare(b.name, 'ka', { numeric: true })).map(b => {
            const mine = (byBranch.get(b.id) || []).slice().sort((x, y) => Date.parse(y.openedAt) - Date.parse(x.openedAt));
            const working = mine.find(s => !s.closedAt);
            const waitingDeposit = mine.filter(s => s.closedAt && workInProgress(s)).length;
            const review = mine.filter(s => s.closedAt && needsReview(s)).length;
            const bank = 0;
            const shortage = mine.reduce((n, s) => n + differenceTotal(s, 'shortage'), 0), surplus = mine.reduce((n, s) => n + differenceTotal(s, 'surplus'), 0);
            const closed = mine.filter(s => s.closedAt), checked = closed.filter(s => !needsReview(s) && !workInProgress(s)).length;
            const people = data.employees.filter(e => e.branch_id === b.id && e.status === 'active' && !e.archived).length;
            const tone = !mine.length ? 'idle' : (review || shortage || surplus) ? 'alert' : (working || waitingDeposit || bank) ? 'busy' : 'ok';
            const last = mine[0];
            const percent = closed.length ? Math.round(checked * 100 / closed.length) : 0;
            const blocked = false;
            const state = working ? `<span class="register-state busy">● ${esc(working.employeeName)}-ს აქვს სალარო</span>` : blocked ? '<span class="register-state blocked">● დაბლოკილია · ნაშთი აღსადგენია</span>' : mine.length ? '<span class="register-state free">● სალარო თავისუფალია</span>' : '<span class="register-state idle">● სმენა არ ყოფილა</span>';
            const cnt = { active: 0, correct: 0, issue: 0 }; mine.forEach(x => { cnt[caseStatus(x)]++; });
            const flags = `<span class="register-stat active"><b>${cnt.active}</b>მიმდინარე</span><span class="register-stat correct"><b>${cnt.correct}</b>სწორი</span><span class="register-stat issue"><b>${cnt.issue}</b>არასწორი</span>`;
            const diffs = shortage || surplus ? `<div class="register-diff">${shortage ? `<span class="neg">დანაკლისი ${money(shortage)}</span>` : ''}${surplus ? `<span class="pos">ზედმეტობა ${money(surplus)}</span>` : ''}</div>` : '';
            return `<button type="button" class="register-card ${tone}" data-action="branch-filter" data-id="${esc(b.id)}" aria-label="${esc(b.name)} · სმენების ნახვა">
<span class="register-top"><span class="register-icon" aria-hidden="true">▤</span><strong>${esc(b.name)}</strong></span>
${state}
<span class="register-meta">${mine.length} სმენა · ${people} თანამშრომელი${last ? ` · ბოლო: ${esc(date(last.openedAt))}` : ''}</span>
${diffs}
<span class="register-flags">${flags}</span>
</button>`;
        });
        const total = items.length;
        return `<div class="register-grid" role="list">${items.join('')}</div>` + (total ? '' : empty('სალარო არ არის', 'ობიექტები ჯერ არ დამატებულა.'));
    }
    function overview(ss) { const showRegisters = !selectedBranches.size && !selectedEmployees.size && status === 'all' && !$('actionSearch').value.trim() && data.branches.length > 0, backToRegisters = ''; const filter = amountFilters[status] || overviewFilters[status] || overviewFilters.all, shown = ss.filter(filter[1]), pending = staffPending(), approvals = data.records.filter(r => r.kind === 'approval' && r.state === 'pending'); return (showRegisters ? panel('სალაროები', 'აირჩიეთ სალარო მისი სმენების სანახავად. ციფრები არჩეული პერიოდისაა.', registerCards(ss)) : '') + statusMenu(ss) + stats(ss) + (!data.branches.length ? `<div class="callout"><strong>დაამატეთ თქვენი ობიექტი</strong><p>მიუთითეთ სახელი და დაუშვით თანამშრომლები სამუშაოზე.</p>${data.owner ? button('branch-add', '＋ ობიექტის დამატება', '', 'primary') : ''}</div>` : '') + (pending.length && data.owner ? `<div class="callout attention-row"><div><strong>${pending.length} თანამშრომელი ელოდება დაშვებას</strong><p>გახსენით სია და დაუდასტურეთ ობიექტი.</p></div><button class="primary" data-nav="staff">თანამშრომლები →</button></div>` : '') + (approvals.length ? `<div class="callout attention-row"><strong>${approvals.length} ცვლილება ელოდება მეორე დასტურს</strong><button class="secondary" data-nav="approvals">ნახვა →</button></div>` : '') + (data.globalAlerts?.length ? `<div class="callout error"><strong>დაგვიანებული სმენები / განხილვები</strong>${data.globalAlerts.slice(0, 5).map(s => `<div class="attention-row"><span>${esc(s.employeeName)} · ${date(s.openedAt)}</span>${button('detail', 'ნახვა', s.id)}</div>`).join('')}</div>` : '') + (showRegisters ? '' : backToRegisters + panel(filter[0], amountFilters[status] ? `${shown.length} სმენა · სულ ${money(shown.reduce((n, s) => n + differenceTotal(s, status), 0))} · ჩაბარებისა და ნავაჭრის სხვაობები ცალ-ცალკე აღირიცხება.` : status === 'active' ? (appliedRange ? 'არჩეულ პერიოდში გახსნილი დაუსრულებელი საქმეები.' : 'ყველა ღია სმენა და დასასრულებელი ჩარიცხვა.') : status === 'pending' ? 'ყველა ღია საკითხი, რომელსაც დაზუსტება სჭირდება.' : status === 'issue' ? 'ჩანაწერები, რომელთა შევსებულ გვერდებზე უზუსტობა გამოვლინდა.' : document.body.classList.contains('view-only') ? 'გახსენით ჩანაწერი დეტალების სანახავად.' : 'გახსენით ჩანაწერი სმენის დეტალებისა და შემოწმების ისტორიის სანახავად.', shiftsTable(shown))); }
    function riskView(ss) { const list = shiftDay ? ss.filter(s => day(s.openedAt) === shiftDay) : ss, keys = ['all', 'active', 'correct', 'issue']; if (!keys.includes(status)) status = 'all'; const shown = list.filter(overviewFilters[status][1]); return `<div class="shift-day-picker"><label>სმენის დღე<span class="date-wrap"><input type="date" id="shiftDay" value="${esc(shiftDay)}"><span class="date-text${shiftDay ? '' : ' empty'}" aria-hidden="true">${shiftDay ? dayLabel(shiftDay) : DATE_HINT}</span></span></label>${button('shift-today', 'დღეს')}${button('shift-all-days', 'მთელი არჩეული პერიოდი')}</div>` + panel(($('branch').value ? esc(branchName($('branch').value)) : 'ყველა ობიექტი') + ($('employee').value ? ' · ' + esc(data.employees.find(e => e.id === $('employee').value)?.name) : ''), 'სმენები ახლიდან ძველისკენ. გახსენით ჩანაწერი დეტალებისთვის.', `<div class="tabs">${keys.map(k => `<button data-status="${k}" class="${status === k ? 'selected' : ''}">${k === 'all' ? 'ყველა' : overviewFilters[k][0]} · ${list.filter(overviewFilters[k][1]).length}</button>`).join('')}</div>` + (shown.length ? shiftsTable(shown) : empty('სმენა არ მოიძებნა', 'აირჩიეთ სხვა დღე ან მთელი არჩეული პერიოდი.'))); }
    function reports(ss) { const q = $('search').value.toLowerCase(), employees = data.employees.filter(e => (!$('branch').value || e.branch_id === $('branch').value || ss.some(s => s.employeeId === e.id)) && (!$('employee').value || e.id === $('employee').value) && (e.name + ' ' + e.email).toLowerCase().includes(q)); return stats(ss) + panel('თანამშრომლების შედეგები', 'აირჩიეთ „დღეები“ ყოველდღიური ჩანაწერებისთვის.', employees.length ? `<div class="table-wrap"><table><thead><tr><th>თანამშრომელი</th><th>სმენები</th><th>დანაკლისი</th><th>ზედმეტობა</th><th></th></tr></thead><tbody>${employees.map(e => { const es = ss.filter(s => s.employeeId === e.id), missing = es.filter(s => s.closedAt && s.analysis.cashDelta == null).length; return `<tr><td>${esc(e.name)}<small>${esc(branchName(e.branch_id))}</small>${missing ? `<small class="red-text">${missing} სმენის თანხა დაუზუსტებელია</small>` : ''}</td><td>${es.length}</td><td class="red-text">${money(es.reduce((n, s) => n + differenceTotal(s, 'shortage'), 0))}</td><td class="green-text">${money(es.reduce((n, s) => n + differenceTotal(s, 'surplus'), 0))}</td><td>${button('employee-days', 'დღეები', e.id)}</td></tr>`; }).join('')}</tbody></table></div>` : empty('თანამშრომელი არ მოიძებნა', 'სცადეთ სხვა ფილტრი.')); }
    function staffView() { const q = $('search').value.toLowerCase(), es = data.employees.filter(e => !(data.owner && e.id === data.me.id && e.status === 'pending' && !e.requested_branch_id)).filter(e => (!$('branch').value || e.branch_id === $('branch').value || e.requested_branch_id === $('branch').value) && (!q || (e.name + ' ' + e.email).toLowerCase().includes(q))).sort((a, b) => (a.status === 'pending' ? -1 : 0) - (b.status === 'pending' ? -1 : 0)); return panel('თანამშრომლების სია', `${es.length} თანამშრომელი · პროფილები ავტომატურად ემატება`, es.length ? `<div class="table-wrap"><table class="staff-table"><thead><tr><th>თანამშრომელი</th><th>ობიექტი</th><th>წვდომა</th><th></th></tr></thead><tbody>${es.map(e => { const owner = data.owner && e.id === data.me.id; return `<tr><td><strong>${esc(e.name)}</strong><small>${esc(e.email)}</small>${window.ChidoCashDemo?.employees.find(person => person.id === e.id)?.demoNumber ? '<small>საცდელი ლოგინი · ' + esc(window.ChidoCashDemo.employees.find(person => person.id === e.id).demoNumber) + '</small>' : ''}${e.role !== 'employee' ? `<small>${esc(labels[e.role])}</small>` : ''}</td><td>${esc(e.branch_id || e.requested_branch_id ? branchName(e.branch_id || e.requested_branch_id) : window.ChidoCashDemo?.unitById.get(e.unitId)?.name || '—')}</td><td>${owner ? pill('active', window.ChidoCashDemo ? 'მენეჯერი' : 'მფლობელი') : pill(e.status, e.status === 'active' ? 'დაშვებულია' : e.status === 'pending' ? 'ელოდება დაშვებას' : e.status === 'decret' ? 'დეკრეტში' : 'შეჩერებულია')}</td><td>${button('employee-days', 'საქმის ნახვა →', e.id)} ${data.owner ? button('staff-edit', e.status === 'pending' && !owner ? 'დაშვება' : 'მართვა', e.id, e.status === 'pending' && !owner ? 'primary' : 'secondary') : button('employee-days', 'ანგარიში', e.id)}</td></tr>`; }).join('')}</tbody></table></div>` : empty('თანამშრომლები ჯერ არ არიან', 'თანამშრომლის პირველი შესვლა ავტომატურად შექმნის მის პროფილს.')) + `<p class="muted">თანამშრომელი აქ გამოჩნდება საიტზე საკუთარი ანგარიშით შესვლის შემდეგ. საიტზე შესვლის უფლება გაზიარებიდან უნდა ჰქონდეს.</p>`; }
    function branchesView() { return (data.owner ? `<div class="actions" style="margin-bottom:20px">${button('branch-add', '＋ ახალი ობიექტი', '', 'primary')}</div>` : '') + `<div class="group-grid">${data.branches.filter(b => (!$('branch').value || b.id === $('branch').value) && b.name.toLowerCase().includes($('search').value.toLowerCase())).map(b => `<section class="group-card"><h3>${esc(b.name)}</h3><p>${data.employees.filter(e => e.branch_id === b.id && e.status === 'active').length} თანამშრომელი · ${data.shifts.filter(s => s.branchId === b.id).length} სმენა</p><p>${data.shifts.filter(s => s.branchId === b.id && needsReview(s)).length} დასაზუსტებელი</p>${button('branch-filter', 'ობიექტის საქმე →', b.id)}${data.owner ? button('float-settings', 'ხურდის მინიმუმი', b.id) : ''}</section>`).join('')}</div>` + (!data.branches.length ? empty('ობიექტები ჯერ არ არის', 'დასამატებლად მხოლოდ ობიექტის სახელი მიუთითეთ.') : ''); }
    function settingsView() { const pending = data.records.filter(r => r.kind === 'approval' && r.state === 'pending').length; return `<div class="group-grid settings-grid">${[['risks', 'სმენების ისტორია', 'სალაროს საქმეები დღეების მიხედვით'], ['staff', 'თანამშრომლები', 'სამუშაო ობიექტები და დაშვება'], ['branches', 'ობიექტები', 'სალაროები და ხურდის მინიმუმი'], ...(!training ? [['approvals', 'დასადასტურებელი ცვლილებები', pending ? pending + ' მოთხოვნა ელოდება განხილვას' : 'ფინანსური შესწორებების მეორე დასტური']] : []), ...(data.owner ? [['audit', 'ცვლილებების ისტორია', 'ვინ, როდის და რა შეცვალა'], ...(!training ? [['backups', 'სარეზერვო ასლები', 'შენახვა და მონაცემების აღდგენა']] : [])] : [])].map(([key, title, sub]) => `<button class="group-card settings-card" data-nav="${key}"><h3>${title}</h3><p>${sub}</p><span>გახსნა →</span></button>`).join('')}${data.owner ? button('period-select','თვის დახურვა') : ''}</div>`; }
    function approvalsView() { const arr = data.records.filter(r => r.kind === 'approval' && (!$('branch').value || r.branchId === $('branch').value)).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)); return `<div class="callout">საკუთარ მოთხოვნას ვერავინ დაამტკიცებს. მეორე პირი უნდა იყოს ამ ობიექტის დაშვებული მენეჯერი/განმხილველი ან საიტის მფლობელი. </div>` + panel('მოთხოვნები', 'მიმდინარე და უკვე განხილული ცვლილებები', arr.length ? `<div class="panel-body">${arr.map(a => `<div class="risk-item"><div><strong>${esc(labels[a.type])}</strong> ${pill(a.state, { pending: 'დასტურს ელოდება', approved: 'დადასტურებული', rejected: 'უარყოფილი' }[a.state])}<p>${esc(branchName(a.branchId))} · ${esc(a.requestedName)} · ${date(a.requestedAt)}</p><p>${esc(a.comment)}${a.amount ? ' · ' + money(a.amount) : ''}</p>${a.correction ? correctionDiff(a.correction) : ''}${a.decisionComment ? `<p>გადაწყვეტილება: ${esc(a.decisionComment)} · ${esc(a.decidedName)}</p>` : ''}</div><div class="actions">${a.shiftId ? button('detail', 'სმენა', a.shiftId) : ''}${a.state === 'pending' && (a.requestedBy !== data.me.userId || soleManager()) ? button('decide', 'განხილვა', a.id, 'primary') : a.state === 'pending' ? '<span class="muted">მეორე პირის დასტურს ელოდება</span>' : ''}</div></div>`).join('')}</div>` : empty('მოთხოვნები არ არის', 'განხილვის დასრულება, თანხის შესწორება და გამონაკლისით დახურვა აქ გამოჩნდება.')); }
    function backupView() { const list = data.records.filter(r => r.kind === 'backup').sort((a, b) => b.createdAt.localeCompare(a.createdAt)); return `<div class="callout">ასლი მოიცავს მონაცემთა ცხრილებსა და ფოტოების ცალკე ასლებს. მთლიანობის შემოწმება კითხულობს შენახულ მონაცემებსა და ფოტოებს. აღდგენის წინ ნახავთ დაკარგული ჩანაწერების სიას.</div>` + panel('შენახული ასლები', 'ავტომატური ასლი იქმნება დღეში ერთხელ, მფლობელის მიერ პანელის გახსნისას. დახურულ პანელზე ფონური გრაფიკი ჯერ არ არის ჩართული.', list.length ? `<div class="panel-body">${list.map(b => `<div class="risk-item"><div><strong>${date(b.createdAt)}</strong> ${pill('matched', b.format === 'giftoy-cash-backup-v2' ? 'სრული ასლი' : 'ძველი ფორმატი')}<p>${b.rowCounts.shifts} სმენა · ${b.rowCounts.audit} ისტორიის ჩანაწერი · ${b.photoCount} ფოტო</p></div><div class="actions"><a class="secondary" href="/api/control/backup?id=${encodeURIComponent(b.id)}" download>↓ JSON</a>${button('backup-check', 'შემოწმება', b.id)}${button('restore-plan', 'აღდგენის ნახვა', b.id)}</div></div>`).join('')}</div>` : empty('ასლი ჯერ არ შექმნილა', (window.GIFTOY_CONFIG?.mode === 'demo' ? 'მონაცემები მხოლოდ ამ ბრაუზერშია. JSON ასლი დემოს აღდგენის დამატებითი წყაროა.' : 'მონაცემები ინახება სერვერზე; სარეზერვო ასლი დამატებითი აღდგენის წყაროა.')), button('backup-create', '＋ ასლის შექმნა', '', 'primary')); }
    function render() {
        document.querySelectorAll('.manager-pages [data-nav]').forEach(link => {
            if (link.dataset.nav === (['overview', 'reports'].includes(view) ? view : 'settings')) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        if (!data)
        return; $('practiceEntry').hidden = true; $('practiceBar').hidden = true; $('practiceBar').innerHTML = training ? `<div><strong>საცდელი რეჟიმი</strong><p>${data.trainingCounts?.branches ?? data.branches.length} ობიექტი · ${data.trainingCounts?.employees ?? data.employees.length} თანამშრომელი · ${data.trainingCounts?.shifts ?? data.shifts.length} სმენა. სცადეთ ფილტრები, სტატუსები და კომენტარები.</p>${data.archivedCount ? button('practice-archive', 'წინა საცდელი ისტორია') : ''}</div>${button('practice-exit', window.GIFTOY_CONFIG?.mode === 'demo' ? 'ლოკალურ სალაროზე დაბრუნება' : 'რეალურ მონაცემებზე დაბრუნება')}` : `<div><strong>გამოცადეთ პრაქტიკაში</strong><p>საცდელი თანამშრომლები, ობიექტები და სმენები ერთ სივრცეში.</p></div>${button('practice-enter', 'საცდელი რეჟიმის გახსნა', '', 'primary')}`; const t = titles[view], extra = ['approvals', 'audit', 'backups'].includes(view), filterViews = ['overview', 'risks', 'reports', 'staff', 'branches']; $('title').innerHTML = t[0] + '<span>.</span>'; $('subtitle').textContent = t[1]; $('viewHeading').hidden = view === 'overview'; const filtered = status !== 'all' || selectedBranches.size > 0 || selectedEmployees.size > 0 || !!$('actionSearch').value.trim(); $('backbar').hidden = view === 'overview' && !filtered; { const bb = $('backbar').querySelector('button'); const sub = ['risks', 'staff', 'branches', 'approvals', 'audit', 'backups'].includes(view); bb.dataset.nav = sub ? 'settings' : 'overview'; bb.textContent = sub ? '← უკან · დამატებით' : '← უკან · ყველა სალარო'; } $('riskCount').textContent = data.shifts.filter(s => s.closedAt && needsReview(s)).length || ''; $('staffCount').textContent = staffPending().length || ''; $('approvalCount').textContent = data.records.filter(r => r.kind === 'approval' && r.state === 'pending').length || ''; $('export').hidden = !['reports', 'risks'].includes(view); $('filterbar').hidden = !['risks', 'reports', 'staff', 'branches'].includes(view); $('dateRange').hidden = !['overview', 'risks', 'reports', 'staff', 'branches'].includes(view); $('branch').hidden = false; $('employee').hidden = !['overview', 'reports', 'risks'].includes(view); $('employee').closest('.filter-choice').hidden = $('employee').hidden; $('month').closest('label').hidden = !['reports', 'audit', 'settings'].includes(view); const primary = view === 'overview'; $('selectionSummary').hidden = !primary; $('selectionSummary').innerHTML = primary ? selectionSummary() : ''; $('dateRange').hidden = !['overview', 'risks', 'reports'].includes(view); $('filterToggle').hidden = $('dateRange').hidden; if ($('dateRange').hidden) document.body.classList.remove('filters-open'); document.body.dataset.view = view; const ss = rows(); if (view === 'audit') {
        $('content').innerHTML = empty('იტვირთება…', '');
        loadAudit();
        return;
    } const fn = { overview: () => overview(ss), risks: () => riskView(ss), reports: () => reports(ss), staff: staffView, settings: settingsView, branches: branchesView, approvals: approvalsView, backups: backupView }; $('content').innerHTML = fn[view](); dateField($('shiftDay')); if ($('shiftDay'))
        $('shiftDay').onchange = async () => { shiftDay = $('shiftDay').value; if (shiftDay && (shiftDay < data.range?.from || shiftDay > data.range?.to)) {
            appliedRange = { from: shiftDay, to: shiftDay };
            $('dateFrom').value = shiftDay;
            $('dateTo').value = shiftDay;
            await load();
        }
        else
            render(); }; }
    function selectionSummary() {
        const names = (items, chosen) => items.filter(item => chosen.has(item.id)).map(item => item.name).join(' · ');
        const caption = [names(data.employees, selectedEmployees), names(data.branches, selectedBranches)].filter(Boolean).join(' / ');
        return `${caption ? '<strong>' + esc(caption) + '</strong>' : ''}<div class="case-search-actions">${button('filter-employees','თანამშრომლის არჩევა')}${button('filter-branches','ობიექტის არჩევა')}</div>`;
    }
    function openPicker(kind, combine = false) { if (!data)
        return; const people = kind === 'employees', items = people ? data.employees : data.branches, draft = new Set(people ? selectedEmployees : selectedBranches); modal(people ? 'თანამშრომლები' : 'ობიექტები', `<div class="entity-picker"><label class="picker-search">⌕ <input id="pickerSearch" type="search" placeholder="მოძებნეთ ${people ? 'თანამშრომელი' : 'ობიექტი'}" aria-label="ჩამონათვალში ძიება" autocomplete="off"></label><label class="picker-all"><input type="checkbox" id="pickerAll"> ყველას მონიშვნა</label><div id="pickerList" class="picker-list"></div><div class="picker-footer"><button class="secondary" id="pickerClear">გასუფთავება</button><button class="primary" id="pickerApply">გაფილტვრა</button></div></div>`); $('modal').classList.add('entity-picker-modal'); const draw = () => { const q = $('pickerSearch').value.trim().toLocaleLowerCase(), visible = items.filter(x => (x.name + ' ' + (x.email || '')).toLocaleLowerCase().includes(q)); $('pickerList').innerHTML = visible.map(x => `<label class="picker-option"><input type="checkbox" value="${esc(x.id)}" ${draft.has(x.id) ? 'checked' : ''}><span><strong>${esc(x.name)}</strong>${people ? `<small>${esc(branchName(x.branch_id))}</small>` : ''}</span></label>`).join('') || '<p class="muted">ჩანაწერი ვერ მოიძებნა.</p>'; $('pickerAll').checked = items.length > 0 && draft.size === items.length; $('pickerAll').indeterminate = draft.size > 0 && draft.size < items.length; $('pickerApply').textContent = 'გაფილტვრა' + (draft.size ? ' · ' + draft.size : ''); }; $('pickerSearch').oninput = draw; $('pickerList').onchange = e => { if (e.target.type === 'checkbox') {
        e.target.checked ? draft.add(e.target.value) : draft.delete(e.target.value);
        draw();
    } }; $('pickerAll').onchange = () => { draft.clear(); if ($('pickerAll').checked)
        items.forEach(x => draft.add(x.id)); draw(); }; $('pickerClear').onclick = () => { draft.clear(); $('pickerSearch').value = ''; draw(); }; $('pickerApply').onclick = async () => { if (people) selectedEmployees = new Set(draft);
        else selectedBranches = new Set(draft);
        if (!combine) (people ? selectedBranches : selectedEmployees).clear();
        scopeMode = selectedEmployees.size ? 'employees' : selectedBranches.size ? 'branches' : 'all';
        $('branch').value = ''; $('employee').value = ''; $('search').value = ''; view = 'overview'; if (!combine) status = 'all'; page = 0; $('modal').close(); await load(); }; draw(); $('pickerSearch').focus(); }
    function modal(title, html) { detailSeq++; $('reviewNav')?.remove(); $('modal').classList.remove('cash-mirror', 'entity-picker-modal'); $('modalTitle').textContent = title; $('modalBody').innerHTML = html; if (!$('modal').open)
        $('modal').showModal(); $('modalBody').scrollTop = 0; }
    const field = (label, html) => `<label class="field">${label}${html}</label>`;
    const input = (name, type = 'text', value = '', extra = '') => `<input name="${name}" type="${type}" value="${esc(value)}" ${extra}>`;
    const commentField = (required = true) => field(required ? 'კომენტარი' : 'კომენტარი · სურვილისამებრ', `<textarea name="comment" ${required ? 'minlength="3" required' : ''} maxlength="4000" placeholder="მოკლედ აღწერეთ${required ? ' მიზეზი' : ''}…"></textarea>`);
    let pendingBack = null, backStage = null;
    function form(title, fields, submit, caption = 'შენახვა') { const back = pendingBack, stage = backStage; pendingBack = null; backStage = null; modal(title, `<form id="editForm">${fields}<p class="form-error" id="formError" role="alert"></p><button class="primary" type="submit">${caption}</button></form>`); $('editForm').onsubmit = async (ev) => { ev.preventDefault(); const btn = ev.target.querySelector('button[type=submit]'); btn.disabled = true; $('formError').textContent = ''; try {
        const saved = await submit(Object.fromEntries(new FormData(ev.target)));
        $('modal').close();
        await load();
        toast(saved?.kind === 'approval' && saved?.state === 'pending' ? 'მოთხოვნა შენახულია — ელოდება მეორე მენეჯერის დასტურს' : 'ცვლილება და მისი ისტორია შენახულია');
        if (back) await openDetail(back, stage || detailStage);
    }
    catch (e) {
        $('formError').textContent = e.message;
        btn.disabled = false;
    } }; }
    function employeeDays(id) { selectedEmployees = new Set([id]); selectedBranches.clear(); scopeMode = 'employees'; $('branch').value = ''; $('search').value = ''; $('employee').value = ''; view = 'overview'; status = 'all'; page = 0; return load(); }
    let detail = null, detailSeq = 0;
    const sWithAnalysis = (s, a) => ({ ...s, analysis: a });
    const statusNames = { active: 'მიმდინარე', accurate: 'სწორი', issue: 'არასწორი', clarified: 'გასწორებული' };
    const isShift = v => !!v && typeof v === 'object' && !Array.isArray(v) && 'openedAt' in v && 'employeeId' in v;
    const countsText = arr => Array.isArray(arr) ? mirrorDenoms.map((d, i) => [d, arr[i] || 0]).filter(x => x[1]).map(([d, n]) => `${denomName(d)} × ${n}`).join(' · ') : '';
    /* Every history entry says what happened: amounts, counts, old → new value. */
    function eventChanges(e) {
        const b = e.before && typeof e.before === 'object' ? e.before : {}, a = e.after && typeof e.after === 'object' ? e.after : {}, rows = [];
        let changes = 0;
        const row = (label, from, to, cls = '') => { changes++; rows.push(`<div class="chg ${cls}"><span>${label}</span><i>${from}</i><em>→</em><b>${to}</b></div>`); };
        const fact = (label, value, cls = '') => rows.push(`<div class="chg fact ${cls}"><span>${label}</span><b>${value}</b></div>`);
        const mv = v => v == null ? '—' : money(v), sign = v => (v > 0 ? '+' : '') + money(v), same = (x, y) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);
        const shiftName = v => v === 'evening' ? 'საღამოს' : 'დილის';
        if (/ფოტო დაამატა$/.test(e.action || '') && a.category) fact('დაემატა', ({ cash: 'ნაღდის ჩეკის ფოტო', tbc: 'TBC-ის ჩეკის ფოტო', bog: 'საქართველოს ბანკის ჩეკის ფოტო', deposit: 'ჩარიცხვის ქვითრის ფოტო' })[a.category] || 'ფოტო');
        const countsRow = (label, x, y) => {
            if (!Array.isArray(y)) return;
            if (!Array.isArray(x)) { fact(label, mv(mirrorSum(y)) + (countsText(y) ? `<small>${countsText(y)}</small>` : '')); return; }
            if (same(x, y)) return;
            const sx = mirrorSum(x), sy = mirrorSum(y);
            row(label, mv(sx), mv(sy), sy > sx ? 'pos' : sy < sx ? 'neg' : '');
            x.forEach((v, n) => { if ((y[n] || 0) !== (v || 0)) row(`&nbsp;&nbsp;${denomName(mirrorDenoms[n])}`, `${v || 0} ცალი`, `${y[n] || 0} ცალი`, 'sub'); });
        };
        const textRow = (label, x, y) => { x = String(x ?? '').trim(); y = String(y ?? '').trim(); if (x === y) return; if (!x) fact(label, esc(y)); else row(label, esc(x), y ? esc(y) : 'წაიშალა'); };
        const sr = a.statusReview && !same(a.statusReview, b.statusReview) ? a.statusReview : null;
        if (sr && sr.to) row('შემოწმების სტატუსი', esc(reviewNames[sr.from] || statusNames[sr.from] || sr.from || '—'), esc(reviewNames[sr.to] || sr.to), sr.to === 'issue' ? 'neg' : 'pos');
        else if (e.status && e.status.from !== e.status.to) row('ჩანაწერის სტატუსი', esc(statusNames[e.status.from] || e.status.from || '—'), esc(statusNames[e.status.to] || e.status.to || '—'), e.status.to === 'issue' ? 'neg' : e.status.to === 'active' ? '' : 'pos');
        if (e.linked) {
            fact('გადაბმული სმენა', `${esc(e.linked.employeeName || '')} · ${date(e.linked.openedAt)}`);
            if (e.linked.from !== e.linked.to) row(esc(e.linked.label), mv(e.linked.from), mv(e.linked.to));
        }
        if (e.cancelled) fact('გაუქმებული ჩანაწერი', `${e.cancelled.kind === 'addition' ? '+' : '−'}${money(e.cancelled.amount)}${e.cancelled.comment ? ' · ' + esc(e.cancelled.comment) : ''}`, 'neg');
        const opNames = { addition: 'სალაროს შევსება', withdrawal: 'სალაროდან გამოტანა', expense: 'ხარჯი', refund: 'დაბრუნება' };
        if (isShift(a) && !isShift(e.before)) {
            // A new record: the opening count.
            fact('სმენა', shiftName(a.shift));
            countsRow('ჩაბარებული თანხა', null, a.opening);
            if (Array.isArray(a.expected)) {
                const d = mirrorSum(a.opening) - mirrorSum(a.expected);
                fact('წინა სმენის დატოვებული', mv(mirrorSum(a.expected)));
                fact('ჩაბარების სხვაობა', d ? sign(d) : 'ემთხვევა', d ? (d < 0 ? 'neg' : 'pos') : 'pos');
            }
            else fact('წინა სმენის ნაშთი', 'პირველი სმენა — შედარება არ კეთდება');
            if (a.comments?.arrival) fact('კომენტარი', esc(a.comments.arrival));
        }
        else if (typeof e.after !== 'object' || e.after == null) {
            if (e.action === 'ჩარიცხვის დასრულება' && typeof e.after === 'string') fact('ჩარიცხვა დასრულდა', date(e.after), 'pos');
            else if (e.action === 'ჩარიცხვის ქვითრის ფოტო მოიხსნა') fact('ქვითრის ფოტო', 'მოხსნილია');
        }
        else {
            const shifts = isShift(b) && isShift(a);
            countsRow('ჩაბარებული თანხა', b.opening, Array.isArray(b.opening) ? a.opening : null);
            const bc = b.closing ?? b.counted, ac = a.closing ?? a.counted;
            if (shifts || Array.isArray(bc)) countsRow('დათვლილი თანხა', bc, ac);
            const bw = b.withdrawn ?? b.withdrawnSelection, aw = a.withdrawn ?? a.withdrawnSelection;
            if (shifts || Array.isArray(bw)) countsRow(a.closedAt ? 'გატანილი თანხა' : 'გასატანი თანხა', bw, aw);
            if (Array.isArray(bw) && shifts && aw == null) fact('გასატანი თანხა', 'გაუქმდა — თავიდან ირჩევა', 'neg');
            if (Array.isArray(a.remaining) && shifts && !same(b.remaining, a.remaining)) {
                if (Array.isArray(b.remaining)) row('სალაროში დარჩა', mv(mirrorSum(b.remaining)), mv(mirrorSum(a.remaining)));
                else fact('სალაროში დარჩა', mv(mirrorSum(a.remaining)) + (countsText(a.remaining) ? `<small>${countsText(a.remaining)}</small>` : ''));
            }
            for (const [k, label] of [['cash', 'ნაღდის ჩეკი'], ['tbc', 'TBC ჩეკი'], ['bog', 'საქართველოს ბანკის ჩეკი']]) {
                const x = b.receipts?.amounts?.[k], y = a.receipts?.amounts?.[k];
                if (x === y || (x == null && y == null)) continue;
                if (x == null) fact(label, mv(y)); else row(label, mv(x), mv(y));
            }
            if (!b.receipts?.completedAt && a.receipts?.completedAt) {
                const am = a.receipts.amounts || {};
                fact('ჩეკების ჯამი', mv((am.cash || 0) + (am.tbc || 0) + (am.bog || 0)) + `<small>ნაღდი ${mv(am.cash || 0)}${am.tbc ? ' · TBC ' + mv(am.tbc) : ''}${am.bog ? ' · საქ. ბანკი ' + mv(am.bog) : ''}</small>`);
                if (a.depositDue != null) fact('ჩასარიცხი თანხა', money(Math.round(a.depositDue * 100)));
            }
            const bo = b.operations || [], ao = a.operations || [];
            if (Array.isArray(a.operations)) {
                ao.filter(o => !bo.some(x => x.id === o.id)).forEach(o => fact(opNames[o.kind] || esc(o.kind), `${o.kind === 'addition' ? '+' : '−'}${money(o.amount)}${o.comment ? ' · ' + esc(o.comment) : ''}`, o.kind === 'addition' ? 'pos' : 'neg'));
                if (!e.cancelled) bo.filter(o => !ao.some(x => x.id === o.id)).forEach(o => fact('ოპერაცია მოიხსნა', `${o.kind === 'addition' ? '+' : '−'}${money(o.amount)}`, 'neg'));
                if (b.depositDue != null && a.depositDue != null && b.depositDue !== a.depositDue) row('ჩასარიცხი თანხა', money(Math.round(b.depositDue * 100)), money(Math.round(a.depositDue * 100)));
            }
            if (!b.depositCompletedAt && a.depositCompletedAt) fact('ჩარიცხვა დასრულდა', date(a.depositCompletedAt), 'pos');
            else if (b.depositCompletedAt && shifts && !a.depositCompletedAt) fact('ჩარიცხვის ეტაპი', 'თავიდან გაიხსნა — დასასრულებელია', 'neg');
            else if (shifts && b.closedAt && b.depositCompletedAt && a.depositCompletedAt && !same(b.withdrawn, a.withdrawn)) fact('ჩარიცხვის ეტაპი', 'დასრულებული დარჩა', 'pos');
            if (shifts) {
                if (!b.closedAt && a.closedAt) {
                    fact(a.exceptionClosed ? 'სმენა დაიხურა გამონაკლისით' : 'სალარო გადაბარდა', date(a.closedAt));
                    if (!a.exceptionClosed) { if (Array.isArray(a.closing)) fact('დათვლილი თანხა', mv(mirrorSum(a.closing))); if (Array.isArray(a.withdrawn)) fact('გატანილი თანხა', mv(mirrorSum(a.withdrawn))); }
                }
                else if (b.closedAt && a.closedAt && b.closedAt !== a.closedAt) row('დასრულების დრო', date(b.closedAt), date(a.closedAt));
                if (b.openedAt !== a.openedAt) row('ჩაბარების დრო', date(b.openedAt), date(a.openedAt));
                if (!b.exceptionClosed && a.exceptionClosed) fact('საბოლოო დათვლა', 'არ არის', 'neg');
                if (!b.recoveryRemaining && a.recoveryRemaining) countsRow('აღდგენილი ნაშთი', null, a.recoveryRemaining);
                if (!b.bankConfirmation && a.bankConfirmation) fact('ბანკში ჩარიცხვა დადასტურდა', money(a.bankConfirmation.amount) + (a.bankConfirmation.reference ? ' · ' + esc(a.bankConfirmation.reference) : ''), 'pos');
                if (!b.nextShiftId && a.nextShiftId) {
                    fact('სალარო ჩაიბარა', esc(e.actor_name || 'შემდეგმა თანამშრომელმა'));
                    fact('დატოვებულთან შედარება', a.outgoingMismatch ? 'არ ემთხვევა' : 'ემთხვევა', a.outgoingMismatch ? 'neg' : 'pos');
                }
                else if (!!b.outgoingMismatch !== !!a.outgoingMismatch) row('შემცვლელთან შედარება', b.outgoingMismatch ? 'არ ემთხვეოდა' : 'ემთხვეოდა', a.outgoingMismatch ? 'არ ემთხვევა' : 'ემთხვევა', a.outgoingMismatch ? 'neg' : 'pos');
                if (Array.isArray(b.expected) && Array.isArray(a.expected) && !same(b.expected, a.expected)) row('წინა სმენის დატოვებული', mv(mirrorSum(b.expected)), mv(mirrorSum(a.expected)));
                if (Array.isArray(b.delta) && Array.isArray(a.delta) && !same(b.delta, a.delta)) row('ჩაბარების სხვაობა', sign(mirrorSum(b.delta)), sign(mirrorSum(a.delta)), mirrorSum(a.delta) === 0 ? 'pos' : 'neg');
                if (b.shift !== a.shift) row('სმენა', shiftName(b.shift), shiftName(a.shift));
                textRow('ჩაბარების კომენტარი', b.comments?.arrival, a.comments?.arrival);
                textRow('გადაბარების კომენტარი', b.comments?.departure, a.comments?.departure);
                textRow('გატანის კომენტარი', b.comments?.withdraw, a.comments?.withdraw);
                textRow('დახურვის მიზეზი', b.comments?.exception, a.comments?.exception);
                textRow('ჩეკების კომენტარი', b.receipts?.comment, a.receipts?.comment);
                textRow('ჩარიცხვის კომენტარი', b.receipts?.depositComment, a.receipts?.depositComment);
                const photos = s => [...(s.files || []), ...(s.receipts?.photos || [])].filter(p => !p.deletedAt).length, pd = photos(a) - photos(b);
                if (pd > 0) fact('ფოტო', `დაემატა · ${pd}`); else if (pd < 0) fact('ფოტო', `მოიხსნა · ${-pd}`);
            }
            else if (e.action === 'დასრულებული სმენის ჩარიცხვის ქვითარი აიტვირთა') fact('ქვითრის ფოტო', 'აიტვირთა');
            else if (Array.isArray(a.remaining) && !e.before) countsRow('დატოვებული თანხა', null, a.remaining);
            // Settings and administration
            if (a.kind === 'float-policy' || b.kind === 'float-policy') {
                const x = b.policy || {}, y = a.policy || {};
                for (const [k, label] of [['minimum', 'ხურდის საერთო მინიმუმი'], ['coins', 'მონეტების მინიმუმი'], ['notes', 'წვრილი კუპიურების მინიმუმი']])
                    if (x[k] !== y[k]) { if (x[k] == null) fact(label, mv(y[k])); else row(label, mv(x[k]), mv(y[k])); }
                for (const k of Object.keys(y.counts || {})) if ((x.counts || {})[k] !== y.counts[k]) { const label = denomName(Number(k) / 100) + ' · მინიმუმი'; if ((x.counts || {})[k] == null) fact(label, y.counts[k] + ' ცალი'); else row(label, x.counts[k] + ' ცალი', y.counts[k] + ' ცალი'); }
                if (a.branchId) fact('ობიექტი', esc(branchName(a.branchId)));
            }
            else if ('access_version' in a || 'access_version' in b) {
                if (!e.before) { fact('თანამშრომელი', esc(a.name || '')); if (a.branch_id) fact('ობიექტი', esc(branchName(a.branch_id))); }
                else {
                    textRow('სახელი', b.name, a.name);
                    if (b.branch_id !== a.branch_id) row('ობიექტი', esc(b.branch_id ? branchName(b.branch_id) : '—'), esc(a.branch_id ? branchName(a.branch_id) : '—'));
                    if (b.requested_branch_id !== a.requested_branch_id && a.requested_branch_id) fact('მოთხოვნილი ობიექტი', esc(branchName(a.requested_branch_id)));
                    if (b.status !== a.status) row('დაშვება', esc(labels[b.status] || b.status || '—'), esc(labels[a.status] || a.status || '—'));
                    if (b.role !== a.role) row('როლი', esc(labels[b.role] || b.role || '—'), esc(labels[a.role] || a.role || '—'));
                    textRow('ტელეფონი', b.phone, a.phone);
                }
            }
            else if (a.kind === 'approval') {
                fact('მოთხოვნა', esc(labels[a.type] || a.type));
                if (a.amount) fact('თანხა', sign(a.amount));
                if (Array.isArray(a.counts) && !e.before) countsRow('ნაშთი', null, a.counts);
                if (a.month) fact('თვე', esc(a.month));
                if (e.before && b.state !== a.state) row('გადაწყვეტილება', 'ელოდებოდა', esc(labels[a.state] || a.state), a.state === 'approved' ? 'pos' : 'neg');
                if (a.requestedName && e.before) fact('მომთხოვნი', esc(a.requestedName));
            }
            else if (a.kind === 'case' && !sr) {
                if ((b.state || '') !== (a.state || '')) row('განხილვა', esc(labels[b.state] || b.state || '—'), esc(labels[a.state] || a.state || '—'));
                if ((b.adjustment || 0) !== (a.adjustment || 0)) row('თანხის შესწორება', sign(b.adjustment || 0), sign(a.adjustment || 0));
                if (a.resolution && a.resolution !== b.resolution) fact('დასკვნა', esc(a.resolution));
            }
            else if (String(a.id || b.id || '').startsWith('period:')) {
                const [, br, mo] = String(a.id || b.id).split(':');
                fact('თვე', esc(mo || '')); fact('ობიექტი', esc(branchName(br)));
                row('თვის სტატუსი', b.closed ? 'დახურული' : 'ღია', a.closed ? 'დახურული' : 'ღია');
            }
            else if ('restored' in a) fact('აღდგენილი ჩანაწერები', String(a.restored));
            else if ('digest' in a) fact('სარეზერვო ასლი', esc(String(a.id || '').slice(0, 28)));
            else if (!e.before && a.name && a.id && !('employeeId' in a) && !('category' in a) && !('mime' in a)) fact('ობიექტი', esc(a.name));
        }
        return rows.length ? `<div class="chg-list"><strong>${changes ? 'რა შეიცვალა' : 'დეტალები'}</strong>${rows.join('')}</div>` : '';
    }
    function timeline(events) { return `<div class="timeline">${events.map(e => `<div class="event ${e.source === 'employee' ? 'by-employee' : 'by-manager'}"><strong>${esc(e.action)}</strong><small>${date(e.at)} · ${esc(e.actor_name)}${e.source ? `<span class="evt-tag">${e.source === 'employee' ? 'თანამშრომელი' : 'მენეჯერი'}</span>` : ''}</small>${e.comment ? `<p class="evt-comment"><b>მიზეზი / კომენტარი:</b> ${esc(e.comment)}</p>` : ''}${eventChanges(e)}${e.before != null || e.after != null ? `<details class="evt-tech"><summary>ტექნიკური დეტალები</summary><pre>${esc(JSON.stringify({ მანამდე: e.before, შემდეგ: e.after }, null, 2))}</pre></details>` : ''}</div>`).join('') || '<p class="muted">მოქმედებები ჯერ არ არის.</p>'}</div>`; }
    const stageDefs = [['arrival', 'ჩაბარება', 'შესვლა'], ['count', 'დათვლა', '1'], ['receipts', 'ჩეკები', '2'], ['withdraw', 'თანხის აღება', '3'], ['deposit', 'ქვითარი და დასრულება', '4']];
    const stageLabels = { saved: 'შენახულია', issue: 'შესამოწმებელია', current: 'ივსება', waiting: 'ჯერ არ შევსებულა' };
    let stageFilter = 'all', detailStage = 'arrival';
    const stagesFor = s => s.analysis?.stages || [];
    const stageIssue = s => stagesFor(s).some(p => p.status === 'issue');
    function pageOverview(ss) { return `<section class="page-overview"><h2>თანამშრომლის გვერდების მიხედვით</h2><p class="muted">აირჩიეთ გვერდი და ნახეთ, ვისთან რა არის შესამოწმებელი. ერთი სხვაობა შეიძლება ორ გვერდს უკავშირდებოდეს.</p><div class="stage-grid">${stageDefs.map(([key, label, num]) => { const affected = ss.filter(s => needsReview(s) && s.analysis.status !== 'resolved' && stagesFor(s).find(p => p.id === key)?.status === 'issue').length; const saved = ss.filter(s => stagesFor(s).find(p => p.id === key)?.status === 'saved').length; return `<button class="stage-card ${affected ? 'has-issue' : ''} ${view === 'risks' && stageFilter === key ? 'selected' : ''}" data-action="stage-filter" data-id="${key}"><span class="stage-number">${num}</span><strong>${label}</strong><span>${affected ? affected + ' სმენა შესამოწმებელია' : 'ღია შეუსაბამობა არ არის'}</span><small>${saved} გვერდი შენახულია</small></button>`; }).join('')}</div></section>`; }
    function stageSummary(s) { const issues = stagesFor(s).filter(p => p.status === 'issue'); if (issues.length)
        return issues.map(p => `<div class="page-reason"><strong>${esc(p.title)}</strong><span>${esc(p.issues.join(' '))}</span></div>`).join(''); return `<p>${esc(s.analysis.reasons.filter(r => r.severity !== 'low').map(r => r.label).join(' · ') || 'გვერდებზე შეუსაბამობა არ არის')}</p>`; }
    function stageLinks(s) { return `<div class="stage-links">${stagesFor(s).map(p => `<button data-action="open-stage" data-id="${esc(s.id)}|${p.id}" class="stage-link ${p.status}" title="${esc(p.title + ' · ' + stageLabels[p.status])}">${esc(stageDefs.find(d => d[0] === p.id)?.[1] || p.title)} <span>${p.status === 'issue' ? '!' : p.status === 'saved' ? '✓' : p.status === 'current' ? '…' : '—'}</span></button>`).join('')}</div>`; }
    function stageRows(ss) { return stageFilter === 'all' ? ss : ss.filter(s => stagesFor(s).some(p => p.id === stageFilter)); }
    function stageNeedsReview(s) { return stageFilter === 'all' ? needsReview(s) : needsReview(s) && s.analysis.status !== 'resolved' && stagesFor(s).find(p => p.id === stageFilter)?.status === 'issue'; }
    function metricRows(items) { return `<div class="detail-metrics">${items.map(([label, value]) => `<div>${esc(label)}<strong>${money(value)}</strong></div>`).join('')}</div>`; }
    /* ფოტო მცირდება (გრძელი გვერდი 1600 px-მდე) და JPEG-ად იგზავნება, რომ 2 მბ-ის ზღვარში ჩაეტიოს. */
    async function photoData(file) {
        const url = URL.createObjectURL(file);
        try {
            const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('ფაილი ფოტო არ არის ან ვერ იკითხება.')); i.src = url; });
            for (const [side, q] of [[1600, .82], [1280, .7], [960, .6]]) {
                const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
                c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
                const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
                const data = c.toDataURL('image/jpeg', q);
                if (data.length * .75 < 2000000) return data;
            }
            throw new Error('ფოტო ძალიან დიდია.');
        }
        finally { URL.revokeObjectURL(url); }
    }
    function photoGrid(files, emptyText) {
        return `<div class="photo-grid">${files.map(f => {
            const src = f.training || (f.simulation && !f.objectKey) ? 'assets/practice-receipt.svg' :
                (training && f.practiceFile ? '/api/control/practice/file?training=1&id=' : '/api/files/') + encodeURIComponent(f.id);
            return `<a target="_blank" rel="noopener" href="${src}"><img src="${src}" alt="${esc(f.name || 'ქვითარი')}"><span>${date(f.at)}${f.manager ? ' · მენეჯერმა დაამატა' : ''}</span></a>`;
        }).join('') || '<p class="muted">' + esc(emptyText) + '</p>'}</div>`;
    }
    function pagePhotos(keys, phases = [], emptyText = 'ამ გვერდის ფოტო ჯერ არ არის შენახული.') {
        const photos = detail.shift.receipts?.photos || [];
        const ids = new Set(photos.filter(p => keys.includes(p.category) && !p.deletedAt).map(p => p.id));
        return photoGrid(detail.files.filter(f => ids.has(f.id) || phases.includes(f.phase) && !f.deletedAt), emptyText);
    }
    /* Photo viewer (zoom) and PDF export of the open record */
    (function () {
        let box, img, scale = 1, tx = 0, ty = 0, drag = null;
        function apply() { img.style.transform = `translate(${tx}px,${ty}px) scale(${scale})`; box.querySelector('.pv-zoom').textContent = Math.round(scale * 100) + '%'; }
        function zoom(f) { scale = Math.min(6, Math.max(.5, scale * f)); if (scale <= 1) { tx = 0; ty = 0; } apply(); }
        function build() {
            box = document.createElement('dialog'); box.className = 'photo-viewer';
            box.innerHTML = '<div class="pv-bar"><span class="pv-title"></span><span class="pv-tools"><button type="button" data-z="out" aria-label="დაპატარავება">−</button><b class="pv-zoom">100%</b><button type="button" data-z="in" aria-label="გადიდება">+</button><button type="button" data-z="reset">1:1</button><a class="pv-open" target="_blank" rel="noopener">ახალ ფანჯარაში</a><button type="button" data-z="close" aria-label="დახურვა">✕</button></span></div><div class="pv-stage"><img alt="" draggable="false"></div>';
            document.body.appendChild(box); img = box.querySelector('img');
            box.addEventListener('click', e => { const z = e.target.closest('[data-z]')?.dataset.z; if (z === 'in') zoom(1.4); else if (z === 'out') zoom(1 / 1.4); else if (z === 'reset') { scale = 1; tx = ty = 0; apply(); } else if (z === 'close' || e.target.classList.contains('pv-stage')) box.close(); });
            box.querySelector('.pv-stage').addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
            img.addEventListener('dblclick', () => { scale = scale > 1 ? 1 : 2.5; if (scale === 1) tx = ty = 0; apply(); });
            img.addEventListener('pointerdown', e => { if (scale > 1) { drag = { x: e.clientX - tx, y: e.clientY - ty }; img.setPointerCapture(e.pointerId); } });
            img.addEventListener('pointermove', e => { if (drag) { tx = e.clientX - drag.x; ty = e.clientY - drag.y; apply(); } });
            img.addEventListener('pointerup', () => { drag = null; });
            box.addEventListener('close', () => { img.removeAttribute('src'); });
        }
        document.addEventListener('click', e => {
            const a = e.target.closest('.photo-grid a'); if (!a) return;
            e.preventDefault(); if (!box) build();
            scale = 1; tx = ty = 0; img.src = a.getAttribute('href'); img.alt = a.querySelector('img')?.alt || '';
            box.querySelector('.pv-title').textContent = (img.alt || 'ფოტო') + ' · ' + (a.querySelector('span')?.textContent || '');
            box.querySelector('.pv-open').href = a.getAttribute('href'); apply(); box.showModal();
        });
        const loadScript = src => new Promise((ok, fail) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = () => fail(new Error('ბიბლიოთეკა ვერ ჩაიტვირთა')); document.head.appendChild(el); });
        document.addEventListener('click', async e => {
            const btn = e.target.closest('[data-pdf]'); if (!btn || btn.disabled) return;
            const name = (document.querySelector('.cash-mirror .mirror-intro h2')?.textContent || 'ჩანაწერი').trim(), label = btn.textContent;
            btn.disabled = true; btn.textContent = 'PDF მზადდება…';
            const body = $('modalBody'), zoom = body.style.zoom;
            try {
                if (!window.html2canvas) await loadScript('vendor/html2canvas.min.js');
                if (!window.jspdf) await loadScript('vendor/jspdf.umd.min.js');
                body.style.zoom = ''; document.body.classList.add('pdf-capture');
                await new Promise(r => setTimeout(r, 80));
                const canvas = await window.html2canvas(body, { scale: 2, useCORS: true, backgroundColor: '#f7f8f3', logging: false, windowWidth: Math.max(1200, body.scrollWidth), scrollX: 0, scrollY: 0 });
                const pdf = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' }), W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), m = 6;
                let w = W - 2 * m, h = w * canvas.height / canvas.width; if (h > H - 2 * m) { h = H - 2 * m; w = h * canvas.width / canvas.height; }
                pdf.addImage(canvas.toDataURL('image/jpeg', .92), 'JPEG', m + (W - 2 * m - w) / 2, m, w, h);
                const file = 'სალაროს-ჩანაწერი-' + name.replace(/[^\p{L}\p{N}]+/gu, '-') + '.pdf';
                pdf.save(file);
            } catch (err) {
                toast('PDF ვერ შეიქმნა: ' + err.message);
            } finally { document.body.classList.remove('pdf-capture'); body.style.zoom = zoom; btn.disabled = false; btn.textContent = label; }
        });
    })();
    const mirrorDenoms = [200, 100, 50, 20, 10, 5, 2, 1, .5, .2, .1, .05, .02, .01];
    const mirrorSum = arr => Array.isArray(arr) ? arr.reduce((v, n, i) => v + (n || 0) * Math.round((mirrorDenoms[i] || 0) * 100), 0) : null;
    const denomName = n => n >= 1 ? n + ' ₾' : Math.round(n * 100) + ' თეთრი';
    function mirrorArt(n) { return n >= .05 ? `<img src="assets/${n >= 5 ? n : 'coin-' + n}.webp" alt="${denomName(n)}" draggable="false">` : `<span class="mirror-coin" role="img" aria-label="${denomName(n)}">${Math.round(n * 100)}<small>თეთრი</small></span>`; }
    function mirrorCounts(counts, comparison = null, kind = 'count') {
        const items = mirrorDenoms.map((n, i) => ({ n, i, value: counts == null ? null : counts[i] ?? 0, expected: comparison == null ? null : comparison[i] ?? 0 })).filter(x => x.n >= .05);
        const mismatch = kind === 'arrival' && counts != null && comparison != null ? items.filter(x => x.value !== x.expected) : [];
        const bad = mismatch.length ? `<section class="mirror-mismatches"><h3>შესამოწმებელია · ${mismatch.length}</h3>${mismatch.map(x => `<article class="mirror-mismatch"><div class="mirror-denom-head">${mirrorArt(x.n)}<strong>${denomName(x.n)}</strong><span>არ ემთხვევა</span></div><div class="mirror-compare"><div>უნდა იყოს<output>${x.expected} ცალი</output></div><div>დათვლილია<output>${x.value} ცალი</output></div></div><p>სხვაობა: ${x.value - x.expected > 0 ? '+' : ''}${x.value - x.expected} ცალი · ${money((x.value - x.expected) * Math.round(x.n * 100))}</p></article>`).join('')}</section>` : '';
        const grid = group => { const list = items.filter(x => (group === 'notes' ? x.n >= 5 : x.n < 5) && !mismatch.includes(x)); return list.length ? `<section class="mirror-cash-group"><h3>${group === 'notes' ? 'კუპიურები' : 'მონეტები'}${mismatch.length ? ' · ემთხვევა' : ''}</h3><div class="mirror-cash-grid">${list.map(x => `<article class="mirror-cash-card ${x.n < 5 ? 'coin' : ''} ${(kind === 'count' && x.value === 0) || (kind === 'withdraw' && !x.value && !x.expected) ? 'zero-count' : ''} ${kind === 'withdraw' && x.value != null && x.expected != null && x.value > x.expected ? 'invalid' : ''}"><div class="mirror-art">${mirrorArt(x.n)}</div><div class="mirror-count"><strong>${denomName(x.n)}</strong><output aria-label="${denomName(x.n)} — ${kind === 'withdraw' ? 'არჩეული' : 'დათვლილი'} რაოდენობა">${x.value == null ? '—' : x.value}<small>ცალი</small></output>${kind === 'withdraw' ? `<small>სალაროშია: ${x.expected == null ? '—' : x.expected} ცალი</small>` : kind === 'arrival' && x.expected !== null ? `<small>${x.value === x.expected ? '✓ ემთხვევა' : 'შესადარებელი: ' + x.expected + ' ცალი'}</small>` : ''}</div></article>`).join('')}</div></section>` : ''; };
        return bad + grid('notes') + grid('coins');
    }
    function handoverCounts(left, found) {
        const rows = mirrorDenoms.map((n, i) => {
            const before = left?.[i], after = found?.[i];
            const delta = Number.isInteger(before) && Number.isInteger(after) ? after - before : null;
            return `<tr class="${delta ? 'different' : ''} ${!before && !after ? 'zero-row' : ''}"><th scope="row"><span class="handover-art" aria-hidden="true">${mirrorArt(n)}</span>${denomName(n)}</th><td>${before ?? '—'}</td><td>${after ?? '—'}</td><td>${delta == null ? '—' : delta === 0 ? '✓' : (delta > 0 ? '+' : '') + delta}</td></tr>`;
        });
        const group = (title, entries) => `<tbody><tr><th colspan="4" class="denom-group">${title}</th></tr>${entries.join('')}</tbody>`;
        return `<section class="handover-counts"><h3>გადაბარება ნომინალების მიხედვით</h3><p>რაოდენობა ცალებში</p><table><thead><tr><th>ნომინალი</th><th>დატოვა</th><th>ჩაიბარა</th><th>სხვაობა</th></tr></thead>${group('კუპიურები', rows.slice(0, 6))}${group('მონეტები', rows.slice(6, 12))}</table></section>`;
    }
    const mirrorNote = t => t ? `<section class="mirror-comment"><h3>თანამშრომლის კომენტარი</h3><div>${esc(t)}</div></section>` : '';
    function mirrorPhotoBox(key, amount) {
        const saved = (detail.shift.receipts?.photos || []).some(p => p.category === key && !p.deletedAt);
        if (saved) return pagePhotos([key]);
        return `<p class="muted">${amount == null ? 'თანხა მითითებული არ არის · ფოტო საჭირო არ არის.' : amount === 0 ? 'თანხა 0.00 ₾ · ფოტო საჭირო არ არის.' : 'ფოტო არ არის ატვირთული.'}</p>`;
    }
    function stageContent(key) {
        const s = detail.shift, a = detail.analysis, counts = s.closedAt ? s.closing : s.counted ?? s.closing, withdrawn = s.closedAt ? s.withdrawn : s.withdrawnSelection ?? s.withdrawn, cash = s.receipts?.amounts?.cash, expected = Number.isSafeInteger(cash) && a.opening !== null ? a.opening + cash + a.operations : null, actual = mirrorSum(counts), chosen = mirrorSum(withdrawn);
        if (key === 'arrival') {
            const left = detail.leftCounts ?? s.expected;
            const mismatch = s.opening && left && s.opening.some((n, i) => n !== left[i]);
            const previous = detail.incoming?.from || s.previousEmployee;
            return `<div class="mirror-arrival-result ${mismatch ? 'issue' : ''}"><span class="result-symbol">${mismatch ? '!' : s.opening ? '✓' : '—'}</span><h3>${mismatch ? 'სალარო ჩაიბარა · არის სხვაობა' : s.acceptedWithoutCount ? 'სალარო ჩაიბარა დათვლის გარეშე · პასუხისმგებლობა აიღო' : s.opening ? 'სალარო ჩაიბარა' : 'ჩაბარება ჯერ არ შენახულა'}</h3><p>${s.shift === 'evening' ? 'საღამოს სმენა · 17:30–00:00' : 'დილის სმენა · 09:00–17:30'}</p>${left ? `<div class="handover-who"><div class="who-left"><small>დატოვა</small><b>${esc(previous || 'წინა სმენა')}</b><strong class="who-amount">${money(mirrorSum(left))}</strong><span>${detail.incoming?.closedAt ? date(detail.incoming.closedAt) : ''}</span></div><div class="who-took"><small>ჩაიბარა</small><b>${esc(s.employeeName)}</b><strong class="who-amount">${money(a.opening)}</strong><span>${date(s.openedAt)}</span></div></div>` : `<div class="handover-who"><div class="who-took"><small>ჩაიბარა</small><b>${esc(s.employeeName)}</b><strong class="who-amount">${money(a.opening)}</strong><span>${date(s.openedAt)}</span></div></div><p>წინა სმენის დათვლა არ არის შენახული.</p>`}${metricRows([['თანხის სხვაობა', left && s.opening ? a.opening - mirrorSum(left) : null]])}</div>` + handoverCounts(left, s.opening) + mirrorNote(s.comments?.arrival) + `<details class="advanced"><summary>ჩაბარების ფოტო</summary>${pagePhotos([], ['arrival'])}</details>`;
        }
        if (key === 'count')
            return `<p class="mirror-helper">სმენის დასრულებისას თანამშრომლის მიერ დათვლილი კუპიურები და მონეტები.</p>` + movesList(s) + metricRows([['დათვლილია', actual], ['ჩეკით მოსალოდნელია', expected], ['სხვაობა', actual !== null && expected !== null ? actual - expected : null]]) + mirrorCounts(counts) + `<div class="mirror-total"><span>დათვლილი ჯამი</span><strong>${money(actual)}</strong></div>` + mirrorNote(s.comments?.departure) + `<details class="advanced"><summary>დათვლის ფოტო და შედარების წესი</summary><p class="muted">მოსალოდნელი = ჩაბარებული + ნაღდი გაყიდვები + დამატება − დაბრუნება − ხარჯი − შუალედური გატანა. ჯამური სხვაობა კონკრეტულ კუპიურაზე შეცდომას არ ადასტურებს.</p>${pagePhotos([], ['departure'])}</details>`;
        if (key === 'receipts') {
            const amounts = ['cash', 'tbc', 'bog'].map(k => s.receipts?.amounts?.[k]);
            const total = Number.isSafeInteger(amounts[0]) && amounts.slice(1).every(v => v == null || Number.isSafeInteger(v))
                ? amounts.reduce((sum, v) => sum + (v ?? 0), 0) : null;
            return `<p class="mirror-helper">თანამშრომლის მიერ დაფიქსირებული თანხები და შესაბამისი ჩეკები.</p>` + ['cash', 'tbc', 'bog'].map(k => { const amount = s.receipts?.amounts?.[k]; return `<section class="mirror-receipt ${k}"><header><img src="assets/payment-${k}.svg" alt=""><h3>${({ cash: 'ნაღდი', tbc: 'TBC ბანკი', bog: 'საქართველოს ბანკი' })[k]}</h3><span>${Number.isSafeInteger(amount) ? 'შენახულია' : k === 'cash' ? 'შესავსებია' : 'სურვილისამებრ'}</span></header><output class="mirror-money" aria-label="${({ cash: 'ნაღდი', tbc: 'TBC ბანკი', bog: 'საქართველოს ბანკი' })[k]} — თანხა">${money(amount)}</output>${mirrorPhotoBox(k, amount)}</section>`; }).join('') + mirrorNote(s.receipts?.comment) + `<div class="mirror-total"><span>ჩეკების საერთო ჯამი<small>ნაღდი + TBC + საქართველოს ბანკი</small></span><strong>${money(total)}</strong></div><p class="muted">ფოტოსა და შეყვანილი თანხის შესაბამისობა გადაამოწმეთ ვიზუალურად.</p>`;
        }
        if (key === 'withdraw') {
            const due = Number.isSafeInteger(cash) ? Math.max(0, cash + a.operations) : null;
            return `<p class="mirror-helper">თანამშრომლის მიერ გასატანად შერჩეული კუპიურები.</p><section class="mirror-recommendation"><h3>ჩასარიცხი თანხის რეკომენდაცია</h3>${metricRows([['სმენის დასაწყისში ჩაბარებული', a.opening], ['სმენის ბოლოს დათვლილი', actual], ['ჩასარიცხი თანხა', due]])}<p>დამრგვალება: 50 თეთრამდე ქვემოთ. საბოლოო არჩევანი შეიძლება განსხვავდებოდეს ხელმისაწვდომი კუპიურების მიხედვით.</p><div class="mirror-withdraw-summary"><span>თანამშრომელმა შეარჩია<strong>${money(chosen)}</strong></span><span>სალაროში დარჩა<strong>${money(s.closedAt ? a.remaining : actual !== null && chosen !== null ? actual - chosen : null)}</strong></span></div><p>ჩასარიცხ თანხასთან სხვაობა: <strong>${money(due !== null && chosen !== null ? chosen - due : null)}</strong></p></section>` + mirrorCounts(withdrawn, counts, 'withdraw') + mirrorNote(s.comments?.withdraw) + `<details class="advanced"><summary>გატანის ფოტო</summary>${pagePhotos([], ['withdraw'])}</details>`;
        }
        return `<p class="mirror-helper">თანამშრომლის მიერ შენახული ჩარიცხვის დამადასტურებელი ქვითარი.</p><section class="mirror-receipt deposit"><output class="mirror-money">გატანილია · ${money(chosen)}</output>${mirrorPhotoBox('deposit', chosen)}</section>` + mirrorNote(s.receipts?.depositComment) + (s.depositHistory || []).map(previous =>
            `<details class="advanced"><summary>ჩარიცხვა შესწორებამდე · ${money(previous.amount)}</summary><p>${previous.completedAt ? 'დასრულდა · ' + date(previous.completedAt) : 'დასრულება არ დაფიქსირებულა'}</p>${mirrorNote(previous.comment)}${photoGrid((previous.photos || []).filter(p => !p.deletedAt), 'ამ ჩარიცხვას ფოტო არ ახლავს.')}</details>`
        ).join('') + `<div class="mirror-completion ${s.closedAt ? 'complete' : ''}"><span>${s.closedAt ? '✓' : '◷'}</span><strong>${s.closedAt ? 'ფიზიკური გადაბარება დასრულებულია' : 'სმენა ჯერ არ დასრულებულა'}</strong><small>${s.closedAt ? date(s.closedAt) : 'ნაჩვენებია ბოლო შენახული მონაცემები'}</small></div>` ;
    }
    function movesList(s) {
        const ops = s.operations || []; if (!ops.length) return '';
        const names = { addition: '＋ შევსება', withdrawal: '− გამოტანა', expense: '− ხარჯი', refund: '− დაბრუნება' };
        return `<div class="cash-moves"><strong>სალაროს მოძრაობა</strong>${ops.map(o => `<div class="cash-move ${o.kind === 'addition' ? 'in' : 'out'}"><span>${names[o.kind] || esc(o.kind)}</span><b>${o.kind === 'addition' ? '+' : '−'}${money(o.amount)}</b><small>${date(o.at)}${o.by ? ' · ' + esc(o.by) : ''}${o.comment ? ' · ' + esc(o.comment) : ''}</small>${o.manager && !isViewOnly() ? `<button type="button" class="move-cancel" data-action="cash-move-cancel" data-id="${esc(s.id)}|${esc(o.id)}">✕ გაუქმება</button>` : ''}</div>`).join('')}</div>`;
    }
    // With real accounts and a single manager there is nobody to give a second confirmation.
    function soleManager() { return !directoryAccounts || data.employees.filter(e => ['manager', 'admin', 'reviewer'].includes(e.role) && e.status === 'active' && !e.archived).length <= 1; }
    function statusText(s) { const c = caseStatus(s); return c === 'active' ? (s.closedAt ? 'მიმდინარე · ჩარიცხვა დასასრულებელია' : 'მიმდინარე') : c === 'issue' ? 'არასწორი' : s.analysis.clarified ? 'გასწორებული' : 'სწორი'; }
    function detailNotices(s) {
        const pend = detail.pendingRequests || [], waiting = pend.filter(r => r.type !== 'recovery');
        let html = '';
        if (s.concealed)
            html += `<div class="callout detail-block"><strong>ჩანს მხოლოდ ჩაბარება</strong><p>ამ სმენის დათვლა, ჩეკები და თანხის აღება გამოჩნდება მას შემდეგ, რაც შემდეგი თანამშრომელი სალაროს თავად დათვლის და ჩაიბარებს.</p></div>`;
        if (waiting.length)
            html += `<div class="callout detail-block"><strong>მეორე დასტურს ელოდება</strong>${waiting.map(r => `<p>${esc(labels[r.type] || r.type)} · ${esc(r.requestedName || '')} · ${date(r.requestedAt)}</p>`).join('')}</div>`;
        return html;
    }
    function recordActions(s) {
        const links = [button('record-history', 'მოქმედებების ისტორია', s.id)];
        if (detail.corrections?.length) links.push(button('correction-history', 'შესწორებების ისტორია', s.id));
        if (s.closedAt) links.push(button('correct-fields', 'ველის შესწორება', s.id));
        if (!s.closedAt) links.push(button('exception', 'გამონაკლისით დახურვა', s.id));
        return `<details class="advanced record-actions"><summary>ჩანაწერის მოქმედებები</summary><div class="actions">${links.join('')}</div></details>`;
    }

    /* mobile helpers: tap a row to open it; filter panel; quick date ranges; stage accordion */
    document.addEventListener('click', e => {
        const row = e.target.closest?.('.cycle-row');
        if (row && !e.target.closest('button,a,input,select,textarea,label')) { row.querySelector('[data-action="open-stage"]')?.click(); return; }
        const tog = e.target.closest?.('#filterToggle');
        if (tog) { document.body.classList.toggle('filters-open'); tog.setAttribute('aria-expanded', document.body.classList.contains('filters-open')); return; }
        const q = e.target.closest?.('[data-quick]');
        if (q) { const r = quickRange(q.dataset.quick); $('dateFrom').value = r.from; $('dateTo').value = r.to; $('dateSearch').click(); document.body.classList.remove('filters-open'); return; }
        const head = e.target.closest?.('.stage-col > header');
        if (head && window.innerWidth <= 800 && !e.target.closest('button')) head.parentElement.classList.toggle('m-open');
    });
    function fitDetail() {
        const m = $('modal'), body = $('modalBody'); if (!m?.classList.contains('cash-mirror') || !body) return;
        body.style.zoom = ''; if (window.innerWidth <= 800) return; const avail = m.clientHeight - (m.querySelector('.modal-head')?.offsetHeight || 0) - 6, need = body.scrollHeight;
        if (need > avail) body.style.zoom = String(Math.max(.6, Math.floor(avail / need * 100) / 100));
    }
    window.addEventListener('resize', () => { if ($('modal')?.open && $('modal').classList.contains('cash-mirror')) fitDetail(); });
    function renderDetail() {
        const s = detail.shift, a = detail.analysis, p = a.stages.find(x => x.id === detailStage) || a.stages[0];
        detailStage = p.id;
        const isArrival = p.id === 'arrival', index = a.stages.findIndex(x => x.id === p.id);
        modal('სალაროს ჩანაწერი', `<div class="mirror-intro"><div><span>GIFTOY · სმენის ჩანაწერი</span><h2>${esc(s.employeeName)}</h2><p>${esc(branchName(s.branchId))} · ${s.shift === 'evening' ? 'საღამოს' : 'დილის'} სმენა</p></div><div class="mirror-dates"><button type="button" class="secondary cash-move-btn" data-action="cash-move" data-id="${esc(s.id)}">± სალარო</button><button type="button" class="secondary pdf-btn" data-pdf>⬇ PDF</button><span>ჩაიბარა: ${date(s.openedAt)}</span> <span>${s.closedAt ? (s.exceptionClosed ? 'მენეჯერმა დახურა: ' : 'სალარო გადააბარა: ') + date(s.closedAt) : 'სმენა მიმდინარეობს'}</span></div></div>${workInProgress(sWithAnalysis(s, a)) ? `<div class="detail-review"><span>სმენა მიმდინარეობს</span>${s.closedAt ? `<button type="button" class="primary finish-btn" data-action="finish" data-id="${esc(s.id)}">✓ საქმის დასრულება</button>` : button('exception', 'დახურვა', s.id)}</div>` : `<div class="detail-review"><span>შემოწმება</span>${reviewButtons(sWithAnalysis(s, a))}</div>`}${detailNotices(s)}${floatDetails(s)}<div class="print-only-info"><section class="cycle-detail-chain"><strong>სმენის მფლობელი · ${esc(s.employeeName)}</strong><p><b>სტატუსი: ${esc(statusText(sWithAnalysis(s, a)))}</b></p><p>ჩაიბარა ${money(a.opening)} · დათვალა ${money(a.closing)} · გაიტანა ${money(a.withdrawn)} · დატოვა ${money(a.remaining)}</p>${s.depositCompletedAt ? '<p>ჩარიცხვა დასრულდა · ' + date(s.depositCompletedAt) + '</p>' : ''}</section>${handoverNotice(detail.incoming)}${handoverNotice(detail.outgoing)}${detail.outgoing?.differences.length && detail.successor ? button('open-stage', 'შემცვლელის დათვლის ნახვა', detail.successor.id + '|arrival') : ''}</div><div class="stage-board">${a.stages.map((x, n) => { const ws = sWithAnalysis(s, a); return `<section class="stage-col ${x.status} ${x.id === p.id ? 'focus' : ''}" id="stage-${x.id}"><header><b>${String(n + 1).padStart(2, '0')}</b><strong>${esc(x.id === 'deposit' ? 'ჩარიცხვა · ქვითარი' : (stageDefs.find(d => d[0] === x.id)?.[1] || x.title))}</strong>${pill(x.status, stageLabels[x.status])}${x.id !== 'deposit' ? `<button type="button" class="stage-edit" data-action="edit-stage" data-id="${esc(s.id)}|${x.id}" title="შეცვლა" aria-label="შეცვლა">✎</button>` : ''}${x.id === 'receipts' || x.id === 'deposit' && mirrorSum((s.closedAt ? s.withdrawn : s.withdrawnSelection ?? s.withdrawn) || []) > 0 ? `<button type="button" class="stage-edit photo-add" data-action="photo-add" data-id="${esc(s.id)}|${x.id}" title="ფოტოს დამატება">＋ ფოტო</button>` : ''}</header><div class="stage-body">${x.issues.length ? `<div class="callout error">${x.issues.map(t => `<p>${esc(t)}</p>`).join('')}${(a.clarified || a.status === 'resolved') ? '<strong>განხილვა დასრულებულია; თავდაპირველი ჩანაწერი შენარჩუნებულია.</strong>' : ''}</div>` : ''}${x.notes.filter(t => !/ბანკ/.test(t)).length ? `<div class="mirror-page-note">${x.notes.filter(t => !/ბანკ/.test(t)).map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''}${stageContent(x.id)}</div></section>`; }).join('')}</div>`);
        $('modal').classList.add('cash-mirror');
        if (window.innerWidth <= 800 && p.id === 'arrival' && p.status !== 'issue') $('modal').querySelector('.stage-col.focus')?.classList.remove('focus');
        $('modal').querySelectorAll('.stage-board details.advanced').forEach(d => { d.open = true; });
        fitDetail();
        $('modal').querySelector('#stage-'+p.id)?.scrollIntoView({block:'nearest'});
        $('modal').scrollTop = 0;
    }
    async function openDetail(id, requestedStage) { modal('სმენის გვერდები', '<p class="muted">იტვირთება…</p>'); const seq = detailSeq; try {
        const result = await api('shift?id=' + encodeURIComponent(id));
        if (seq !== detailSeq || !$('modal').open)
            return;
        detail = result;
        detailStage = requestedStage || result.analysis.stages.find(p => p.status === 'issue')?.id || result.analysis.stages.find(p => p.status === 'current')?.id || 'arrival';
        renderDetail();
    }
    catch (e) {
        if (seq === detailSeq && $('modal').open)
            $('modalBody').textContent = e.message;
    } }
    async function loadAudit() { const seq = loadSeq, requestedPage = auditPage; try {
        const d = await api('audit?month=' + data.month + '&page=' + auditPage);
        if (view !== 'audit' || seq !== loadSeq || requestedPage !== auditPage)
            return;
        $('content').innerHTML = panel('ყველა მოქმედება', 'რეგისტრაციები, უფლებები, სმენები, განხილვები და ადმინისტრაციული ცვლილებები.', `<div class="panel-body">${timeline(d.events)}</div><div class="page-controls">${auditPage ? button('audit-prev', '← წინა') : ''}<span>გვერდი ${auditPage + 1}</span>${d.hasMore ? button('audit-next', 'შემდეგი →') : ''}</div>`);
    }
    catch (e) {
        if (seq === loadSeq && view === 'audit' && requestedPage === auditPage) $('content').innerHTML = empty('ისტორია ვერ ჩაიტვირთა', esc(e.message));
    } }
    function csvCell(value, numeric) {
        const text = String(value ?? '');
        if (numeric && /^-?\d+\.\d{2}$/.test(text)) return text;
        const safe = /^[\t\r\n]|^\s*[=+@-]/.test(text) ? "'" + text : text;
        return '"' + safe.replace(/"/g, '""') + '"';
    }
    function exportCSV() { const ss = (view === 'risks' ? rows().filter(s => !shiftDay || day(s.openedAt) === shiftDay).filter(overviewFilters[status]?.[1] || (() => true)) : rows()).slice().sort((x, y) => Date.parse(y.openedAt) - Date.parse(x.openedAt)); const vals = [['თარიღი', 'თანამშრომელი', 'ობიექტი', 'ჩაიბარა ₾', 'დათვალა ₾', 'მოსალოდნელი ₾', 'სმენის სხვაობა ₾', 'ჩაბარების სხვაობა ₾', 'შესწორება ₾', 'სტატუსი', 'მიზეზები', 'შესამოწმებელი გვერდები'], ...ss.map(s => [date(s.openedAt), s.employeeName, branchName(s.branchId), ...['opening', 'closing', 'expectedClosing', 'cashDelta', 'handoverDelta', 'adjustment'].map(k => s.analysis[k] == null ? '' : (s.analysis[k] / 100).toFixed(2)), statusText(s), s.analysis.reasons.filter(r => r.code !== 'bank').map(r => r.label).join('; '), stagesFor(s).filter(p => p.status === 'issue').map(p => p.title + ': ' + p.issues.join(' ')).join('; ')])]; const csv = vals.map((r, row) => r.map((v, col) => csvCell(v, row > 0 && col >= 3 && col <= 8)).join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a'); a.href = url; a.download = 'Giftoy-' + data.month + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    const editableFields = { opening: 'ჩაბარებული კუპიურები', closing: 'დათვლილი კუპიურები', withdrawn: 'გატანილი კუპიურები', cash: 'ნაღდის ჩეკი', tbc: 'TBC ჩეკი', bog: 'საქართველოს ბანკის ჩეკი', openedAt: 'ჩაბარების თარიღი', closedAt: 'დასრულების თარიღი', shift: 'სმენა', arrivalComment: 'ჩაბარების კომენტარი', receiptComment: 'ჩეკების კომენტარი', depositComment: 'ქვითრის კომენტარი' };
    function fieldValue(s, key) { return ['cash', 'tbc', 'bog'].includes(key) ? s.receipts?.amounts?.[key] : key === 'arrivalComment' ? s.comments?.arrival : key === 'receiptComment' ? s.receipts?.comment : key === 'depositComment' ? s.receipts?.depositComment : s[key]; }
    function fieldDisplay(key, v) { if (['opening', 'closing', 'withdrawn'].includes(key))
        return Array.isArray(v) ? v.map((n, i) => denomName(mirrorDenoms[i]) + ': ' + n).join(' · ') : '—'; if (['cash', 'tbc', 'bog'].includes(key))
        return money(v); if (['openedAt', 'closedAt'].includes(key))
        return date(v); if (key === 'shift')
        return v === 'evening' ? 'საღამოს' : 'დილის'; return v || '—'; }
    function correctionDiff(c) { if (!Object.keys(c.patch).length)
        return ''; return `<div class="correction-diff"><h3>ცვლილებამდე → ცვლილების შემდეგ</h3>${Object.keys(c.patch).map(key => `<div><strong>${esc(editableFields[key] || key)}</strong><p>ძველი: ${esc(fieldDisplay(key, fieldValue(c.before, key)))}</p><p>ახალი: ${esc(fieldDisplay(key, fieldValue(c.after, key)))}</p></div>`).join('')}</div>`; }
    function correctionForm(key = 'opening') {
        const s = detail.shift, old = fieldValue(s, key), isCounts = ['opening', 'closing', 'withdrawn'].includes(key), isMoney = ['cash', 'tbc', 'bog'].includes(key), isDate = ['openedAt', 'closedAt'].includes(key);
        const editor = isCounts ? '<div class="denoms">' + mirrorDenoms.map((n, i) => field(denomName(n), input('d' + i, 'number', old?.[i] ?? 0, 'min="0" max="100000" step="1" required'))).join('') + '</div>' : isMoney ? input('value', 'number', old == null ? '' : old / 100, 'min="0" max="1000000" step="0.01" required') : isDate ? input('value', 'datetime-local', old ? new Date(Date.parse(old) + 14400000).toISOString().slice(0, 19) : '', 'step="1" required') : key === 'shift' ? '<select name="value">' + options([{ id: 'morning', name: 'დილის' }, { id: 'evening', name: 'საღამოს' }], old, null) + '</select>' : `<textarea name="value" maxlength="4000">${esc(old || '')}</textarea>`;
        form('ველის შესწორება', `<p class="muted">ძველი და ახალი მნიშვნელობა ინახება ისტორიაში. ცვლილებას მეორე უფლებამოსილი პირი ადასტურებს. თარიღები — თბილისის დროით.</p><label class="field">ველი<select id="correctionField">${options(Object.entries(editableFields).map(([id, name]) => ({ id, name })), key, null)}</select></label><div class="callout"><strong>ძველი მნიშვნელობა</strong><p>${esc(fieldDisplay(key, old))}</p></div>` + (isCounts ? '<div class="field"><span>ახალი მნიშვნელობა</span>' + editor + '</div>' : field('ახალი მნიშვნელობა', editor)) + commentField() + `<div id="correctionPreview" class="correction-diff" aria-live="polite"></div>`, v => { const value = isCounts ? mirrorDenoms.map((_, i) => Number(v['d' + i])) : isMoney ? Math.round(Number(v.value) * 100) : isDate ? new Date(v.value + '+04:00').toISOString() : v.value; return api('propose', { type: 'correction', shiftId: s.id, shiftVersion: s.version, patch: { [key]: value }, comment: v.comment }); }, 'შესწორების დასადასტურებლად გაგზავნა');
        $('correctionField').onchange = () => correctionForm($('correctionField').value);
        $('editForm').oninput = () => { const v = Object.fromEntries(new FormData($('editForm'))); let value = isCounts ? mirrorDenoms.map((_, i) => Number(v['d' + i])) : isMoney ? Math.round(Number(v.value) * 100) : isDate ? v.value + '+04:00' : v.value; $('correctionPreview').innerHTML = '<strong>ახალი მნიშვნელობა</strong><p>' + esc(fieldDisplay(key, value)) + '</p>'; };
    }
    async function action(name, id) {
        if (isViewOnly() && !['open-stage', 'detail', 'detail-stage', 'prev', 'next', 'refresh'].includes(name)) return toast('ეს გვერდი მხოლოდ სანახავადაა');
        pendingBack = (['review-status', 'cash-move', 'cash-move-cancel', 'finish', 'exception', 'recovery'].includes(name) && $('modal').open && $('modal').classList.contains('cash-mirror')) ? String(id).split('|')[0] : null;
        /* „± სალაროს“ ჩანაწერები „დათვლის“ ეტაპზე ჩანს — შენახვის ან გაუქმების შემდეგ ჩანაწერი ამ ეტაპზე იხსნება, რომ შედეგი მაშინვე გამოჩნდეს. */
        backStage = pendingBack && ['cash-move', 'cash-move-cancel'].includes(name) ? 'count' : null;
        if (name === 'filter-employees') return openPicker('employees', true);
        if (name === 'filter-branches') return openPicker('branches', true);
        if (name === 'pick-employees')
            return openPicker('employees');
        if (name === 'period-select') {
            modal('თვის დახურვა', field('ობიექტი','<select id="periodBranch">'+options(data.branches,'','აირჩიეთ ობიექტი')+'</select>')+'<div id="periodAction"></div>');
            $('periodBranch').onchange=()=>{
                const branch=$('periodBranch').value, closed=data.records.some(r=>r.id==='period:'+branch+':'+data.month && r.closed);
                $('periodAction').innerHTML=!branch?'':esc(data.month)+' · '+(closed?button('period-reopen','ხელახლა გახსნა',branch):data.month<currentMonth()?button('period-close','თვის დახურვა',branch):'თვე ჯერ მიმდინარეობს');
            };
            return;
        }
        if (name === 'pick-branches')
            return openPicker('branches');
        if (name === 'practice-archive') {
            const d = await api('training-archive');
            modal('წინა საცდელი ისტორია', (d.workspaces || []).map(w => `<section><p class="muted">შექმნილია: ${date(w.createdAt)} · ${w.branches.length} ობიექტი · ${w.employees.length} თანამშრომელი</p>${w.shifts.map(s => `<details class="advanced"><summary>${esc(s.employeeName)} · ${esc(w.branches.find(b => b.id === s.branchId)?.name || '')} · ${date(s.openedAt)}</summary>${metricRows([['ჩაიბარა', s.analysis.opening], ['დათვალა', s.analysis.closing], ['გაიტანა', s.analysis.withdrawn], ['დარჩა', s.analysis.remaining]])}${timeline(w.events.filter(e => e.shift_id === s.id))}</details>`).join('')}</section>`).join(''));
            return;
        }
        if (name === 'practice-enter') {
            const r = await fetch('/api/control/training-start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ training: true }) });
            const result = await r.json();
            if (!r.ok)
                throw Error(result.error);
            selectedEmployees.clear();
            selectedBranches.clear();
            scopeMode = 'all';
            training = true;
            trainingReady = true;
            view = 'overview';
            status = 'all';
            appliedRange = null;
            $('month').value = day(result.createdAt).slice(0, 7);
            $('dateFrom').value = '';
            $('dateTo').value = '';
            $('branch').value = '';
            $('employee').value = '';
            $('search').value = '';
            return load();
        }
        if (name === 'practice-exit') {
            selectedEmployees.clear();
            selectedBranches.clear();
            scopeMode = 'all';
            training = false;
            const cleanUrl = new URL(location.href);
            cleanUrl.searchParams.delete('practice');
            history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
            view = 'overview';
            status = 'all';
            appliedRange = null;
            $('month').value = currentMonth();
            $('branch').value = '';
            $('employee').value = '';
            $('search').value = '';
            $('dateFrom').value = '';
            $('dateTo').value = '';
            return load();
        }
        if (name === 'shift-all-days') {
            shiftDay = '';
            return render();
        }
        if (name === 'shift-today') {
            shiftDay = day(new Date().toISOString());
            appliedRange = null;
            $('month').value = currentMonth();
            $('dateFrom').value = '';
            $('dateTo').value = '';
            return load();
        }
        if (name === 'record-history') {
            const item = await api('shift?id=' + encodeURIComponent(id));
            const all = item.events.slice().reverse(), mgr = all.filter(e => e.source !== 'employee'), emp = all.filter(e => e.source === 'employee');
            return modal('ისტორია · შემოწმებები და ცვლილებები', button('detail', '← ჩანაწერზე დაბრუნება', id) + `<h3 class="hist-h">მენეჯერის შემოწმებები და ცვლილებები · ${mgr.length}</h3>` + (mgr.length ? timeline(mgr) : '<p class="muted">მენეჯერის შემოწმება ან ცვლილება ჯერ არ ყოფილა.</p>') + (emp.length ? `<details class="hist-emp"${mgr.length ? '' : ' open'}><summary>თანამშრომლის მოქმედებები · ${emp.length}</summary>${timeline(emp)}</details>` : ''));
        }
        if (name === 'status-history') {
            const d = await api('shift?id=' + encodeURIComponent(id));
            modal('შემოწმების ისტორია', button('detail', '← ჩანაწერის ნახვა', id) + `<div class="timeline">${(d.statusHistory || []).slice().reverse().map(x => `<article class="event"><strong>${esc(reviewNames[x.from] || x.from)} → ${esc(reviewNames[x.to] || x.to)}</strong><small>${date(x.at)} · ${esc(x.actor)}</small><p>${esc(x.comment)}</p></article>`).join('') || '<p>სტატუსის ცვლილება ჯერ არ არის.</p>'}</div>`);
            return;
        }
        /* მენეჯერი ამატებს ჩეკის ან ჩარიცხვის ქვითრის ფოტოს; თანამშრომლის ფოტოები არ იშლება. */
        if (name === 'photo-add') {
            const [sid, key] = id.split('|'), s = detail.shift;
            const cats = key === 'deposit' ? '' : `<label class="field">რომელი თანხის ჩეკია<select name="category">${[['cash', 'ნაღდი'], ['tbc', 'TBC ბანკი'], ['bog', 'საქართველოს ბანკი']].map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>`;
            modal(key === 'deposit' ? 'ჩარიცხვის ქვითრის ფოტოს დამატება' : 'ჩეკის ფოტოს დამატება', `<form id="editForm"><div class="callout"><p>ფოტო ემატება არსებულებს. თანამშრომლის ატვირთული ფოტოები უცვლელი რჩება.</p></div>${cats}<label class="field">ფოტოები (შეიძლება რამდენიმე)<input name="photos" type="file" accept="image/*" multiple required></label><label class="field">კომენტარი · სურვილისამებრ<textarea name="comment" maxlength="4000" rows="2"></textarea></label><p class="form-error" id="formError" role="alert"></p><div class="actions"><button class="primary" type="submit">ატვირთვა</button><button type="button" class="secondary" id="editCancel">გაუქმება</button></div></form>`);
            $('editCancel').onclick = () => openDetail(sid, key);
            $('editForm').onsubmit = async ev => {
                ev.preventDefault();
                const btn = ev.target.querySelector('button[type=submit]'), files = [...ev.target.photos.files], category = key === 'deposit' ? 'deposit' : ev.target.category.value, comment = ev.target.comment.value;
                btn.disabled = true; $('formError').textContent = '';
                try {
                    let version = s.version;
                    for (let i = 0; i < files.length; i++) {
                        btn.textContent = 'იტვირთება ' + (i + 1) + '/' + files.length + '…';
                        const done = await api('photo-add', { shiftId: sid, version, category, data: await photoData(files[i]), comment });
                        version = done.shift.version;
                    }
                    $('modal').close(); await load(); toast(files.length > 1 ? 'ფოტოები დაემატა' : 'ფოტო დაემატა'); await openDetail(sid, key);
                }
                catch (e) { $('formError').textContent = e.message; btn.disabled = false; btn.textContent = 'ატვირთვა'; if (e.status === 409 || /შეიცვალა/.test(e.message)) { try { await openDetail(sid, key); } catch { } } }
            };
            return;
        }
        if (name === 'edit-stage') {
            const [sid, key] = id.split('|'), s = detail.shift, zero = Array(14).fill(0), names = mirrorDenoms.map(denomName);
            const cur = key === 'arrival' ? (s.opening || zero) : key === 'count' ? (s.closedAt ? s.closing : s.counted ?? s.closing) || zero : (s.closedAt ? s.withdrawn : s.withdrawnSelection ?? s.withdrawn) || zero;
            const field = { arrival: 'opening', count: 'closing', withdraw: 'withdrawn' }[key], titles = { arrival: 'ჩაბარებული კუპიურები', count: 'დათვლილი კუპიურები', withdraw: 'გატანილი კუპიურები', receipts: 'ჩეკების თანხები' };
            const prev = detail.incoming?.from, next = detail.successor?.employeeName || detail.outgoing?.to;
            const links = `<div class="callout"><strong>შეცვლა აისახება გადაბმულ სმენებზეც</strong><p>ამ სმენაზე${prev ? ' · წინა: ' + esc(prev) : ''}${next ? ' · შემდეგი: ' + esc(next) : ''}. გადაბარების შედარება ორივე მხარეს თავისით განახლდება. ცვლილება ინახება თქვენი სახელით, ძველი და ახალი მნიშვნელობით.</p></div>`;
            let fields;
            if (key === 'receipts')
                fields = `<div class="edit-amounts">${[['cash', 'ნაღდი'], ['tbc', 'TBC ბანკი'], ['bog', 'საქართველოს ბანკი']].map(([k, label]) => `<label class="field">${label} (₾)<input name="amt_${k}" type="number" min="0" step="0.01" value="${s.receipts?.amounts?.[k] != null ? (s.receipts.amounts[k] / 100).toFixed(2) : ''}" ${k === 'cash' ? 'required' : ''}></label>`).join('')}</div>`;
            else
                fields = `<div class="edit-denoms">${names.slice(0, 12).map((n, i) => `<label class="field">${n}<input name="d${i}" type="number" min="0" max="100000" step="1" required value="${cur[i] || 0}" data-price="${Math.round(mirrorDenoms[i] * 100)}"></label>`).join('')}</div><div class="mirror-total edit-total"><span>ჯამი</span><strong id="editTotal">${money(mirrorSum(cur))}</strong></div>`;
            const keepBox = key === 'withdraw' && s.closedAt && s.depositCompletedAt ? `<label class="keep-deposit"><input type="checkbox" name="keepDeposit" checked> <span>ჩარიცხვის ეტაპი დასრულებულად დარჩეს<small>თუ მოხსნით, სმენა გახდება „მიმდინარე · ჩარიცხვა“ და ჩარიცხვის ხელახლა დასრულება იქნება საჭირო.</small></span></label>` : '';
            modal('შეცვლა · ' + titles[key], `<form id="editForm">${links}${fields}${keepBox}<label class="field">შეცვლის მიზეზი<textarea name="comment" required minlength="3" maxlength="4000" rows="2" placeholder="მაგ.: თანამშრომელმა კუპიურები შეცდომით ჩაწერა"></textarea></label><p class="form-error" id="formError" role="alert"></p><div class="actions"><button class="primary" type="submit">შენახვა</button><button type="button" class="secondary" id="editCancel">გაუქმება</button></div></form>`);
            const recalc = () => { const t = $('editTotal'); if (t) t.textContent = money([...$('editForm').querySelectorAll('input[data-price]')].reduce((n, el) => n + (Number(el.value) || 0) * Number(el.dataset.price), 0) + (cur[12] || 0) * 2 + (cur[13] || 0)); };
            $('editForm').addEventListener('input', recalc);
            $('editCancel').onclick = () => openDetail(sid, key);
            $('editForm').onsubmit = async ev => {
                ev.preventDefault();
                const btn = ev.target.querySelector('button[type=submit]'), v = Object.fromEntries(new FormData(ev.target));
                btn.disabled = true; $('formError').textContent = '';
                try {
                    let patch;
                    if (key === 'receipts') {
                        patch = {};
                        for (const k of ['cash', 'tbc', 'bog']) { if (v['amt_' + k] === '' || v['amt_' + k] == null) continue; const cents = Math.round(Number(v['amt_' + k]) * 100); if (cents !== s.receipts?.amounts?.[k]) patch[k] = cents; }
                    }
                    else
                        patch = { [field]: cur.map((old, i) => i < 12 ? Number(v['d' + i]) : old) };
                    await api('edit', { shiftId: sid, version: s.version, patch, comment: v.comment, ...(keepBox ? { keepDeposit: v.keepDeposit === 'on' } : {}) });
                    toast('ცვლილება შენახულია და გადაბმულ სმენებზეც აისახა.');
                    await load();
                    return openDetail(sid, key);
                }
                catch (error) { $('formError').textContent = error.message; btn.disabled = false; }
            };
            return;
        }
        if (name === 'cash-move') {
            const d = await api('shift?id=' + encodeURIComponent(id)), requestId = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now());
            return form('სალაროს შევსება / გამოტანა', `<div class="callout"><strong>${esc(d.shift.employeeName)}</strong> · ${esc(branchName(d.shift.branchId))} · ${date(d.shift.openedAt)}<p>თანხა ჩაიწერება ამ სმენის ოპერაციად, აისახება ჩეკით მოსალოდნელ თანხაზე და ინახება ისტორიაში თქვენი სახელით.</p></div><div class="move-kind"><label class="move-opt in"><input type="radio" name="kind" value="addition" checked><span>＋ სალაროს შევსება<small>თანხა შედის სალაროში</small></span></label><label class="move-opt out"><input type="radio" name="kind" value="withdrawal"><span>− სალაროდან გამოტანა<small>თანხა გადის სალაროდან</small></span></label></div>` + field('თანხა · ₾', '<input name="amount" type="number" inputmode="decimal" min="0.01" max="1000000" step="0.01" required placeholder="0.00">') + commentField(true), async v => {
                const cents = Math.round(Number(v.amount) * 100);
                if (!Number.isSafeInteger(cents) || cents <= 0) throw new Error('მიუთითეთ სწორი თანხა');
                await api('cash-move', { shiftId: id, version: d.shift.version, kind: v.kind, amount: cents, comment: v.comment, requestId });
                toast((v.kind === 'addition' ? 'სალარო შეივსო ' : 'სალაროდან გამოტანილია ') + money(cents));
            }, 'შენახვა');
        }
        if (name === 'cash-move-cancel') {
            const [sid, opId] = id.split('|'), d = await api('shift?id=' + encodeURIComponent(sid)), op = (d.shift.operations || []).find(o => o.id === opId);
            if (!op) return toast('ჩანაწერი ვერ მოიძებნა. განაახლეთ გვერდი.');
            return form('სალაროს ჩანაწერის გაუქმება', `<div class="callout"><strong>${op.kind === 'addition' ? '＋ სალაროს შევსება' : '− სალაროდან გამოტანა'} · ${money(op.amount)}</strong><p>${esc(op.comment || '')}</p><p>ჩანაწერი მოიხსნება, თანხები თავიდან გადაითვლება და გაუქმება ისტორიაში თქვენი სახელით შეინახება.</p></div>` + field('გაუქმების მიზეზი', '<textarea name="comment" required minlength="3" maxlength="4000" rows="2" placeholder="მაგ.: თანხა შეცდომით შევიტანე"></textarea>'), v => api('cash-move-cancel', { shiftId: sid, version: d.shift.version, operationId: opId, comment: v.comment }), 'ჩანაწერის გაუქმება');
        }
        if (name === 'finish') {
            const d = await api('shift?id=' + encodeURIComponent(id));
            return form('მიმდინარე საქმის დასრულება', `<div class="callout"><strong>${esc(d.shift.employeeName)}</strong> · ${esc(branchName(d.shift.branchId))}<p>ჩარიცხვის ეტაპი ${money(d.analysis.withdrawn)} დასრულებულად მოინიშნება. თანამშრომელს ეს საქმე აღარ დარჩება დასასრულებელი. მოქმედება ინახება თქვენი სახელით.</p></div>`, v => api('finish', { shiftId: id, version: d.shift.version, comment: 'მიმდინარე საქმე დასრულდა მენეჯერის მიერ' }), '✓ დასრულება');
        }
        if (name === 'review-status') {
            const [shiftId, nextStatus] = id.split('|'), d = await api('shift?id=' + encodeURIComponent(shiftId));
            if (d.analysis.reviewStatus === nextStatus) {
                if (nextStatus === 'issue')
                    return openDetail(shiftId);
                if (nextStatus === 'clarified')
                    return action('record-history', shiftId);
                return toast('ჩანაწერი ზუსტია — უზუსტობა არ გამოვლენილა.');
            }
            return form(reviewNames[nextStatus], `<p class="muted">${nextStatus === 'clarified' ? 'მონიშნეთ, როცა საკითხი განიხილეთ და დააზუსტეთ. დათვლილი თანხები და თავდაპირველი სხვაობა ისტორიაში რჩება.' : 'შემოწმების შედეგი შეინახება თქვენს სახელთან და თარიღთან ერთად.'}</p>` + commentField(), v => api('review-status', { shiftId, shiftVersion: d.shift.version, caseVersion: d.case?.version || 0, status: nextStatus, comment: v.comment }), reviewNames[nextStatus]);
        }
        if (name === 'correction-history') {
            const d = await api('shift?id=' + encodeURIComponent(id));
            modal('უზუსტობის ისტორია', button('detail', '← ჩანაწერზე დაბრუნება', id) + GiftoyCorrections.history(d.corrections));
            return;
        }
        if (name === 'correct-fields')
            return correctionForm();
        if (name === 'verify')
            return form('სწორია — გადამოწმება', commentField(false), v => api('verify', { shiftId: id, version: detail.shift.version, comment: v.comment }), 'სწორია — გადავამოწმე');
        if (name === 'stage-filter') {
            stageFilter = id;
            view = 'risks';
            status = rows().some(stageNeedsReview) ? 'issue' : 'all';
            page = 0;
            render();
            return;
        }
        if (name === 'stage-all') {
            stageFilter = 'all';
            status = 'all';
            page = 0;
            render();
            return;
        }
        if (name === 'open-stage') {
            const [sid, key] = id.split('|');
            return openDetail(sid, key);
        }
        if (name === 'detail-stage') {
            detailStage = id;
            renderDetail();
            return;
        }
        if (name === 'refresh')
            return load();
        if (name === 'risks') {
            view = 'risks';
            page = 0;
            render();
            return;
        }
        if (name === 'detail')
            return openDetail(id, view === 'risks' && stageFilter !== 'all' ? stageFilter : undefined);
        if (name === 'employee-days')
            return employeeDays(id);
        if (name === 'prev') {
            page = Math.max(0, page - 1);
            render();
            return;
        }
        if (name === 'next') {
            page = Math.min(Number(id) - 1, page + 1);
            render();
            return;
        }
        if (name === 'branch-filter') {
            selectedBranches = new Set([id]);
            selectedEmployees.clear();
            scopeMode = 'branches';
            $('employee').value = '';
            $('branch').value = '';
            $('search').value = '';
            view = 'overview';
            status = 'all';
            page = 0;
            return load();
        }
        if (name === 'branch-add')
            return form('ახალი ობიექტი', field('ობიექტის სახელი', input('name', 'text', '', 'required maxlength="160" placeholder="მაგ. ბათუმი"')), v => api('branch', v), 'დამატება');
        if (name === 'float-settings') {
            const row = data.records.find(r => r.kind === 'float-policy' && r.branchId === id), p = row?.policy || floatDefaults;
            return form('ხურდის მინიმუმი · ' + branchName(id), `<p>50, 100 და 200 ₾ ხურდის ფონდში არ ითვლება. საერთო მინიმუმი მონეტებითა და 5/10/20 ₾ კუპიურებით უნდა შეივსოს.</p><p>${data.training ? 'საცდელ რეჟიმში SMS არ იგზავნება.' : data.smsConfigured ? 'SMS კავშირი ჩართულია. ნომრები თანამშრომლების მართვაში შეავსეთ.' : 'SMS სერვისი არ არის ჩართული; შეტყობინებები გაუგზავნელად შეინახება.'}</p>` + ['minimum', 'coins', 'notes'].map((k, i) => field(['საერთო მინიმუმი (₾)', 'მონეტების მინიმუმი (₾)', '5/10/20 ₾ კუპიურების მინიმუმი (₾)'][i], input(k, 'number', p[k] / 100, 'min="0" step="0.01" required'))).join('') + `<p>მინიმალური რაოდენობები — ცალი</p>` + Object.entries(p.counts).map(([d, n]) => field(money(Number(d)), input('count_' + d, 'number', n, 'min="0" step="1" required'))).join('') + `<p class="muted">მაგალითად, 150 ₾-ზე გადასვლისას შესაბამისი მონეტებისა და კუპიურების მინიმუმებიც შეამცირეთ.</p>`, v => api('float-policy', { branchId: id, version: row?.version || 0, policy: { minimum: Math.round(Number(v.minimum) * 100), coins: Math.round(Number(v.coins) * 100), notes: Math.round(Number(v.notes) * 100), counts: Object.fromEntries(Object.keys(p.counts).map(d => [d, Number(v['count_' + d])])) } }));
        }
        if (name === 'staff-edit') {
            const e = data.employees.find(x => x.id === id);
            if (!data.branches.length)
                return form('ჯერ დაამატეთ ობიექტი', field('ობიექტის სახელი', input('name', 'text', '', 'required maxlength="160"')), v => api('branch', v), 'ობიექტის დამატება');
            const selected = e.branch_id || e.requested_branch_id || (data.branches.length === 1 ? data.branches[0].id : '');
            const status = e.status === 'pending' ? 'active' : e.status;
            return form(e.name, `<p class="muted">${esc(e.email)}</p>` + field('ობიექტი', `<select name="branchId" required>${options(data.branches, selected)}</select>`) + field('ტელეფონი SMS-ისთვის', input('phone', 'tel', e.phone || '', 'placeholder="+995555123456" maxlength="20"')) + `<details class="advanced"><summary>უფლებები და წვდომის შეჩერება</summary>` + field('წვდომა', `<select name="status">${options([{ id: 'active', name: 'დაშვებულია' }, { id: 'suspended', name: 'შეჩერებულია' }], status, null)}</select>`) + field('უფლება', `<select name="role">${options((directoryAccounts ? ['employee','manager'] : ['employee', 'manager', 'reviewer']).map(id => ({ id, name: labels[id] })), e.role, null)}</select>`) + `</details>`, v => api('staff', { ...v, id, version: e.access_version }), e.status === 'pending' ? 'დაშვების დადასტურება' : 'შენახვა');
        }
        if (name === 'case-edit') {
            const c = detail.case, stageTitle = detail.analysis.stages.find(p => p.id === detailStage).title;
            return form(stageTitle + ' · კომენტარი', commentField().replace('maxlength="4000"', 'maxlength="' + (4000 - stageTitle.length - 3) + '"'), v => api('case', { ...v, comment: '[' + stageTitle + '] ' + v.comment, action: c?.state === 'resolved' ? 'comment' : 'investigating', shiftId: id, version: c?.version || 0 }), 'შენახვა');
        }
        if (['resolve', 'adjustment', 'exception', 'recovery'].includes(name)) {
            const sole = soleManager() || name === 'exception';
            const note = name === 'exception' ? 'მოქმედება მაშინვე შესრულდება და ისტორიაში თქვენი სახელით ჩაიწერება.' : sole ? 'თქვენ ერთადერთი მენეჯერი ხართ: მოქმედება მაშინვე შესრულდება და ისტორიაში თქვენი სახელით ჩაიწერება.' : 'საჭიროა მეორე უფლებამოსილი პირის დასტური. თავდაპირველი დათვლა შენარჩუნდება.';
            const intro = name === 'exception' ? '<p>ღია სმენა დაიხურება საბოლოო დათვლის გარეშე. შემდეგი თანამშრომელი სალაროს ჩვეულებრივ დათვლის და ჩაიბარებს.</p>' : name === 'recovery' ? '<p>შეიყვანეთ, რამდენი ფული დევს სალაროში ახლა. შემდეგი თანამშრომელი სალაროს ამ ნაშთით ჩაიბარებს.</p>' : '';
            return form((name === 'exception' ? 'სმენის დახურვა' : labels[name]) + (sole ? '' : ' — მოთხოვნა'), `<div class="callout">${intro}<p>${note}</p></div>` + (name === 'recovery' ? '<div class="edit-denoms">' + mirrorDenoms.slice(0, 12).map((n, i) => field(denomName(n), input('d' + i, 'number', '0', 'min="0" max="100000" step="1" required'))).join('') + '</div>' : '') + (name === 'adjustment' ? field('შესწორება ლარებში (+ ან −)', input('amount', 'number', '', 'step="0.01" required')) : '') + commentField(name !== 'exception'), v => api('propose', { ...v, type: name, shiftId: id, counts: name === 'recovery' ? Array.from({ length: 14 }, (_, i) => i < 12 ? Number(v['d' + i]) : 0) : undefined, amount: name === 'adjustment' ? Math.round(Number(v.amount) * 100) : 0 }), sole ? (name === 'exception' ? 'სმენის დახურვა' : 'შენახვა') : 'მოთხოვნის შექმნა');
        }
        if (name === 'decide') {
            const a = data.records.find(r => r.id === id);
            return form('მოთხოვნის განხილვა', `<div class="callout">${esc(a.requestedName)}: ${esc(a.comment)}${a.amount ? ' · ' + money(a.amount) : ''}</div>` + (a.correction ? correctionDiff(a.correction) : '') + field('გადაწყვეტილება', '<select name="decision"><option value="approved">დადასტურება</option><option value="rejected">უარყოფა</option></select>') + commentField(false), v => api('decide', { ...v, id, version: a.version }));
        }
        if (name === 'bank') {
            const s = detail.shift;
            return form('ჩარიცხვის დადასტურება', `<div class="callout">შეამოწმეთ საბანკო ამონაწერში: <strong>${money(detail.analysis.withdrawn)}</strong>. დადასტურება ინახება თქვენი სახელით.</div>` + field('საბანკო ოპერაციის ნომერი', input('reference', 'text', '', 'required minlength="3" maxlength="150"')), v => api('bank', { ...v, amount: detail.analysis.withdrawn, shiftId: id, version: s.version }), 'ჩარიცხვა გადამოწმებულია');
        }
        if (name === 'period-close')
            return form('თვის დახურვა · ' + data.month, `<p class="muted">${esc(branchName(id))}. ღია სმენები, მოუგვარებელი საკითხები და დაუდასტურებელი ჩარიცხვები ხელს შეუშლის დახურვას.</p>`, v => api('period', { ...v, branchId: id, month: data.month }), 'თვის დახურვა');
        if (name === 'period-reopen')
            return form('თვის ხელახლა გახსნის მოთხოვნა', commentField(), v => api('propose', { ...v, type: 'reopen', branchId: id, month: data.month }), 'მეორე დასტურის მოთხოვნა');
        if (name === 'audit-next') {
            auditPage++;
            return loadAudit();
        }
        if (name === 'audit-prev') {
            auditPage = Math.max(0, auditPage - 1);
            return loadAudit();
        }
        if (name === 'backup-create') {
            toast('იქმნება მონაცემებისა და ფოტოების ასლი…');
            await api('backup', {});
            await load();
            return toast('ასლი შენახულია და წაკითხვის შემოწმება დასრულდა');
        }
        if (name === 'restore-plan') {
            const plan = await api('restore-plan', { id });
            return form('დაკარგული ჩანაწერების აღდგენა', `<div class="callout">${plan.complete === false ? 'ძველი ფორმატი ყველა პარამეტრს არ შეიცავს. ' : ''}აღსადგენია ${plan.missing.length} ჩანაწერი. ${plan.differences} არსებული განსხვავებული ჩანაწერი უცვლელი დარჩება. არსებული მონაცემები არ გადაიწერება.</div>` + commentField(), v => api('restore', { ...v, id, digest: plan.digest }), 'დაკარგული ჩანაწერების აღდგენა');
        }
        if (name === 'backup-check') {
            const r = await api('backup-check', { id });
            return toast(`მთლიანობა შემოწმებულია · ${r.rowCounts.shifts} სმენა · ${r.photos} ფოტო${r.complete === false ? ' · ძველი ფორმატი ყველა პარამეტრს არ შეიცავს.' : ''}`);
        }
    }
    document.addEventListener('click', async (ev) => { const nav = ev.target.closest('[data-nav]'); if (nav) {
        view = nav.dataset.nav;
        auditPage = 0;
        if (view === 'overview') {
            scopeMode = 'all';
            selectedEmployees.clear();
            selectedBranches.clear();
            appliedRange = null;
            $('branch').value = '';
            $('employee').value = '';
            $('search').value = '';
            $('actionSearch').value = '';
            status = 'all';
            page = 0;
            await load();
            return;
        }
        selectedEmployees.clear();
        selectedBranches.clear();
        scopeMode = 'all';
        if (view === 'risks') {
            const today = day(new Date().toISOString());
            shiftDay = today >= data.range?.from && today <= data.range?.to ? today : (data.range?.to || '');
        }
        page = 0;
        status = 'all';
        stageFilter = 'all';
        $('search').value = '';
        $('employee').value = '';
        if (!['overview', 'risks', 'reports'].includes(view)) {
            $('branch').value = '';
            appliedRange = null;
        }
        await load();
        return;
    } const tab = ev.target.closest('[data-status]'); if (tab) {
        status = view === 'overview' && status === tab.dataset.status ? 'all' : tab.dataset.status;
        if (amountFilters[status])
            view = 'overview';
        page = 0;
        render();
        return;
    } const row = ev.target.closest('[data-shift]'); if (row && !ev.target.closest('[data-action]')) {
        openDetail(row.dataset.shift, view === 'risks' && stageFilter !== 'all' ? stageFilter : undefined);
        return;
    } const b = ev.target.closest('[data-action]'); if (b) {
        if (b.disabled)
            return;
        b.disabled = true;
        try {
            await action(b.dataset.action, b.dataset.id);
        }
        catch (e) {
            toast(e.message);
        }
        finally {
            b.disabled = false;
        }
    } });
    document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-shift]'))
        openDetail(e.target.dataset.shift); });
    $('dateSearch').onclick = () => { const from = $('dateFrom').value, to = $('dateTo').value; if (!from || !to || from > to)
        return toast('მიუთითეთ სწორი საწყისი და საბოლოო თარიღი.'); appliedRange = { from, to }; shiftDay = ''; page = 0; load(); };
    $('actionSearch').oninput = () => { page = 0; render(); };
    $('modalClose').onclick = () => { $('modal').close(); detailSeq++; };
    $('modal').addEventListener('cancel', () => detailSeq++);
    $('month').onchange = () => { if (!$('month').value)
        $('month').value = currentMonth(); appliedRange = null; shiftDay = ''; $('dateFrom').value = ''; $('dateTo').value = ''; page = 0; auditPage = 0; load(); };
    for (const id of ['search', 'branch', 'employee'])
        $(id).oninput = () => { page = 0; render(); };
    $('export').onclick = exportCSV;
    function refreshDashboard() {
        if (document.visibilityState === 'hidden' || loading || $('modal').open ||
            document.activeElement?.matches('input, textarea, select') ||
            (['overview', 'reports', 'risks'].includes(view) && data?.range &&
             ($('dateFrom').value !== data.range.from || $('dateTo').value !== data.range.to))) return;
        load();
    }
    window.addEventListener('online', refreshDashboard);
    window.addEventListener('focus', refreshDashboard);
    window.addEventListener('storage', e => {
        if (e.key === window.GiftoyCashAPI?.storageKey || e.key === window.GiftoyShared?.DIRECTORY_KEY) refreshDashboard();
    });
    if (window.GIFTOY_CONFIG?.mode === 'api') setInterval(refreshDashboard, 30000);
    load();
})();
