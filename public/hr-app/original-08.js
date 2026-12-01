
/* ===================== v94: "ფერადი იკონები" ინტერფეისის შეტყობინებების ეკრანი (ლისტ-დიზაინი) ===================== */
(function(){
  if(typeof notificationsView!=='function')return;
  const SI=p=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const CAT={
    req:{t:'განცხადები',bg:'#FDE7E7',fg:'#DC2626',g:'<path d="M7 3h7l4 4v12.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3z"/><path d="M14 3v4h4"/><path d="M9 12h6"/><path d="M9 15.5h4"/>'},
    swap:{t:'ცვლები',bg:'#EDE9FE',fg:'#7C3AED',g:'<path d="M5 9h11"/><path d="m13 6 3 3-3 3"/><path d="M19 15H8"/><path d="m11 18-3-3 3-3"/>'},
    shift:{t:'გრაფიკი',bg:'#FFEDD5',fg:'#EA580C',g:'<rect x="4" y="5" width="16" height="15" rx="2.2"/><path d="M4 9.5h16"/><path d="M8 3v4"/><path d="M16 3v4"/>'},
    attend:{t:'დასწრება',bg:'#DCFCE7',fg:'#16A34A',g:'<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'},
    pay:{t:'ხელფასი',bg:'#DBEAFE',fg:'#2563EB',g:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18"/>'},
    terms:{t:'პირობის ცვლილება',bg:'#EDE9FE',fg:'#7C3AED',g:'<path d="M13.5 4H7.5A1.5 1.5 0 0 0 6 5.5v13A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5v-6"/><path d="M16.3 3.4a1.9 1.9 0 0 1 2.7 2.7l-6.3 6.3-3.1.9.9-3.1z"/>'},
    sys:{t:'სისტემური',bg:'#FEF3C7',fg:'#D97706',g:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6"/><path d="M12 18.6v2.6"/><path d="M21.2 12h-2.6"/><path d="M5.4 12H2.8"/><path d="m18.4 5.6-1.8 1.8"/><path d="m7.4 16.6-1.8 1.8"/><path d="m18.4 18.4-1.8-1.8"/><path d="M7.4 7.4 5.6 5.6"/>'}
  };
  const catOf=n=>{if(n.swapId)return 'swap';if(n.appId){const a=byId('applications',n.appId);if(a)return a.type==='swap'?'swap':'req';}return (typeof notifCat==='function'?notifCat(n):'sys');};
  const MON=['იან','თებ','მარ','აპრ','მაი','ივნ','ივლ','აგვ','სექ','ოქტ','ნოე','დეკ'];
  const shortTime=at=>{if(!at)return '';const d=at.slice(0,10),hm=at.slice(11,16);if(d===todayISO())return hm;if(d===addDays(todayISO(),-1))return 'გუშინ';const y=+d.slice(0,4),mo=+d.slice(5,7),day=+d.slice(8,10);const cy=+todayISO().slice(0,4);return day+' '+(MON[mo-1]||'')+(y!==cy?' '+y:'');};
  const CORDER=['req','swap','shift','attend','pay','terms','sys'];
  const smsCatOf=ev=>{const p=(ev||'').split('.')[0];return p==='app'?'req':p==='swap'?'swap':(p==='sched'||p==='shift')?'shift':p==='att'?'attend':p==='callin'?'shift':p==='pay'?'pay':(p==='emp'||p==='doc')?'terms':'sys';};
  const smsArrived=empId=>{const a={};(col.sms||[]).filter(s=>s.employeeId===empId&&s.status==='sent').forEach(s=>{const c=smsCatOf(s.ev);a[c]=(a[c]||0)+1;});return a;};
  function ngListView(){
    const _m=S._ngMonth;if(S._ngMonth===undefined)S._ngMonth='all';
    const all=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.dl&&nSpaceOf(n)==='personal'&&(typeof ngPass!=='function'||ngPass(n)));
    S._ngMonth=_m;
    const totalUnread=all.filter(n=>!n.read).length;
    const byCat={};all.forEach(n=>{const c=catOf(n);(byCat[c]=byCat[c]||[]).push(n);});
    const rows=CORDER.map(c=>{const ns=(byCat[c]||[]).slice().sort((a,b)=>b.at.localeCompare(a.at));const n=ns[0];const mt=CAT[c]||CAT.sys;
      const dot=ns.some(x=>!x.read);
      const srch=((mt.t+' '+(n?n.text:'')).toLowerCase()).replace(/"/g,'');
      const desc=n?esc(n.text||''):'<span class="nlx-empty-s">ახალი შეტყობინება არ არის</span>';
      return `<div class="nlx-row ${dot?'un':''} ${n?'':'nlx-row-empty'}" data-s="${esc(srch)}" ${n?`onclick="ngCatOpen('${c}')"`:''} role="button" tabindex="0">
        <span class="nlx-dot"></span>
        <span class="nlx-ic" style="background:${mt.bg};color:${mt.fg}">${SI(mt.g)}</span>
        <div class="nlx-bd"><div class="nlx-tt">${esc(mt.t)}</div><div class="nlx-ds">${desc}</div></div>
        <div class="nlx-mt">${n?`<span class="nlx-tm num">${shortTime(n.at)}</span>`:''}<span class="nlx-ch">${SI('<path d="m9 6 6 6-6 6"/>')}</span></div>
      </div>`;}).join('');
    const anyUnread=all.some(n=>!n.read);
    return `<div class="nlx">
      <div class="nlx-hd"><span class="nlx-hic">${SI('<path d="M18 8.5a6 6 0 1 0-12 0c0 6-2.5 7.8-3 8.5h18c-.5-.7-3-2.5-3-8.5Z"/><path d="M10.2 20.5a2 2 0 0 0 3.6 0"/>')}</span>
        <div class="nlx-ht"><h1>შეტყობინებები</h1><div class="nlx-sb">განცხადები და პასუხები ერთ სივრცეში</div></div></div>
      <div class="nlx-srch"><span class="nlx-si">${SI('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}</span><input type="text" placeholder="ძიება სათაურით ან ტექსტით" oninput="(function(v){document.querySelectorAll('.nlx-row').forEach(function(r){r.style.display=(!v||r.dataset.s.indexOf(v.toLowerCase())>=0)?'':'none'})})(this.value)"></div>
      <div class="nlx-tabs"><span class="nlx-tab on nlx-lbl">წაუკითხავი${totalUnread?' '+totalUnread:''}</span><button class="nlx-flt ${S._nlxF?'on':''}" onclick="S._nlxF=!S._nlxF;render()" aria-label="ფილტრი">${SI('<path d="M3 5h18"/><path d="M6 12h12"/><path d="M10 19h4"/>')}</button></div>
      ${S._nlxF?`<div class="nlx-fp">${(typeof ngFilterBar==='function'?ngFilterBar():'')}</div>`:''}
      <div class="nlx-list">${rows}</div>
      ${anyUnread?`<button class="nlx-readall" onclick="readAll()">✓ ყველას წაკითხულად მონიშვნა</button>`:''}
    </div>`;
  }
  window.ngCatOpen=async function(c){try{const ns=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.dl&&nSpaceOf(n)==='personal'&&catOf(n)===c).sort((a,b)=>b.at.localeCompare(a.at));for(const n of ns)if(!n.read)await dbSet('notifications',n.id,{...n,read:true});const n=ns[0];if(n&&n.appId&&typeof appModal==='function')appModal(n.appId);else if(n&&n.swapId&&typeof viewSwap==='function')viewSwap(n.swapId);else render();}catch(e){try{render()}catch(_){}}};
  document.head.insertAdjacentHTML('beforeend',`<style>
  .nlx{max-width:720px}
  .nlx-hd{display:flex;align-items:center;gap:14px;margin:2px 0 18px}
  .nlx-hic{width:54px;height:54px;flex:0 0 54px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(145deg,#fb7185,#e11d48);box-shadow:0 6px 16px rgba(225,29,72,.32)}
  .nlx-hic svg{width:28px;height:28px;stroke:#fff}
  .nlx-ht h1{font-size:25px;font-weight:700;line-height:1.1;margin:0}
  .nlx-sb{color:var(--muted);font-size:14px;margin-top:3px}
  .nlx-srch{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 16px;margin-bottom:14px}
  .nlx-si svg{width:20px;height:20px;stroke:var(--muted);display:block}
  .nlx-srch input{flex:1;border:0;background:none;padding:0;font-size:15px;outline:none;color:var(--fg);min-width:0}
  .nlx-tabs{display:flex;align-items:center;gap:10px;margin-bottom:14px}
  .nlx-tab{flex:1;border:1px solid var(--line);border-radius:13px;padding:13px;font-size:15px;font-weight:600;background:var(--surface);color:var(--muted);cursor:pointer}
  .nlx-tab.on{background:var(--accent);color:#fff;border-color:var(--accent);box-shadow:0 4px 12px rgba(99,102,241,.3)}
  .nlx-flt{flex:0 0 auto;width:50px;height:50px;border-radius:50%;border:1px solid var(--line);background:var(--surface);display:grid;place-items:center;cursor:pointer}
  .nlx-flt.on{background:var(--accent-soft);border-color:var(--accent)}
  .nlx-flt svg{width:20px;height:20px;stroke:var(--fg)}
  .nlx-fp{margin-bottom:14px}
  .nlx-list{display:flex;flex-direction:column}
  .nlx-row{display:flex;align-items:center;gap:14px;padding:15px 4px;border-bottom:1px solid var(--line);cursor:pointer}
  .nlx-row:last-child{border-bottom:0}
  .nlx-row:hover{background:var(--surface2)}
  .nlx-dot{flex:0 0 9px;width:9px;height:9px;border-radius:50%;background:transparent}
  .nlx-row.un .nlx-dot{background:#2563EB}
  .nlx-ic{flex:0 0 52px;width:52px;height:52px;border-radius:50%;display:grid;place-items:center}
  .nlx-ic svg{width:25px;height:25px}
  .nlx-bd{flex:1;min-width:0}
  .nlx-tt{font-size:17px;font-weight:700;line-height:1.2}
  .nlx-ds{color:var(--muted);font-size:14px;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .nlx-mt{flex:0 0 auto;display:flex;align-items:center;gap:6px;color:var(--muted)}
  .nlx-tm{font-size:13.5px;white-space:nowrap}
  .nlx-ch svg{width:18px;height:18px;stroke:var(--muted);display:block}
  .nlx-empty{padding:44px 12px;text-align:center;color:var(--muted)}
  .nlx-row-empty{cursor:default}
  .nlx-row-empty:hover{background:transparent}
  .nlx-row-empty .nlx-ch{visibility:hidden}
  .nlx-empty-s{opacity:.6;font-style:italic}
  .nlx-readall{margin-top:16px;width:100%;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:13px;font-weight:600;cursor:pointer;color:var(--fg)}
  @media (max-width:600px){.nlx-tt{font-size:16px}.nlx-ic{flex-basis:48px;width:48px;height:48px}.nlx-ht h1{font-size:22px}}
  </style>`);
  const _nv=notificationsView;notificationsView=function(){if(S.workspace!=='admin'){try{return ngListView()}catch(e){}}return _nv.apply(this,arguments)};
})();
/* ===================== v95: შიდა ჩატის გასუფთავებული დიზაინი თანამშრომლის სივრცეში ===================== */
(function(){
  document.head.insertAdjacentHTML('beforeend',`<style>
  /* ---- chat list rows ---- */
  .ch-fresh .ch-list{gap:0}
  .ch-fresh .ch-item{position:relative;border:0;border-radius:0;border-bottom:1px solid var(--line);background:none!important;padding:15px 24px 15px 20px;gap:14px}
  .ch-fresh .ch-item:hover{background:var(--surface2)!important}
  .ch-fresh .ch-item.unread::before{content:"";position:absolute;left:4px;top:50%;transform:translateY(-50%);width:9px;height:9px;border-radius:50%;background:#2563EB}
  .ch-fresh .ch-item::after{content:"›";position:absolute;right:8px;top:50%;transform:translateY(-50%);color:var(--muted);font-size:24px;font-weight:400;line-height:1}
  .ch-fresh .ch-av,.ch-fresh .ch-av .ch-lg,.ch-fresh .ch-av .ch-lgt,.ch-fresh .ch-lg,.ch-fresh .ch-lgt{width:52px!important;height:52px!important;border-radius:15px!important;flex-basis:52px!important;font-size:19px!important}
  .ch-fresh .ch-av-multi{background:var(--accent-soft);color:var(--accent)}
  .ch-fresh .ch-it-h b{font-size:16px;font-weight:700}
  .ch-fresh .ch-tm{font-size:13px}
  .ch-fresh .ch-it-t{font-size:14px;margin-top:1px}
  .ch-fresh .ch-it-s{display:none}
  /* ---- tabs / segments as pills ---- */
  .ch-fresh .ch-tabs{border:0;gap:10px;overflow:visible}
  .ch-fresh .ch-tabs button{flex:1;border:1px solid var(--line);border-radius:13px;padding:13px 14px;margin:0;font-size:15px;background:var(--surface);border-bottom-width:1px}
  .ch-fresh .ch-tabs button.on{background:var(--accent-soft);color:var(--accent);border-color:transparent}
  .ch-fresh .ch-seg{background:none;padding:0;gap:10px;margin-bottom:12px}
  .ch-fresh .ch-seg button{border:1px solid var(--line);border-radius:12px;padding:11px;background:var(--surface)}
  .ch-fresh .ch-seg button.on{background:var(--accent);color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.12)}
  /* ---- search ---- */
  .ch-fresh .ch-tools .sx-in{border-radius:14px;padding:13px 16px;font-size:15px}
  /* ---- message bubbles ---- */
  .ch-fresh .ch-thread,.ch-fresh .ch-grp-b{gap:4px}
  .ch-fresh .ch-msg{max-width:80%;width:fit-content;padding:11px 15px;border-radius:18px;font-size:15px;line-height:1.4;margin-top:8px}
  .ch-fresh .ch-msg.them{background:var(--accent-soft);align-self:flex-start;border-bottom-left-radius:6px}
  .ch-fresh .ch-msg.adm{background:#EDE9FE;color:#4C1D95;align-self:flex-start;border-bottom-left-radius:6px}
  .ch-fresh .ch-msg.me{background:#E4EDFF;color:#15213B;align-self:flex-end;border-bottom-right-radius:6px}
  .ch-fresh .ch-msg .ch-mname{font-size:12.5px;font-weight:700;margin-bottom:3px;color:var(--accent)}
  .ch-fresh .ch-msg.me .ch-mname{color:#2563EB;text-align:right}
  .ch-fresh .ch-msg.adm .ch-mname{color:#7C3AED}
  .ch-fresh .ch-msg .ch-mmeta{font-size:11.5px;opacity:.72;margin-top:5px}
  .ch-fresh .ch-msg.me .ch-mmeta{color:#2563EB;opacity:.85;text-align:right}
  .ch-fresh .ch-rr{color:#2563EB;font-weight:700;letter-spacing:-1px}
  .ch-fresh .ch-mpic{border-radius:13px;max-width:230px}
  /* ---- opening card ---- */
  .ch-fresh .ch-open{background:var(--surface2);border-radius:16px}
  /* ---- reply / input bar ---- */
  .ch-fresh .ch-reply{border:0;border-top:1px solid var(--line);background:var(--surface);padding:12px 14px;gap:10px;align-items:center}
  .ch-fresh .ch-reply .sx-in,.ch-fresh .ch-reply .sv-ta{border-radius:22px;padding:12px 16px;font-size:15px;min-height:46px}
  .ch-fresh .ch-reply .btn.primary{background:#2563EB;border-color:#2563EB;border-radius:22px;min-height:46px;padding:0 20px;font-weight:700}
  .ch-fresh .ch-reply.big .btn.primary{border-radius:14px}
  /* ---- group chat (intra) bubbles reuse ch-msg ---- */
  .ch-fresh .ig-head{border-radius:16px}
  .ch-fresh .ch-grp{border-radius:16px}
  /* ---- conversation header ---- */
  .ch-fresh .chx-head{display:flex;align-items:center;gap:12px;margin:0 0 14px}
  .ch-fresh .chx-back{flex:0 0 auto;width:44px;height:44px;border-radius:13px;border:0;background:var(--surface2);color:var(--accent);display:grid;place-items:center;cursor:pointer}
  .ch-fresh .chx-back svg{width:22px;height:22px}
  .ch-fresh .chx-ic{flex:0 0 auto;display:inline-flex}
  .ch-fresh .chx-ic .ch-lg,.ch-fresh .chx-ic .ch-lgt{width:44px!important;height:44px!important;border-radius:13px!important;flex-basis:44px!important;font-size:17px!important}
  .ch-fresh .chx-ht{flex:1;min-width:0}
  .ch-fresh .chx-ht b{font-size:21px;font-weight:700;display:block;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ch-fresh .chx-st{font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:5px;margin-top:2px;color:#16A34A}
  .ch-fresh .chx-dot{width:8px;height:8px;border-radius:50%;background:#16A34A;display:inline-block}
  .ch-fresh .chx-act{display:flex;gap:8px;align-items:center;flex:0 0 auto}
  .ch-fresh .chx-sos{background:#FEE2E2;color:#DC2626;border:0;border-radius:12px;padding:10px 13px;font-weight:800;font-size:13px;cursor:pointer;white-space:nowrap}
  .ch-fresh .chx-end{background:var(--accent-soft);color:var(--accent);border:0;border-radius:12px;padding:10px 13px;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}
  .ch-fresh .chx-lock{display:flex;align-items:center;gap:10px;background:#E0ECFF;color:#1D4ED8;border-radius:14px;padding:13px 16px;font-weight:600;font-size:14.5px;margin:0 0 14px}
  /* opening message as a bubble */
  .ch-fresh .ch-open{background:var(--accent-soft);border-radius:18px;border-bottom-left-radius:6px;max-width:82%;width:fit-content;padding:11px 15px;margin:0 0 4px}
  .ch-fresh .ch-op-h{margin-bottom:5px}
  .ch-fresh .ch-op-h .ch-lg,.ch-fresh .ch-op-h .ch-lgt,.ch-fresh .ch-op-h .ch-av{display:none!important}
  .ch-fresh .ch-op-h b{font-size:12.5px;color:var(--accent);font-weight:700}
  .ch-fresh .ch-op-tx{font-size:15px}
  /* hide duplicate end bar (header has დასრულება) */
  .ch-fresh .ch-mgmt{display:none}
  .ch-fresh .ch-closed-note{background:var(--surface2);border-radius:14px}
  /* sender: recipient chips + per-object continue */
  .ch-fresh .scx-wrap{margin:4px 0 16px}
  .ch-fresh .scx-lbl{font-size:12.5px;font-weight:700;color:var(--muted);margin-bottom:8px}
  .ch-fresh .scx-chips{display:grid;grid-template-columns:1fr 1fr;gap:9px}
  .ch-fresh .scx-chip{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:15px;padding:9px 12px;font-family:inherit;text-align:left;min-width:0}
  .ch-fresh .scx-ava{flex:0 0 auto}
  .ch-fresh .scx-utile{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:17px;flex:0 0 40px;overflow:hidden}
  .ch-fresh .scx-utile img{width:100%;height:100%;object-fit:cover}
  .ch-fresh .scx-cb{display:flex;flex-direction:column;gap:2px;min-width:0}
  .ch-fresh .scx-cn{font-size:14.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ch-fresh .scx-cs{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--muted)}
  .ch-fresh .scx-dot{width:8px;height:8px;border-radius:50%;flex:0 0 8px}
  .ch-fresh .scx-chip.wait .scx-dot{background:#F59E0B}
  .ch-fresh .scx-chip.wait .scx-cs{color:#D97706}
  .ch-fresh .scx-chip.rep .scx-dot{background:#16A34A}
  .ch-fresh .scx-chip.rep .scx-cs{color:#16A34A}
  .ch-fresh .scx-chip.cl{opacity:.55}
  .ch-fresh .scx-chip.cl .scx-dot{background:var(--muted)}
  .ch-fresh .ch-grp-h{flex-wrap:wrap}
  .ch-fresh .scx-only{margin-left:auto;background:var(--accent-soft);color:var(--accent);border:0;border-radius:9px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
  .ch-fresh button.scx-chip{border:0;cursor:pointer;font-family:inherit;transition:transform .1s}
  .ch-fresh button.scx-chip{cursor:pointer}
  .ch-fresh button.scx-chip:hover{border-color:var(--accent)}
  .ch-fresh button.scx-chip:active{transform:scale(.97)}
  .ch-fresh .scx-thread{margin:2px 0 14px}
  .ch-fresh .scx-click{cursor:pointer;border-radius:16px;display:flex;flex-direction:column}
  .ch-fresh .scx-click:hover{background:var(--surface2)}
  .ch-fresh .scx-qcard{margin:0 0 10px}
  .ch-fresh .scx-mt-r{text-align:right;font-size:12px;color:var(--muted);margin-top:6px}
  .ch-fresh .scx-panel{background:var(--surface2);border-radius:18px;padding:14px;margin:4px 0 16px}
  .ch-fresh .scx-ph{display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap}
  .ch-fresh .scx-pic{flex:0 0 auto;width:34px;height:34px;border-radius:11px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center}
  .ch-fresh .scx-pic svg{width:19px;height:19px}
  .ch-fresh .scx-plbl{flex:0 0 auto;font-size:16px;font-weight:800;min-width:0}
  .ch-fresh .scx-psearch{display:flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 12px;flex:1 1 84px;min-width:78px}
  .ch-fresh .scx-psearch svg{width:16px;height:16px;stroke:var(--muted);flex:0 0 16px}
  .ch-fresh .scx-psearch input{border:0;background:none;outline:none;font-size:13.5px;width:100%;min-width:0;color:var(--fg)}
  .ch-fresh .scx-panel .scx-chips{max-height:none;overflow:visible}
  .ch-fresh .scx-panel .scx-chips:not(.exp){max-height:148px;overflow:hidden}
  .ch-fresh .scx-more{margin-top:10px;background:none;border:0;color:var(--accent);font-weight:700;font-size:13px;cursor:pointer;padding:4px 2px}
  .ch-fresh .scx-ig{width:15px;height:15px;stroke:var(--accent)}
  /* --- v101: full-screen sender chat, own-right/recipient-left, add-object, continue --- */
  .ch-fresh .scx-screen{display:flex;flex-direction:column;min-height:calc(100dvh - 118px);margin:-4px -2px 0}
  .ch-fresh .scx-screen>.chx-head{position:sticky;top:0;z-index:5}
  .ch-fresh .scx-scroll{flex:1 1 auto;overflow-y:auto;padding:6px 2px 10px}
  .ch-fresh .scx-rmsg{align-self:flex-start;max-width:86%;margin:0;display:flex;align-items:flex-end;gap:8px}
  .ch-fresh .scx-ravatar{flex:0 0 30px;width:30px;height:30px;align-self:flex-end;margin-bottom:2px}
  .ch-fresh .scx-ravatar .scx-utile,.ch-fresh .scx-ravatar>*{width:30px!important;height:30px!important;flex-basis:30px!important;font-size:13px!important;border-radius:50%!important}
  .ch-fresh .scx-rcol{min-width:0;display:flex;flex-direction:column}
  .ch-fresh .scx-rnm{font-weight:600;font-size:12.5px;margin:0 0 3px 6px}
  .ch-fresh .scx-rbub{background:#EEEBFA;border-radius:16px;border-top-left-radius:6px;padding:11px 14px}
  :root:not([data-theme="light"]) .ch-fresh .scx-rbub{background:rgba(124,58,237,.16)}
  :root[data-theme="dark"] .ch-fresh .scx-rbub{background:rgba(124,58,237,.16)}
  .ch-fresh .scx-rbub .igf-tx{white-space:pre-wrap;font-size:14.5px;line-height:1.42}
  .ch-fresh .scx-rbub .igf-pic{display:block;max-width:260px;width:100%;border-radius:13px;cursor:pointer;margin-bottom:4px}
  .ch-fresh .scx-rfoot{display:flex;align-items:center;gap:10px;margin-top:9px}
  .ch-fresh .scx-cont2{display:inline-flex;align-items:center;gap:6px;background:var(--surface);color:var(--accent);border:1.5px solid var(--accent);border-radius:999px;padding:7px 15px;font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit}
  .ch-fresh .scx-cont2 svg{width:15px;height:15px}
  .ch-fresh .scx-cont2:hover{background:var(--accent);color:#fff}
  .ch-fresh .scx-cont2:active{transform:scale(.97)}
  .ch-fresh .scx-rtm{margin-left:auto;font-size:11.5px;color:var(--muted);white-space:nowrap}
  .ch-fresh .scx-addobj{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;background:var(--accent-soft);color:var(--accent);border:1.5px dashed var(--accent);border-radius:12px;padding:8px 13px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}
  .ch-fresh .scx-addobj svg{width:16px;height:16px}
  .ch-fresh .scx-addobj:hover{background:var(--accent);color:#fff;border-style:solid}
  .ch-fresh .scx-sendall{padding:0 16px;font-size:13px;line-height:1.12;white-space:normal;max-width:120px;text-align:center}
  .ch-fresh .scx-compose{flex:0 0 auto;position:sticky;bottom:0;display:flex;flex-direction:column;gap:9px;padding:11px 10px calc(11px + env(safe-area-inset-bottom));background:var(--surface);border-top:1px solid var(--line);box-shadow:0 -6px 18px rgba(0,0,0,.05)}
  .ch-fresh .scx-compose .ch-ph{margin:0}
  .ch-fresh .scx-compose .ch-ph .ch-addph{display:none}
  .ch-fresh .scx-compose .ch-ph:not(:has(.ch-pt)){display:none}
  .ch-fresh .scx-crow{display:flex;align-items:flex-end;gap:10px}
  .ch-fresh .scx-cam{flex:0 0 auto;width:46px;height:46px;border-radius:14px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;font-size:21px;cursor:pointer;user-select:none}
  .ch-fresh .scx-cam:active{transform:scale(.94)}
  .ch-fresh .scx-cin{flex:1 1 auto;min-width:0;border:1px solid var(--line);border-radius:16px;padding:12px 15px;min-height:46px;max-height:130px;resize:none;background:var(--surface2);font:inherit;font-size:14px;color:var(--fg);outline:none}
  .ch-fresh .scx-cin:focus{border-color:var(--accent);background:var(--surface)}
  .ch-fresh .scx-send{align-self:center;background:#2563EB;color:#fff;border:0;border-radius:13px;padding:9px 30px;font-weight:700;font-size:13.5px;cursor:pointer}
  .ch-fresh .scx-send:hover{background:#1d4ed8}
  .ch-fresh .scx-send:active{transform:scale(.96)}
  .ch-fresh .scx-addm h2{margin:0 0 4px;font-size:18px}
  .ch-fresh .scx-addsearch,.scx-addm .scx-addsearch{display:flex;align-items:center;gap:8px;background:var(--surface2);border:1px solid var(--line);border-radius:12px;padding:9px 12px;margin:10px 0}
  .scx-addm .scx-addsearch svg{width:17px;height:17px;stroke:var(--muted);flex:0 0 17px}
  .scx-addm .scx-addsearch input{border:0;background:none;outline:none;font:inherit;font-size:14px;width:100%;color:var(--fg)}
  .scx-addm .scx-addlist{display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow-y:auto}
  .scx-addm .scx-additem{display:flex;align-items:center;gap:11px;width:100%;text-align:left;background:var(--surface2);border:1px solid var(--line);border-radius:13px;padding:9px 12px;cursor:pointer;font:inherit}
  .scx-addm .scx-additem:hover{background:var(--accent-soft);border-color:var(--accent)}
  .scx-addm .scx-additem:active{transform:scale(.98)}
  .scx-addm .scx-adnm{flex:1;font-weight:600;font-size:14px}
  .scx-addm .scx-adpl{flex:0 0 auto;width:26px;height:26px;border-radius:999px;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:16px;font-weight:700}
  </style>`);
  if(typeof render==='function'){const _r=render;render=function(){_r();try{document.documentElement.classList.toggle('ch-fresh',!!(S&&S.me&&(S.workspace!=='admin'||(S._chId&&typeof byId==='function'&&byId('chats',S._chId)))))}catch(e){}try{const inChat=!!(S&&S.me&&S.workspace!=='admin'&&['chat','workchat'].includes(S.view)&&(S._chIntra||(S._chId&&byId('chats',S._chId))));document.documentElement.classList.toggle('ch-inchat',inChat)}catch(e){}
    try{const inSection=!!(S&&S.me&&S.workspace!=='admin'&&S.view!=='home');document.documentElement.classList.toggle('ch-nonav',inSection);const tb=document.querySelector('.main .topbar');if(tb){let bk=tb.querySelector('.tb-back');const showBack=inSection&&!(['chat','workchat'].includes(S.view)&&(S._chIntra||(S._chId&&byId('chats',S._chId))));if(showBack&&!bk){bk=document.createElement('button');bk.className='tb-back';bk.setAttribute('aria-label','უკან');bk.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg><span>უკან</span>';bk.onclick=function(){hrNavigateBack()};tb.appendChild(bk);}else if(!showBack&&bk){bk.remove();}}}catch(e){}};try{render()}catch(e){}}
  window.chGrow=function(el,m){try{el.style.height='auto';el.style.height=Math.min(el.scrollHeight,m||150)+'px'}catch(e){}};
  /* v114: preserve open-modal form input across re-renders (e.g. validation-error toasts) */
  {const _r=render;render=function(){let snap=null;try{const m=document.querySelector('.modal');if(m){snap={a:(document.activeElement&&m.contains(document.activeElement))?document.activeElement.id:null,f:{}};m.querySelectorAll('input,textarea,select').forEach(el=>{if(!el.id)return;snap.f[el.id]={v:el.value,c:el.checked,ss:el.selectionStart,se:el.selectionEnd};});}}catch(e){}
    _r.apply(this,arguments);
    if(snap)try{const m=document.querySelector('.modal');if(m)for(const id in snap.f){const el=document.getElementById(id);if(!el||!m.contains(el))continue;const s=snap.f[id];if(el.type==='checkbox'||el.type==='radio'){if(el.checked!==s.c)el.checked=s.c;}else if(el.value!==s.v){el.value=s.v;}}if(snap&&snap.a){const ae=document.getElementById(snap.a);const mm=document.querySelector('.modal');if(ae&&mm&&mm.contains(ae)){try{ae.focus();const s=snap.f[snap.a];if(s&&s.ss!=null&&ae.setSelectionRange)ae.setSelectionRange(s.ss,s.se);}catch(e){}}}}catch(e){}
  };}
})();
