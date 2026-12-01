/* Pure cash rules retained from the original application. Money is integer tetri. */
(function (root) {
    "use strict";
    const floatFail = (message) => { throw Object.assign(new Error(message), { status: 400 }); };
    const DENOMS = [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
    const total = (a) => Array.isArray(a) ? a.reduce((s, n, i) => s + (n || 0) * (DENOMS[i] || 0), 0) : null;
    // The most that can be taken out of the counted notes and coins without exceeding the amount due
    // (rounded down to 50 tetri). Same rule as the recommendation on the employee page, so both sides agree.
    function bestWithdrawal(available, dueTetri) {
        if (!Number.isFinite(dueTetri) || dueTetri <= 0 || !Array.isArray(available))
            return 0;
        const stock = DENOMS.map((_, i) => Math.max(0, Math.floor(available[i] || 0)));
        const limit = Math.floor(Math.min(Math.floor(dueTetri / 50) * 50, stock.reduce((a, n, i) => a + n * DENOMS[i], 0)) / 50) * 50;
        if (limit <= 0)
            return 0;
        // Whole 200-GEL bundles are interchangeable; one bundle plus the remainder of every denomination stays for the exact search.
        const bundleValue = DENOMS[0], bundleSizes = DENOMS.map(unit => bundleValue / unit);
        const bundles = stock.map((count, i) => Math.max(0, Math.floor(count / bundleSizes[i]) - 1));
        const reserveValue = stock.reduce((v, count, i) => v + count * DENOMS[i] - bundles[i] * bundleValue, 0);
        let needed = Math.max(0, Math.floor((limit - reserveValue) / bundleValue)), bulkValue = 0;
        for (let i = 0; i < stock.length && needed > 0; i++) {
            const take = Math.min(bundles[i], needed);
            stock[i] -= take * bundleSizes[i];
            bulkValue += take * bundleValue;
            needed -= take;
        }
        const residual = limit - bulkValue;
        let reachable = new Uint8Array(residual + 1);
        reachable[0] = 1;
        for (let i = DENOMS.length - 1; i >= 0; i--) {
            const left = new Int32Array(residual + 1).fill(-1), row = new Uint8Array(residual + 1);
            for (let j = 0; j <= residual; j++) {
                if (reachable[j])
                    left[j] = stock[i];
                else if (j >= DENOMS[i] && left[j - DENOMS[i]] > 0)
                    left[j] = left[j - DENOMS[i]] - 1;
                if (left[j] >= 0)
                    row[j] = 1;
            }
            reachable = row;
        }
        let goal = residual;
        while (goal > 0 && !reachable[goal])
            goal -= 50;
        return bulkValue + goal;
    }
    const localDate = (v) => new Date(Date.parse(v) + 14400000).toISOString().slice(0, 10);
    const now = () => new Date().toISOString(), uuid = () => crypto.randomUUID();
    const error = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
    const text = (v, min = 3, max = 4000) => {
        const s = String(v || '').trim();
        if (s.length < min || s.length > max)
            error(`განმარტება უნდა შეიცავდეს ${min}–${max} სიმბოლოს`);
        return s;
    };
    const monthValue = (s) => {
        if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(String(s)))
            error('აირჩიეთ სწორი თვე');
        return String(s);
    };
    function dashboardRange(month, from, to) {
        const valid = (v) => /^20\d{2}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
        if (!!from !== !!to)
            error('მიუთითეთ ორივე თარიღი');
        const start = from || month + '-01', end = to || new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).toISOString().slice(0, 10);
        if (!valid(start) || !valid(end) || start > end)
            error('თარიღების შუალედი არასწორია');
        return { from: start, to: end };
    }
    function selectionScope(url) {
        const ids = (key) => {
            const values = (url.searchParams.get(key) || '').split(',').filter(Boolean);
            if (values.length > 500 || values.some(v => v.length > 100))
                error('მონიშნული ჩანაწერების სია არასწორია');
            return [...new Set(values)];
        };
        return { employees: ids('scopeEmployee'), branches: ids('scopeBranch') };
    }
    const salesDifferenceIssue = (difference) => difference !== null && (difference <= -100 || difference > 900);
    function compareHandover(previous, current) {
        if (!previous || !current || current.previousHandoverId !== previous.id || current.branchId !== previous.branchId)
            return null;
        const left = previous.recoveryRemaining || previous.remaining, found = current.opening;
        if (![left, found].every(counts => Array.isArray(counts) && counts.length === DENOMS.length && counts.every(n => Number.isSafeInteger(n) && n >= 0)))
            return null;
        const differences = DENOMS.flatMap((value, i) => left[i] === found[i] ? [] : [{value, left: left[i], found: found[i]}]);
        return {differences, amount: total(found) - total(left), from: previous.employeeName, to: current.employeeName,
            closedAt: previous.closedAt, openedAt: current.openedAt};
    }
    // Tbilisi is UTC+4 all year; formatting must not depend on the browser's locale data.
    function fmtDate(v, opt = {}) {
        const t = typeof v === 'number' ? v : Date.parse(v);
        if (!Number.isFinite(t)) return '—';
        const z = new Date(t + 14400000).toISOString();
        const d = z.slice(8, 10) + '.' + z.slice(5, 7) + (opt.year === false ? '' : '.' + z.slice(0, 4));
        return opt.time === false ? d : d + ', ' + z.slice(11, 16);
    }
    const fmtDay = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4) : String(iso || '');
    const handoverDelta = (s) => Array.isArray(s.opening) && Array.isArray(s.expected) ? s.opening.map((n, i) => n - (s.expected[i] || 0)) : null;
    function inspectStages(s) {
        const opening = total(s.opening), counted = total(s.closedAt ? s.closing : s.counted ?? s.closing), withdrawn = total(s.closedAt ? s.withdrawn : s.withdrawnSelection ?? s.withdrawn);
        const cash = s.receipts?.amounts?.cash, net = (s.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0);
        const expected = opening !== null && Number.isSafeInteger(cash) ? opening + cash + net : null;
        const difference = counted !== null && expected !== null ? counted - expected : null;
        const photo = (k) => (s.receipts?.photos || []).some((p) => p.category === k && !p.deletedAt);
        const ended = !!s.closedAt, receiptSaved = !!s.receipts?.completedAt;
        const stage = (id, title, number, reached, complete) => ({ id, title, number, status: complete ? 'saved' : reached ? 'current' : 'waiting', issues: [], notes: [] });
        const arrival = stage('arrival', 'სალაროს ჩაბარება', 'ჩაბარება', true, opening !== null);
        if (opening === null)
            arrival.issues.push('ჩაბარებული თანხა არ არის შენახული.');
        if (handoverDelta(s)?.some((n) => n !== 0))
            arrival.issues.push(`ჩაბარების დათვლა წინა თანამშრომლის დატოვებულ თანხას / ნომინალებს არ ემთხვევა. სხვაობა: ${((total(handoverDelta(s)) || 0) / 100).toFixed(2)} ₾.`);
        if (s.expected == null)
            arrival.notes.push('პირველი სმენა — წინა თანამშრომლის ნაშთთან შედარება არ კეთდება.');
        const count = stage('count', 'სალაროს დათვლა', '1', counted !== null || ended, counted !== null);
        if ((ended || receiptSaved || s.withdrawnSelection || s.depositCompletedAt) && counted === null)
            count.issues.push('დასრულებულ სმენაში საბოლოო დათვლა არ არის შენახული.');
        const receipts = stage('receipts', 'ჩეკების დაფიქსირება', '2', counted !== null || !!s.receipts?.completedAt || ended, receiptSaved);
        for (const [key, label] of [['cash', 'ნაღდი'], ['tbc', 'TBC'], ['bog', 'საქართველოს ბანკი']]) {
            const amount = s.receipts?.amounts?.[key];
            if (key !== 'cash' && amount == null) continue;
            if (!Number.isSafeInteger(amount) || amount < 0) {
                if (receipts.status === 'current')
                    receipts.notes.push(label + ': თანხა ჯერ არ არის შენახული.');
            }
            // ჩეკის ფოტო სავალდებულოა: ეტაპის დასრულების შემდეგ უფოტო თანხა შეცდომაა (ეტაპი წითლდება).
            else if (amount > 0 && !photo(key)) {
                if (ended || receiptSaved) receipts.issues.push(label + ': ჩეკის ფოტო არ არის ატვირთული (' + (amount / 100).toFixed(2) + ' ₾).');
                else receipts.notes.push(label + ': ჩეკის ფოტო ჯერ არ არის ატვირთული.');
            }
        }
        if ((ended || receiptSaved) && salesDifferenceIssue(difference)) {
            const issue = `ნავაჭრთან სხვაობა: ${((difference || 0) / 100).toFixed(2)} ₾. დაზუსტება საჭიროა 1.00 ₾ ან მეტი დანაკლისის ან 9.00 ₾-ზე მეტი ზედმეტობის შემთხვევაში.`;
            count.issues.push(issue);
        }
        if (counted !== null && expected === null)
            count.notes.push('შედარება ჩეკების თანხის შენახვის შემდეგ იქნება შესაძლებელი.');
        const withdrawal = stage('withdraw', 'თანხის აღება', '3', receiptSaved || withdrawn !== null || ended, withdrawn !== null);
        if ((ended || s.depositCompletedAt) && withdrawn === null)
            withdrawal.issues.push('გასატანი თანხა არ არის შენახული.');
        if (withdrawn !== null && counted !== null) {
            if (withdrawn > counted || (ended ? s.withdrawn : s.withdrawnSelection ?? s.withdrawn)?.some((n, i) => n > ((ended ? s.closing : s.counted ?? s.closing)?.[i] || 0)))
                withdrawal.issues.push('გასატანი კუპიურები დათვლილზე მეტია.');
        }
        if (ended && counted !== null && withdrawn !== null && total(s.remaining) !== counted - withdrawn)
            withdrawal.issues.push('დარჩენილი თანხა არ ემთხვევა დათვლილს მინუს გატანილი თანხა.');
        const recommended = Number.isSafeInteger(cash) ? Math.max(0, cash + net) : null;
        /* რეკომენდებულზე მეტის აღება შეცდომაა (გვერდი წითლდება); 50 თეთრამდე სხვაობა დამრგვალებაა, ნაკლების აღება — მხოლოდ შენიშვნა. */
        if (withdrawn !== null && recommended !== null && withdrawn - recommended >= 50)
            withdrawal.issues.push(`თანამშრომელმა ჩასარიცხად მეტი აიღო: რეკომენდებულია ${(recommended / 100).toFixed(2)} ₾, აღებულია ${(withdrawn / 100).toFixed(2)} ₾ (სხვაობა ${((withdrawn - recommended) / 100).toFixed(2)} ₾).`);
        else if (withdrawn !== null && recommended !== null && withdrawn !== recommended)
            withdrawal.notes.push(`რეკომენდებულია ${(recommended / 100).toFixed(2)} ₾; არჩეულია ${(withdrawn / 100).toFixed(2)} ₾. სხვაობა შეიძლება კუპიურების შერჩევას ან დამრგვალებას უკავშირდებოდეს.`);
        const deposit = stage('deposit', 'ჩარიცხვა', '4', withdrawn !== null || ended, !!s.depositCompletedAt || ended && withdrawn === 0);
        if (withdrawn === 0) {
            deposit.notes.push('გატანილი თანხა ნულია — ჩარიცხვა საჭირო არ არის.');
        }
        else if (withdrawn !== null && withdrawn > 0 && !photo('deposit')) {
            // ქვითრის ფოტო სავალდებულოა: ჩარიცხვის დასრულების შემდეგ უფოტო ჩარიცხვა შეცდომაა (ეტაპი წითლდება).
            if (s.depositCompletedAt) deposit.issues.push('ჩარიცხვის ქვითრის ფოტო არ არის ატვირთული (' + (withdrawn / 100).toFixed(2) + ' ₾).');
            else deposit.notes.push('ჩარიცხვის ქვითრის ფოტო ჯერ არ არის ატვირთული.');
        }
        if (ended && withdrawn > 0) {
            deposit.status = s.depositCompletedAt ? 'saved' : 'current';
            deposit.notes.push(s.depositCompletedAt ? 'თანამშრომელმა სმენის დასრულება დაადასტურა.' : 'საქმე მიმდინარეა — თანამშრომელს დასრულება ჯერ არ დაუდასტურებია.');
        }
        if (ended && withdrawn > 0 && s.bankConfirmation) {
            deposit.notes.push(`ბანკში მიღება დადასტურებულია ${s.bankConfirmation.actorName || 'ადმინისტრატორის'} მიერ.`);
        }
        if ((ended || s.depositCompletedAt) && withdrawn === null)
            deposit.issues.push('ქვითრის ეტაპი ვერ მოწმდება: გატანილი თანხა არ არის შენახული. გადაამოწმეთ თანხის აღების გვერდი.');
        if (ended && withdrawn > 0 && !s.bankConfirmation)
            deposit.notes.push('ადმინის მოქმედება: ბანკში მიღების დასტური ჯერ არ არის. ეს თანამშრომლის გვერდის შეცდომას თავისთავად არ ნიშნავს.');
        if (ended || withdrawn !== null || s.depositCompletedAt)
            receipts.status = 'saved';
        const stages = [arrival, count, receipts, withdrawal, deposit];
        for (const item of stages)
            if (item.issues.length)
                item.status = 'issue';
        return stages;
    }
    // Review validity follows the submitted evidence, not later handover/bank metadata.
    function reviewSignature(s) { return JSON.stringify(['employeeId', 'branchId', 'openedAt', 'closedAt', 'shift', 'opening', 'expected', 'counted', 'closing', 'withdrawn', 'withdrawnSelection', 'remaining', 'recoveryRemaining', 'receipts', 'depositCompletedAt', 'operations', 'comments', 'exceptionClosed'].map(k => s[k] ?? null)); }
    function preserveReview(s) { s.reviewBasis = { version: s.version, signature: reviewSignature(s) }; }
    const sameReview = (s, version, signature) => signature ? signature === reviewSignature(s) : version === s.version || version === s.reviewBasis?.version && s.reviewBasis?.signature === reviewSignature(s);
    function analyze(s, c = null, editCount = 0) {
        const opening = total(s.opening), closing = total(s.closedAt ? s.closing : s.receipts?.completedAt ? s.counted ?? s.closing : null), handover = total(handoverDelta(s)), cash = s.receipts?.amounts?.cash;
        const operations = (s.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0);
        const expectedClosing = Number.isSafeInteger(cash) && opening !== null ? opening + cash + operations : null;
        const cashDelta = closing !== null && expectedClosing !== null ? closing - expectedClosing : null;
        const reasons = [];
        const add = (code, label, severity) => reasons.push({ code, label, severity });
        // The first employee's opening count starts the ledger; no admin baseline is required.
        if (handoverDelta(s)?.some((n) => n !== 0))
            add('handover', `ჩაბარების სხვაობა: ${(handover / 100).toFixed(2)} ₾${handover === 0 ? ' · ნომინალები განსხვავდება' : ''}`, 'high');
        if ((s.closedAt || s.receipts?.completedAt) && salesDifferenceIssue(cashDelta))
            add('cash', `სმენის ნაღდი ფულის სხვაობა: ${((cashDelta || 0) / 100).toFixed(2)} ₾`, 'high');
        if (s.closedAt) {
            if (!s.receipts?.completedAt)
                add('receipts', 'ჩეკების თანხები დაუდასტურებელია', 'medium');
            if (total(s.withdrawn) > 0 && !s.bankConfirmation)
                add('bank', 'ბანკში მიღება დამოუკიდებლად არ დადასტურებულა', 'medium');
            if (!s.outgoingVerified)
                add('handover-pending', 'შემდეგი თანამშრომლის ჩაბარება მოსალოდნელია', 'low');
        }
        if (!s.closedAt && Date.now() - Date.parse(s.openedAt) > 14 * 3600000)
            add('late', 'სმენა 14 საათზე მეტია ღიაა', 'high');
        if (editCount >= 6)
            add('edits', `თანხა/დათვლა ${editCount}-ჯერ შესწორდა`, 'medium');
        if (s.exceptionClosed)
            add('exception', 'სმენა გამონაკლისის წესით დასრულდა; საბოლოო დათვლა არ არის', 'high');
        if (c?.dueAt && !['resolved', 'corrected', 'verified', 'clarified'].includes(c.state) && Date.parse(c.dueAt) < Date.now())
            add('overdue', 'განხილვის ვადა გასულია', 'high');
        const resolved = c?.state === 'resolved' && sameReview(s, c.reviewedShiftVersion, c.reviewedSignature);
        const stages = inspectStages(s), rawHasIssue = stages.some(p => p.issues.length > 0) || c?.state === 'investigating';
        const clarified = !!s.closedAt && ((c?.state === 'clarified' && sameReview(s, c.reviewedShiftVersion, c.reviewedSignature)) || (c?.state === 'corrected' && !rawHasIssue));
        const hasIssue = !clarified && rawHasIssue;
        const status = !s.closedAt ? 'active' : c?.state === 'investigating' ? 'investigating' : hasIssue ? (resolved ? 'resolved' : reasons.some(r => ['cash', 'handover'].includes(r.code)) ? 'difference' : 'missing') : 'matched';
        return { hasIssue, rawHasIssue, clarified, reviewStatus: !s.closedAt ? 'active' : clarified ? 'clarified' : hasIssue ? 'issue' : 'accurate', verified: !!s.closedAt && !hasIssue && !!s.adminReview && sameReview(s, s.adminReview.shiftVersion, s.adminReview.signature), stages, opening, closing, handoverDelta: handover, cash, operations, expectedClosing, cashDelta, withdrawn: total(s.withdrawn), remaining: total(s.remaining), status, reasons, severity: reasons.some(r => r.severity === 'high') ? 'high' : reasons.some(r => r.severity === 'medium') ? 'medium' : 'low', adjustment: c?.adjustment || 0, case: c };
    }
    // One status vocabulary for the list, the history and the exports.
    function shiftStatus(s, c = null) {
        if (!s.closedAt || (total(s.withdrawn) > 0 && !s.depositCompletedAt)) return 'active';
        const a = analyze(s, c);
        return a.clarified ? 'clarified' : a.hasIssue ? 'issue' : 'accurate';
    }
    function editedOpenShift(s, patch) {
        if (!patch || Array.isArray(patch) || typeof patch !== 'object' || !Object.keys(patch).length)
            error('აირჩიეთ შესაცვლელი ველი');
        const next = JSON.parse(JSON.stringify(s));
        for (const [key, value] of Object.entries(patch)) {
            if (['opening', 'closing', 'withdrawn'].includes(key)) {
                if (!Array.isArray(value) || value.length !== 14 || value.some((n) => !Number.isSafeInteger(n) || n < 0 || n > 100000))
                    error('კუპიურების რაოდენობა არასწორია');
                if (key === 'opening') next.opening = value;
                else if (key === 'closing') next.counted = value;
                else next.withdrawnSelection = value;
            }
            else if (['cash', 'tbc', 'bog'].includes(key)) {
                if (!Number.isSafeInteger(value) || Number(value) < 0 || Number(value) > 100000000)
                    error('ჩეკის თანხა არასწორია');
                next.receipts = { ...next.receipts, amounts: { ...next.receipts?.amounts, [key]: value } };
            }
            else
                error('ამ ველის შეცვლა მიმდინარე სმენაზე არ არის დაშვებული');
        }
        if (next.counted && next.withdrawnSelection && next.withdrawnSelection.some((n, i) => n > (next.counted[i] || 0)))
            error('გატანილი კუპიურები დათვლილზე მეტია');
        next.delta = handoverDelta(next);
        next.adminReview = null;
        if (JSON.stringify({ ...next, adminReview: s.adminReview }) === JSON.stringify(s))
            error('მნიშვნელობა არ შეცვლილა');
        return next;
    }
    function correctedShift(s, patch, opt = {}) {
        if (!s.closedAt)
            error('ველების შესწორება შესაძლებელია სმენის დასრულების შემდეგ');
        if (!patch || Array.isArray(patch) || typeof patch !== 'object' || !Object.keys(patch).length)
            error('აირჩიეთ შესაცვლელი ველი');
        const next = JSON.parse(JSON.stringify(s));
        for (const [key, value] of Object.entries(patch)) {
            if (['opening', 'closing', 'withdrawn'].includes(key)) {
                if (!Array.isArray(value) || value.length !== 14 || value.some((n) => !Number.isSafeInteger(n) || n < 0 || n > 100000))
                    error('კუპიურების რაოდენობა არასწორია');
                next[key] = value;
            }
            else if (['cash', 'tbc', 'bog'].includes(key)) {
                if (!Number.isSafeInteger(value) || Number(value) < 0 || Number(value) > 100000000)
                    error('ჩეკის თანხა არასწორია');
                next.receipts = { ...next.receipts, amounts: { ...next.receipts?.amounts, [key]: value } };
            }
            else if (['openedAt', 'closedAt'].includes(key)) {
                if (typeof value !== 'string' || !/^20\d{2}-/.test(value) || !Number.isFinite(Date.parse(value)))
                    error('თარიღი არასწორია');
                next[key] = new Date(String(value)).toISOString();
            }
            else if (key === 'shift') {
                if (!['morning', 'evening'].includes(String(value)))
                    error('სმენა არასწორია');
                next.shift = value;
            }
            else if (['arrivalComment', 'receiptComment', 'depositComment'].includes(key)) {
                if (typeof value !== 'string' || value.length > 4000)
                    error('კომენტარი არასწორია');
                if (key === 'arrivalComment')
                    next.comments = { ...next.comments, arrival: value };
                else
                    next.receipts = { ...next.receipts, [key === 'receiptComment' ? 'comment' : 'depositComment']: value };
            }
            else
                error('ამ ველის შეცვლა არ არის დაშვებული');
        }
        if (Date.parse(next.openedAt) > Date.parse(next.closedAt) || Date.parse(next.closedAt) > Date.now() + 60000)
            error('სმენის თარიღების თანმიმდევრობა არასწორია');
        if ((patch.closing || patch.withdrawn) && next.withdrawn && next.closing && next.withdrawn.some((n, i) => n > next.closing[i]))
            error('გატანილი კუპიურები დათვლილზე მეტია');
        next.delta = handoverDelta(next);
        if (next.closing && next.withdrawn)
            next.remaining = next.closing.map((n, i) => Math.max(0, n - next.withdrawn[i]));
        if (patch.closing)
            next.counted = next.closing;
        if (patch.withdrawn)
            next.withdrawnSelection = next.withdrawn;
        if (patch.withdrawn && total(s.withdrawn) !== total(next.withdrawn) && !opt.keepDeposit) {
            const depositPhotos = (s.receipts?.photos || []).filter(photo => photo.category === 'deposit' && !photo.deletedAt);
            if (s.depositCompletedAt || s.bankConfirmation || depositPhotos.length || s.receipts?.depositComment) {
                (next.depositHistory ||= []).push({
                    amount: total(s.withdrawn), completedAt: s.depositCompletedAt || null,
                    bankConfirmation: s.bankConfirmation || null, photos: depositPhotos,
                    comment: s.receipts?.depositComment || '', version: s.version
                });
            }
            next.depositCompletedAt = null;
            next.bankConfirmation = null;
            if (next.receipts) {
                next.receipts.depositComment = patch.depositComment ?? '';
                next.receipts.photos = (next.receipts.photos || []).filter(photo => photo.category !== 'deposit' || photo.deletedAt);
                if (next.receipts.noPhoto) delete next.receipts.noPhoto.deposit;
            }
        }
        next.adminReview = null;
        if (JSON.stringify({ ...next, adminReview: s.adminReview }) === JSON.stringify(s))
            error('მნიშვნელობა არ შეცვლილა');
        return next;
    }
    // Employees receive only the active input workflow, never reconciliation or history.
    function employeeView(s) {
        if (!s)
            return s;
        const out = { id: s.id, employeeId: s.employeeId, employeeName: s.employeeName, branchId: s.branchId, openedAt: s.openedAt, closedAt: s.closedAt || null, shift: s.shift, version: s.version };
        if (s.closedAt)
            return out;
        for (const k of ['incomingFloatNotice', 'flowPhase', 'counted', 'withdrawnSelection', 'depositRequired', 'depositCompletedAt', 'receiptsRequired', 'depositDue'])
            if (s[k] !== undefined)
                out[k] = s[k];
        const r = s.receipts;
        if (r)
            out.receipts = { amounts: r.amounts, comment: r.comment || '', depositComment: r.depositComment || '', completedAt: r.completedAt || null, noPhoto: Object.fromEntries(Object.entries(r.noPhoto || {}).map(([k, v]) => [k, { active: !!v.active }])), photos: (r.photos || []).filter((p) => !p.deletedAt).map((p) => ({ id: p.id, category: p.category, at: p.at })) };
        out.operations = (s.operations || []).map((o) => ({ id: o.id, kind: o.kind, amount: o.amount }));
        return out;
    }
    function employeeSessions(all, id) { const own = all.filter(s => s.employeeId === id); const active = own.find(s => !s.closedAt), closed = own.find(s => s.closedAt); return [active, closed].filter(Boolean).map(employeeView); }
    // Confirmed stages are append-only for the employee. Exact retries are harmless.
    function employeeStageGuard(s, b) {
        const r = s.receipts, locked = () => error('მონაცემები უკვე გაგზავნილია და აღარ იცვლება. მიმართეთ ადმინისტრატორს.', 409);
        if (b.action === 'count' && s.counted) {
            if (JSON.stringify(s.counted) === JSON.stringify(b.counts))
                return true;
            locked();
        }
        if (b.action === 'withdrawal' && s.withdrawnSelection) {
            if (JSON.stringify(s.withdrawnSelection) === JSON.stringify(b.withdrawn))
                return true;
            locked();
        }
        if (b.action === 'continue' && r?.completedAt || b.action === 'deposit-complete' && s.depositCompletedAt)
            return true;
        const category = b.action === 'delete' ? r?.photos?.find((p) => p.id === b.fileId)?.category : b.category;
        if (['amount', 'comment', 'photo', 'delete', 'no-photo', 'deposit-comment'].includes(b.action)) {
            const deposit = b.action === 'deposit-comment' || ['photo', 'delete', 'no-photo'].includes(b.action) && category === 'deposit';
            if (deposit) {
                if (!s.withdrawnSelection)
                    error('ჯერ შეარჩიეთ გასატანი კუპიურები');
                if (s.depositCompletedAt)
                    locked();
            }
            else {
                if (!s.counted)
                    error('ჯერ შეინახეთ სალაროს დათვლა');
                if (r?.completedAt)
                    locked();
            }
        }
        return false;
    }
    const DEFAULT_FLOAT = { minimum: 25000, coins: 3000, notes: 21000, counts: { '10': 20, '20': 20, '50': 20, '500': 10, '1000': 8, '2000': 4 } };
    function floatPolicy(value = DEFAULT_FLOAT) {
        const p = { minimum: value.minimum, coins: value.coins, notes: value.notes, counts: { ...value.counts } };
        for (const key of ['minimum', 'coins', 'notes'])
            if (!Number.isSafeInteger(p[key]) || p[key] < 0 || p[key] > 100000000)
                floatFail('ხურდის ლიმიტი არასწორია');
        if (p.minimum <= 0 || p.coins + p.notes > p.minimum)
            floatFail('მონეტებისა და წვრილი კუპიურების მინიმუმების ჯამი საერთო ლიმიტს არ უნდა აჭარბებდეს');
        for (const d of ['10', '20', '50', '500', '1000', '2000'])
            if (!Number.isSafeInteger(p.counts[d]) || p.counts[d] < 0 || p.counts[d] > 10000)
                floatFail('ნომინალის მინიმუმი არასწორია');
        if (Object.keys(p.counts).some(d => !['10', '20', '50', '500', '1000', '2000'].includes(d)))
            floatFail('უცნობი ნომინალი');
        if (['10', '20', '50'].reduce((n, d) => n + Number(d) * p.counts[d], 0) > p.coins || ['500', '1000', '2000'].reduce((n, d) => n + Number(d) * p.counts[d], 0) > p.notes)
            floatFail('ნომინალების რაოდენობები შესაბამის თანხობრივ ლიმიტს აჭარბებს');
        return p;
    }
    function assessFloat(counts, policy = DEFAULT_FLOAT) {
        const p = floatPolicy(policy);
        if (!Array.isArray(counts) || counts.length !== DENOMS.length || counts.some(n => !Number.isSafeInteger(n) || n < 0))
            floatFail('დასატოვებელი ნომინალები არასწორია');
        const sum = (ds) => DENOMS.reduce((n, d, i) => n + (ds.includes(d) ? d * counts[i] : 0), 0), coins = sum([10, 20, 50, 100, 200]), notes = sum([500, 1000, 2000]), eligible = coins + notes;
        const missing = Object.entries(p.counts).filter(([d, n]) => counts[DENOMS.indexOf(Number(d))] < n).map(([d, n]) => ({ denomination: Number(d), actual: counts[DENOMS.indexOf(Number(d))], minimum: n, missing: n - counts[DENOMS.indexOf(Number(d))] }));
        const coinDeficit = coins < p.coins || missing.some(m => m.denomination < 500), noteDeficit = notes < p.notes || missing.some(m => m.denomination >= 500);
        return { policy: p, remaining: counts, actual: counts.reduce((n, c, i) => n + c * DENOMS[i], 0), eligible, coins, notes, missing, deficit: eligible < p.minimum || coinDeficit || noteDeficit, critical: coinDeficit && noteDeficit, at: now() };
    }
    function normalizePhone(value) {
        const phone = String(value || '').replace(/[\s()-]/g, '');
        if (phone && !/^\+[1-9]\d{7,14}$/.test(phone))
            floatFail('ტელეფონი მიუთითეთ საერთაშორისო ფორმატით, მაგალითად +995555123456');
        return phone;
    }
    function resetWithdrawal(s) {
        if (s.closedAt)
            floatFail('გადაბარებული სალარო აღარ იცვლება');
        if (!s.counted || !s.receipts?.completedAt)
            floatFail('ჯერ დაასრულეთ დათვლა და ჩეკები');
        s.withdrawnSelection = null;
        s.depositCompletedAt = null;
        s.flowPhase = 'withdraw';
        s.receipts.depositComment = '';
        for (const p of s.receipts.photos || [])
            if (p.category === 'deposit' && !p.deletedAt) {
                p.deletedAt = now();
                p.reason = 'გასატანი ნომინალების ხელახლა შერჩევა';
            }
        if (s.receipts.noPhoto?.deposit)
            s.receipts.noPhoto.deposit.active = false;
    }
    root.GiftoyCashDomain = { bestWithdrawal, fmtDate, fmtDay, shiftStatus, compareHandover, total, localDate, dashboardRange, selectionScope, salesDifferenceIssue, handoverDelta, inspectStages, reviewSignature, preserveReview, analyze, correctedShift, editedOpenShift, employeeView, employeeSessions, employeeStageGuard, DEFAULT_FLOAT, floatPolicy, assessFloat, normalizePhone, resetWithdrawal };
})(globalThis);
