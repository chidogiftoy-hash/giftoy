/* Shared, first-party browser helpers. No dependencies and no server emulation.
 * Demo identity is only a screen selector, never an authentication mechanism. */
(function (global) {
    'use strict';
    const DIRECTORY_KEY = 'giftoy-vanilla-cash-directory-v30';
    const CONTEXT_KEY = 'giftoy-vanilla-cash-context-v1';
    const chido = global.ChidoCashDemo;
    // დემო: 30 საცდელი სალარო (N000 საწყობი + N001–N029) და თითოზე ერთი საცდელი თანამშრომელი.
    const branchSeed = Array.from({ length: 30 }, (_, i) => ({
        id: 'n' + String(i).padStart(3, '0'),
        name: i === 0 ? 'N000 სატესტო საწყობი' : 'N' + String(i).padStart(3, '0') + ' სატესტო სალარო'
    }));
    const employeeIds = branchSeed.map((_, i) => i === 0 ? 'employee' : 'employee' + (i + 1));
    const clone = value => JSON.parse(JSON.stringify(value));
    function defaultDirectory() {
        if (chido) return { branches: clone(chido.branches), employees: clone(chido.employees), chidoVersion: chido.version };
        return { branches: clone(branchSeed), employees: employeeIds.map((id, i) => ({
                id, name: 'სატესტო თანამშრომელი ' + (i + 1), branchId: branchSeed[i].id,
                role: 'employee', status: 'active'
            })) };
    }
    function getDirectory() {
        let raw;
        let importingDirectory = false;
        let oldLedger;
        try {
            raw = localStorage.getItem(DIRECTORY_KEY);
            if (raw === null) {
                // Take one copy of an existing three-module directory on the same origin.
                raw = localStorage.getItem('giftoy-vanilla-directory-v1');
                importingDirectory = raw !== null;
                if (!raw && chido) oldLedger = localStorage.getItem('giftoy-vanilla-cash-v30');
            }
        }
        catch (error) {
            throw new Error('ბრაუზერის საცავი მიუწვდომელია. გახსენით ჩვეულებრივ ფანჯარაში ან გამოიყენეთ სტატიკური სერვერი.');
        }
        if (!raw && !oldLedger)
            return defaultDirectory();
        let value;
        try {
            if (raw) value = JSON.parse(raw);
            else {
                const main = JSON.parse(oldLedger).main;
                value = { branches: main.branches, employees: main.employees };
                importingDirectory = true;
            }
        }
        catch (error) {
            throw new Error('საერთო ცნობარის ლოკალური მონაცემები დაზიანებულია. ავტომატურად არ წაშლილა.');
        }
        validateDirectory(value);
        if (chido && value.chidoVersion !== chido.version) {
            for (const collection of ['branches', 'employees']) {
                const existing = new Set(value[collection].map(row => row.id));
                value[collection].push(...clone(chido[collection].filter(row => !existing.has(row.id))));
            }
            const roles = new Map(chido.employees.map(person => [person.id, person.role]));
            for (const person of value.employees) if (roles.has(person.id)) person.role = roles.get(person.id);
            value.chidoVersion = chido.version;
            importingDirectory = true;
        }
        if (importingDirectory) return saveDirectory(value);
        return clone(value);
    }
    function validateDirectory(value) {
        if (!value || !Array.isArray(value.branches) || !Array.isArray(value.employees))
            throw new Error('ცნობარის ფორმატი არასწორია.');
        for (const rows of [value.branches, value.employees]) {
            const seen = new Set();
            for (const row of rows) {
                if (!row || typeof row.id !== 'string' || !row.id || seen.has(row.id) || typeof row.name !== 'string' || !row.name.trim())
                    throw new Error('ცნობარის ID ან სახელი არასწორია.');
                seen.add(row.id);
            }
        }
        for (const employee of value.employees) {
            const branchId = employee.branchId || employee.branch_id;
            const unit = chido?.unitById.get(employee.unitId);
            if (!branchId && unit && ['org', 'dept'].includes(unit.type)) continue;
            if (!value.branches.some(branch => branch.id === branchId))
                throw new Error('თანამშრომლის ფილიალი არ არსებობს.');
        }
    }
    function saveDirectory(value) {
        validateDirectory(value);
        // Save before notifying: a quota/access failure must not look like success.
        try {
            localStorage.setItem(DIRECTORY_KEY, JSON.stringify(value));
        }
        catch (error) {
            throw new Error('ცნობარი ვერ შეინახა. ბრაუზერის საცავი სავსეა ან შეზღუდულია.');
        }
        global.dispatchEvent(new CustomEvent('giftoy-directory', { detail: clone(value) }));
        return clone(value);
    }
    function updateDirectory(changes, writes) {
        const directory = getDirectory();
        for (const change of changes || []) {
            const branch = change.collection === 'objects' || change.collection === 'branches';
            if (!branch && change.collection !== 'employees')
                continue;
            const rows = branch ? directory.branches : directory.employees;
            const index = rows.findIndex(row => row.id === change.id);
            const current = rows[index];
            if (change.before && (!current || current.name !== change.before.name || (!branch && (current.branchId || current.branch_id) !== (change.before.objectId || change.before.branchId || change.before.branch_id)))) {
                throw new Error('ცნობარი სხვა ფანჯარაში შეიცვალა. განაახლეთ გვერდი და გაიმეორეთ.');
            }
            if (change.after) {
                const after = change.after;
                const next = branch ? { ...(current || {}), id: change.id, name: after.name } : {
                    ...(current || {}), ...after, id: change.id,
                    branchId: after.objectId || after.branchId || after.branch_id,
                    role: after.role || current?.role || 'employee', status: after.status || current?.status || 'active'
                };
                delete next.objectId;
                if (index < 0)
                    rows.push(next);
                else
                    rows[index] = next;
            }
            else if (current) {
                if (branch) {
                    if (directory.employees.some(employee => (employee.branchId || employee.branch_id) === change.id))
                        throw new Error('ფილიალს ჰყავს თანამშრომლები და ვერ წაიშლება.');
                    rows.splice(index, 1);
                }
                else {
                    // Historical employee IDs are never erased; inactive staff leave selectors.
                    rows[index] = { ...current, status: 'suspended', archived: true };
                }
            }
        }
        validateDirectory(directory);
        if (!writes?.length)
            return saveDirectory(directory);
        const operations = [...writes, { key: DIRECTORY_KEY, value: JSON.stringify(directory) }];
        if (operations.some(item => !item || typeof item.key !== 'string' || typeof item.value !== 'string'))
            throw new Error('ლოკალური შენახვის ფორმატი არასწორია.');
        const previous = operations.map(item => ({ key: item.key, value: localStorage.getItem(item.key) }));
        try {
            for (const item of operations)
                localStorage.setItem(item.key, item.value);
        }
        catch (error) {
            let rollbackFailed = false;
            for (const item of previous.reverse()) {
                try {
                    if (item.value === null)
                        localStorage.removeItem(item.key);
                    else
                        localStorage.setItem(item.key, item.value);
                }
                catch (rollbackError) {
                    rollbackFailed = true;
                }
            }
            throw new Error(rollbackFailed ? 'შენახვა და სრული აღდგენა ვერ შესრულდა. არ გააგრძელოთ ცვლილებები; შეამოწმეთ ბრაუზერის საცავი.' : 'ცვლილება ვერ შეინახა — წინა მონაცემები აღდგენილია. შეამოწმეთ ბრაუზერის საცავი.');
        }
        global.dispatchEvent(new CustomEvent('giftoy-directory', { detail: clone(directory) }));
        return clone(directory);
    }
    function getContext() {
        if (global.GIFTOY_CONFIG?.serverAuth) return global.GiftoySession?.current() || { role: 'visitor', employeeId: '' };
        let value = {};
        try {
            value = JSON.parse(sessionStorage.getItem(CONTEXT_KEY) || '{}');
        }
        catch (error) { /* Query/default still works if session storage is blocked. */ }
        const query = new URLSearchParams(global.location.search);
        if (chido) {
            const dir = getDirectory();
            const current = dir.employees.find(person => person.id === value.employeeId);
            if (value.chido && current && chido.employees.some(row => row.id === current.id) && !current.archived && current.status !== 'suspended') {
                return { role: ['admin', 'manager'].includes(current.role) ? 'manager' : 'employee', employeeId: current.id, chido: true, owner: current.role === 'manager' };
            }
            return { role: 'visitor', employeeId: '' };
        }
        const role = query.get('role') || value.role || 'employee';
        return {
            role: ['employee', 'manager', 'buyer'].includes(role) ? role : 'employee',
            employeeId: query.get('employee') || (role === 'employee' ? query.get('persona') : '') || value.employeeId || 'employee'
        };
    }
    function setContext(value) {
        const context = { role: value.role || 'employee', employeeId: value.employeeId || 'employee' };
        if (value.chido) context.chido = true;
        if (!['employee', 'manager', 'buyer'].includes(context.role))
            throw new Error('როლი არასწორია.');
        try {
            sessionStorage.setItem(CONTEXT_KEY, JSON.stringify(context));
        }
        catch (error) {
            if (context.chido) throw new Error('შესასვლელად ბრაუზერს ამ ჩანართში მონაცემების შენახვის უფლება სჭირდება.');
        }
        return context;
    }
    function clearContext() {
        try { sessionStorage.removeItem(CONTEXT_KEY); } catch { /* Already unavailable. */ }
    }
    function headersFor(options) {
        const headers = new Headers(options?.headers || {});
        const method = (options?.method || 'GET').toUpperCase();
        if (['GET', 'HEAD', 'OPTIONS'].includes(method))
            return headers;
        const config = global.GIFTOY_CONFIG || {};
        let token = typeof config.csrfToken === 'function' ? config.csrfToken() : config.csrfToken;
        if (!token)
            token = document.querySelector('meta[name="csrf-token"]')?.content;
        if (!token) {
            try {
                token = global.parent?.document.querySelector('meta[name="csrf-token"]')?.content;
            }
            catch (error) { /* Cross-origin parent is intentionally not accessible. */ }
        }
        if (token)
            headers.set(config.csrfHeader || 'X-CSRF-TOKEN', token);
        return headers;
    }
    async function request(path, options) {
        const config = global.GIFTOY_CONFIG || {};
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), config.requestTimeoutMs || 20000);
        try {
            const response = await fetch((config.apiBase || '').replace(/\/$/, '') + path, {
                cache: 'no-store', credentials: 'include', ...options,
                headers: headersFor(options),
                signal: options?.signal || controller.signal
            });
            let result;
            try {
                result = await response.json();
            }
            catch (error) {
                throw new Error('API-მ JSON პასუხი არ დააბრუნა. შეამოწმეთ backend-ის მისამართი.');
            }
            if (!response.ok)
                throw Object.assign(new Error(result.error || 'მოთხოვნა ვერ შესრულდა.'), { status: response.status, data: result });
            return result;
        }
        catch (error) {
            if (error.name === 'AbortError')
                throw new Error('მოთხოვნას დიდი დრო დასჭირდა. ფინანსური ოპერაციის გამეორებამდე შეამოწმეთ მისი სტატუსი.');
            throw error;
        }
        finally {
            clearTimeout(timeout);
        }
    }
    const cashPage = /\/cash\/(?:employee|admin)(?:\.html)?\/?$/;
    const loginUrl = global.GIFTOY_CONFIG?.loginUrl ||
        (cashPage.test(global.location.pathname) ? global.location.pathname.replace(cashPage, '/index.html') : 'index.html');
    global.GiftoyShared = { loginUrl, getDirectory, saveDirectory, updateDirectory, defaultDirectory, getContext, setContext, clearContext, request, headersFor, clone, DIRECTORY_KEY, CONTEXT_KEY };
    if (chido && cashPage.test(global.location.pathname)) {
        try {
            const active = getContext();
            if (active.role === 'visitor') global.location.replace(loginUrl);
            else if (active.chido && active.role !== 'manager' && /\/admin(?:\.html)?\/?$/.test(global.location.pathname) && new URLSearchParams(global.location.search).get('viewOnly') !== '1') global.location.replace(global.location.pathname.replace(cashPage, '/cash/employee.html'));
        } catch {
            global.location.replace(loginUrl);
        }
    }
})(window);
