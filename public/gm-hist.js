/* 2026-12-13: გადაზიდვის ისტორია — ვინ, რა, როდის (ფოტოებით). „•••" → „ისტორია" ორივე სიაში. */
(function () {
  'use strict';
  if (window.gmHist) return;
  var css = '#gm-hs{position:fixed;inset:0;z-index:99996;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(20,16,40,.38)}'
    + '#gm-hs .hp{position:relative;max-height:86vh;overflow:auto;padding:10px 18px calc(22px + env(safe-area-inset-bottom));border-radius:28px 28px 0 0;background:#fff;box-shadow:0 -10px 30px rgba(30,20,60,.18);font-family:inherit;color:#14121f}'
    + '#gm-hs .hh{width:44px;height:5px;margin:0 auto 12px;border-radius:3px;background:#cfc6ef}'
    + '#gm-hs .hx{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:#f1eef9;color:#14121f;font-size:22px;line-height:44px;cursor:pointer}'
    + '#gm-hs .ht{margin:0 52px 4px 2px;font-size:24px;font-weight:800}'
    + '#gm-hs .hs{margin:0 2px 12px;font-size:14px;color:#5a5470}'
    + '#gm-hs .he{display:grid;grid-template-columns:76px 1fr;gap:4px 10px;padding:9px 2px;border-top:1px solid #eeeaf4;font-size:14px;line-height:1.4}'
    + '#gm-hs .he b{font-weight:800;color:#14121f}#gm-hs .he small{display:block;color:#5a5470;font-size:12.5px}'
    + '#gm-hs .hg{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#gm-hs .hg a{display:block;width:64px;height:64px;border-radius:10px;overflow:hidden;background:#eee}#gm-hs .hg img{width:100%;height:100%;object-fit:cover;display:block}'
    + '#gm-hs .hw{padding:12px 2px;color:#b3261e}'
    + '#gm-hs .hxl{display:flex;align-items:center;justify-content:center;min-height:50px;margin-top:12px;border:1.5px solid #2e7d32;border-radius:14px;background:#eaf6ec;color:#1b5e20;font-weight:800;text-decoration:none}'
    /* მიმღების ბარათზე სტატუსი „გზაშია" და მძღოლის ზოლი */
    + '.rc-st.go{background-image:linear-gradient(#e3ecff,#e3ecff)!important;color:#1d4ed8!important}'
    + '.rc-dl{margin:8px 0 0;padding:9px 12px;border-radius:12px;background:#eef3ff;color:#1d2b55;font-size:13.5px;font-weight:600;line-height:1.4}.rc-dl.ok{background:#f1faef;color:#1b5e20}';
  var st = document.createElement('style'); st.id = 'gm-hist-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  window.gmHist = function (id) {
    var old = document.getElementById('gm-hs'); if (old) old.remove();
    var o = document.createElement('div'); o.id = 'gm-hs'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'ისტორია');
    o.innerHTML = '<div class="hp"><div class="hh"></div><button type="button" class="hx" aria-label="დახურვა">×</button><div class="ht">ისტორია</div><div class="hs">იტვირთება…</div><div class="hb"></div></div>';
    function close() { o.remove(); document.removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') close(); }
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.closest && e.target.closest('.hx'))) close(); });
    o.querySelector('.hp').addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest && e.target.closest('.hx')) close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(o);
    var url = String(window.gmHistUrl || '/admin/orders/delivery/history/__ID__').replace('__ID__', encodeURIComponent(id));
    fetch(url, {credentials: 'same-origin', headers: {Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest'}, cache: 'no-store'})
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .then(function (j) {
        o.querySelector('.ht').textContent = 'ისტორია · #' + (j.num || '');
        o.querySelector('.hs').textContent = j.status ? 'სტატუსი: ' + j.status : '';
        o.querySelector('.hb').innerHTML = (j.events || []).map(function (e) {
          var g = (e.ph || []).length ? '<div class="hg">' + e.ph.map(function (u, i) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img src="' + esc(u) + '" alt="ფოტო ' + (i + 1) + '" loading="lazy"></a>'; }).join('') + '</div>' : '';
          return '<div class="he"><b>' + esc(e.at) + '</b><div>' + esc(e.t) + (e.by ? '<small>' + esc(e.by) + '</small>' : '') + (e.note ? '<small>' + esc(e.note) + '</small>' : '') + g + '</div></div>';
        }).join('') || '<div class="hs">ჩანაწერი არ არის.</div>';
        if (j.xl) { o.querySelector('.hb').insertAdjacentHTML('beforeend', '<a class="hxl" href="' + esc(j.xl) + '" target="_blank" rel="noopener">ექსელი</a>'); }
      })
      .catch(function (c) { o.querySelector('.hs').textContent = ''; o.querySelector('.hb').innerHTML = '<div class="hw">' + (c === 403 ? 'ნახვის უფლება არ გაქვთ.' : 'ვერ ჩაიტვირთა — სცადეთ ხელახლა.') + '</div>'; });
  };
})();
