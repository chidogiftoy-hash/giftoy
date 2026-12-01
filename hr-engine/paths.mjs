// CHIDO HR was written to live at the root of its own host. Inside Laravel it lives under a prefix:
// pages and API under `/hr`, static files under `/hr-app`. The original source stays untouched;
// absolute paths are rewritten on the way out (static files once at build time, pages per request).
export const ROUTES = ['api', 'training', 'director', 'director-demo', 'appeals', 'simulation', 'install', 'signin-with-chatgpt', 'signout-with-chatgpt'];

export function rewriter(assetNames, prefix = '/hr', assetPrefix = '/hr-app') {
    const assets = new Set(assetNames);                      // e.g. '/original-01.js', '/app-icons/chido-hr-192.png'
    const html = new Set([...assets].filter(n => n.endsWith('.html')));
    const route = new RegExp('^(?:' + ROUTES.join('|') + ')(?:[/?#]|$)');
    // a quoted (or url(...) / attribute) absolute path:  "/x…   '/x…   `/x…   (/x…   =/x…
    const quoted = /(["'`(=])\/(?!\/)([A-Za-z0-9_.~%-][^"'`()\s<>]*)?/g;
    const map = (lead, rest = '') => {
        if (!rest) return null;
        const bare = '/' + rest.split(/[?#]/)[0];
        if (assets.has(bare) && !html.has(bare)) return lead + assetPrefix + '/' + rest;
        if (route.test(rest) || html.has(bare)) return lead + prefix + '/' + rest;
        if (rest.startsWith('app-icons/')) return lead + assetPrefix + '/' + rest;   // icon names built by concatenation
        return null;
    };
    return {
        text(body) {
            return body.replace(quoted, (all, lead, rest) => map(lead, rest) ?? all)
                // the bare root: links home and "sign out" navigation
                .replace(/(href=)(["'])\/\2/g, '$1$2' + prefix + '$2')
                .replace(/(["'`])\/\?(signin=)/g, '$1' + prefix + '?$2');
        },
        location(value) {
            if (!value || !value.startsWith('/') || value.startsWith('//')) return value;
            if (value === '/' || value.startsWith('/?') || value.startsWith('/#')) return prefix + value.slice(1);
            const bare = value.split(/[?#]/)[0];
            return (assets.has(bare) && !html.has(bare) ? assetPrefix : prefix) + value;
        },
    };
}
