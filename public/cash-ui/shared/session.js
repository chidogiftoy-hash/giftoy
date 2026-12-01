/* The server cookie identifies the account. A page keeps the same actor for all its writes. */
(function (root) {
    'use strict';
    const shared = root.GiftoyShared;
    const hosted = root.GIFTOY_CONFIG?.serverAuth === true;
    const page = /\/cash\/(employee|admin)(?:\.html)?\/?$/.exec(location.pathname)?.[1];
    const loginPage = shared.loginUrl;
    const changeKey = 'giftoy-cash-account-change';
    let identity = null;
    let checking = null;

    function rememberIdentity(value) {
        if (!value?.employeeId || !['employee', 'manager'].includes(value.role)) {
            throw new Error('სერვერმა ანგარიშის მონაცემები ვერ დაადასტურა.');
        }
        return { employeeId: value.employeeId, role: value.role, owner: value.owner === true };
    }

    function check(force = false) {
        if (!hosted) return Promise.resolve(shared.getContext());
        if (checking) return checking;
        if (identity && !force) return Promise.resolve(identity);
        checking = shared.request('/api/auth/session').then(value => {
            const next = rememberIdentity(value);
            if (page && identity && (identity.employeeId !== next.employeeId || identity.role !== next.role)) {
                location.replace(loginPage);
                throw new Error('ანგარიში შეიცვალა. გვერდი ხელახლა იხსნება.');
            }
            // Employees may open the manager page only in its read-only "my branch" mode; the server limits what they receive.
            if (page === 'admin' && next.role !== 'manager' && new URLSearchParams(location.search).get('viewOnly') !== '1') {
                location.replace(location.pathname.replace(/admin(?:\.html)?\/?$/, 'employee.html'));
                throw new Error('საჭიროა მენეჯერის ანგარიში.');
            }
            identity = next;
            return identity;
        }).catch(error => {
            if (error.status === 401) {
                identity = null;
                if (page) location.replace(loginPage);
            }
            throw error;
        }).finally(() => { checking = null; });
        return checking;
    }

    function announceChange() {
        try { localStorage.setItem(changeKey, crypto.randomUUID()); } catch { /* Cookie is authoritative. */ }
    }

    async function login(username, password) {
        const response = await shared.request('/api/auth/login', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        identity = rememberIdentity(response);
        announceChange();
        return identity;
    }

    async function logout() {
        if (hosted) {
            try {
                await shared.request('/api/auth/logout', { method: 'POST' });
            } catch (error) {
                if (error.status !== 401) throw error;
            }
            identity = null;
            announceChange();
        }
        shared.clearContext();
        location.replace(loginPage);
    }

    root.GiftoySession = { check, login, logout, current: () => identity };
    if (!page) return;
    document.addEventListener('click', async event => {
        const button = event.target.closest('[data-cash-logout]');
        if (!button || button.disabled) return;
        event.preventDefault();
        button.disabled = true;
        try { await logout(); }
        catch (error) { button.disabled = false; root.alert(error.message); }
    });
    if (!hosted) return;
    const initialize = () => check().catch(() => {
        /* Page API calls display the connection error and offer retry. */
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
    else initialize();
    root.addEventListener('storage', event => { if (event.key === changeKey) location.replace(loginPage); });
    root.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
})(window);
