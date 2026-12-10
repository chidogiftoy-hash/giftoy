
/* ===================== v96: სამსახურებრივი ჩატის სრული რედიზაინი (თანამშრომლის სივრცე, 5 რეფერენსის მიხედვით) ===================== */
(function(){
  if(typeof chatView!=='function')return;
  const _svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const _SHOP='<path d="M4 9l1.6-4.5h12.8L20 9"/><path d="M4 9a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0"/><path d="M5.2 11v8h13.6v-8"/><path d="M10 19v-4h4v4"/>';
  const _PEOPLE='<circle cx="9" cy="8" r="3"/><path d="M3.6 19a5.4 5.4 0 0 1 10.8 0"/><circle cx="16.4" cy="7.4" r="2.3"/><path d="M15.6 12.8a5 5 0 0 1 4.8 5.4"/>';
  const _OBJPAL=[['#D1FAE5','#059669'],['#DBEAFE','#2563EB'],['#EDE9FE','#7C3AED'],['#FEF3C7','#D97706'],['#FCE7F3','#DB2777']];
  const _hash=s=>{let h=0;for(let i=0;i<(s||'').length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;};
  function _rowIcon(r){if(r.type==='group')return `<span class="chl-ic" style="background:#EDE9FE;color:#7C3AED">${_svg(_PEOPLE)}</span>`;const p=_OBJPAL[_hash(r.name)%_OBJPAL.length];return `<span class="chl-ic" style="background:${p[0]};color:${p[1]}">${_svg(_SHOP)}</span>`;}
  function _chRows(archived){const rows=[];const me=S.emp?S.emp.id:'';
    try{const gu=(typeof chatIgUnit==='function')?chatIgUnit():'';if(gu&&!archived){const ms=(col.igmsg||[]).filter(m=>m.unit===gu).sort((a,b)=>a.at.localeCompare(b.at));const last=ms[ms.length-1];let ls='';try{const r=byId('chatread','ig_'+gu+'_'+(S.me?S.me.id:''));ls=r?r.at:'';}catch(e){}const unread=ms.filter(m=>m.byEmp!==me&&m.at>ls).length;const lt=last?((last.adm?'ადმინისტრატორი: ':'')+(last.text||'📷 ფოტო')):'ჯერ წერილი არ არის';rows.push({pin:true,type:'group',name:(typeof coName==='function'?coName():'G')+' — შიდა ჯგუფი',last:lt,at:last?last.at:'',unread,click:"S._chIntra=true;S._chCtrl=false;render()"});}}catch(e){}
    try{(chatMyRecvConvs?chatMyRecvConvs():[]).forEach(cv=>{const ch=byId('chats',cv.chatId);if(!ch)return;const isA=ch.status==='archived'||cv.status==='closed';if(!!archived!==!!isA)return;const ms=chatMsgsOf(ch.id,cv.id);const last=ms[ms.length-1]||{at:ch.at,text:ch.text};rows.push({type:'obj',name:chatSenderName(ch),last:(last.text||(last.pic?'📷 ფოტო':ch.text))||'📷 ფოტო',at:last.at||ch.at,unread:chatConvUnread(cv),click:`chatOpen('${ch.id}')`,locked:isA});});}catch(e){}
    try{(col.chats||[]).filter(ch=>ch.byEmp===me).forEach(ch=>{const isA=ch.status==='archived';if(!!archived!==!!isA)return;const ms=chatMsgsOf(ch.id);const last=ms[ms.length-1]||{at:ch.at,text:ch.text};const convs=chatConvsOf(ch.id);const nm=convs.map(cv=>chatUnitName(cv.unit)).join(', ')||chatShort(ch.text,24);rows.push({type:'obj',name:nm,last:(last.text||ch.text||'📷 ფოტო'),at:last.at||ch.at,unread:0,click:`chatOpen('${ch.id}')`,locked:isA});});}catch(e){}
    rows.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||(b.at||'').localeCompare(a.at||''));return rows;}
  function chatFreshList(){const arch=S._chTab==='arch';const q=(S._chQ||'').toLowerCase().trim();
    const rows=_chRows(arch).filter(r=>!q||((r.name+' '+r.last).toLowerCase().indexOf(q)>=0));
    const rowHtml=rows.map(r=>`<button class="chl-row ${r.unread?'unread':''}" onclick="${r.click}"><span class="chl-dot"></span>${_rowIcon(r)}<span class="chl-bd"><span class="chl-top"><b>${esc(r.name)}${r.pin?' <span class=\"chl-pin\">📌</span>':''}</b><span class="chl-rt"><span class="chl-tm">${chatWhen(r.at)}</span>${r.locked?'<span class="chl-lk">🔒</span>':''}<span class="chl-cv">›</span></span></span><span class="chl-last">${esc(chatShort(r.last,46))}</span></span></button>`).join('')||`<div class="chl-empty">${arch?'დასრულებული ჩატი არ არის':'ჩატი ჯერ არ არის'}</div>`;
    const search=`<div class="chl-srch"><span class="chl-si">${_svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}</span><input placeholder="ძიება ტექსტით ან ობიექტით" value="${esc(S._chQ||'')}" oninput="S._chQ=this.value;clearTimeout(S._chT);S._chT=setTimeout(render,200)"></div>`;
    if(arch){return `<div class="chl"><div class="chl-hd2"><button class="chx-back" onclick="S._chTab='all';render()">${_svg('<path d="m15 18-6-6 6-6"/>')}</button><h1>დასრულებული ჩატები</h1></div><div class="chx-lock">🔒 მხოლოდ დათვალიერება</div>${search}<div class="chl-list">${rowHtml}</div></div>`;}
    return `<div class="chl"><div class="chl-hd"><span class="chl-hic">${_svg('<path d="M20 11.5a8 8 0 0 1-8.5 8L4 21l1.5-4.5A8 8 0 1 1 20 11.5Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>')}</span><h1>ჩატი</h1></div>${search}${dlChatCard()}<div class="chl-tabs"><button class="on">${_svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>')}წაუკითხავი</button><button onclick="S._chTab='arch';render()">${_svg('<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-4.5"/>')}დასრულებული</button></div><div class="chl-list">${rowHtml}</div><button class="chl-new" onclick="chatNew()">${_svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>')}ახალი</button></div>`;
  }
  window.chatFreshList=chatFreshList;
  /* admin chat: confidential letters card at the top (directors only) */
  if(typeof chatList==='function'){const _cl=chatList;chatList=function(){const base=_cl.apply(this,arguments);let c='';try{c=dlChatCard()}catch(e){}return c?base.replace('<div class="ch-quick">',c+'<div class="ch-quick">'):base;};}
  /* route the chat view in the employee space */
  {const _cv=chatView;chatView=function(){if(S.workspace==='admin'&&S._chIntra&&!S._chNew&&!(S._chId&&byId('chats',S._chId))){try{return chatIntraView()}catch(e){}}if(S.workspace!=='admin'){try{if(S._chNew)return chatNewForm();if(S._chId&&byId('chats',S._chId))return chatConvScreen(S._chId);if(S._chIntra)return chatIntraView();let _sb='';try{_sb=sosBanner()}catch(e){}return _sb+chatFreshList();}catch(e){}}return _cv.apply(this,arguments);};try{if(typeof EXTRA_VIEWS!=='undefined')EXTRA_VIEWS.chat=chatView;}catch(e){}}
  {const _h=homeView;homeView=function(){const h=_h();if(S&&S.workspace==='admin')return h;let sb='';try{sb=sosBanner()}catch(e){}return sb?sb+h:h;};}
  /* fresh group bubbles: avatar + name above */
  if(typeof igBubble==='function'){const _ib=igBubble;window.igBubble=igBubble=function(m){if(S.workspace!=='admin'){const own=m.byEmp===S.emp.id;const by=byId('employees',m.byEmp)||{};const nm=m.adm?'ადმინისტრატორი':(empName(by)||'—');const tm=hhmm(m.at);const pic=m.pic?`<img class="igf-pic" src="${m.pic}" onclick="igZoom('${m.id||''}')" alt="ფოტო">`:'';
    if(own){const body=m.pic?`<div class="igf-bub me pic">${pic}</div><div class="igf-tm me">${tm} <span class="igf-ck">${igSeen(m)?'✓✓':'✓'}</span></div>`:`<div class="igf-bub me"><div class="igf-tx">${esc(m.text||'')}</div></div><div class="igf-tm me">${tm} <span class="igf-ck">${igSeen(m)?'✓✓':'✓'}</span></div>`;return `<div class="igf-row me"><div class="igf-main me"><div class="igf-nm me">თქვენ</div>${body}</div></div>`;}
    const col=(typeof igNameColor==='function'?igNameColor(m.byEmp,m.adm):'#7C3AED');const av=(typeof igFace==='function'?igFace(by,col,m.adm):`<span class="igf-av ${m.adm?'adm':''}">${m.adm?'👑':(nm[0]||'?')}</span>`);const inner=m.pic?`<div class="igf-bub them pic">${pic}</div><div class="igf-tm">${tm}</div>`:`<div class="igf-line"><div class="igf-bub them"><div class="igf-tx">${esc(m.text||'')}</div></div><span class="igf-tm">${tm}</span></div>`;return `<div class="igf-row them">${av}<div class="igf-main"><div class="igf-nm" style="color:${col}">${m.adm?officialName(by):esc(nm)}</div>${inner}</div></div>`;}return _ib.apply(this,arguments);};}
  /* fresh group header */
  if(typeof chatIntraView==='function'){const _iv=chatIntraView;window.chatIntraView=chatIntraView=function(){const html=_iv.apply(this,arguments);if(true){let unit='',members=[];try{unit=chatIgUnit();members=unit?igMembers(unit):[];}catch(e){}const head=`<div class="chx-head"><button class="chx-back" aria-label="ჩატის სიაში დაბრუნება" onclick="S._chIntra=false;window.__gmEmpOld=true;render()">${_svg('<path d="m15 18-6-6 6-6"/>')}</button><span class="chl-ic" style="background:#EDE9FE;color:#7C3AED;width:44px;height:44px;flex-basis:44px">${_svg(_PEOPLE)}</span><div class="chx-ht"><b>შიდა ჯგუფი</b><span class="igf-mem">${members.length} წევრი ›</span></div></div>`;return `<div class="igf">${head}${html}</div>`;}return html;};}
  document.head.insertAdjacentHTML('beforeend',`<style>
  .chl-hd{display:flex;align-items:center;gap:12px;margin:2px 0 16px}
  .chl-hic{width:52px;height:52px;flex:0 0 52px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(145deg,#a78bfa,#7c3aed);box-shadow:0 6px 16px rgba(124,58,237,.3)}
  .chl-hic svg{width:28px;height:28px;stroke:#fff}
  .chl-hd h1{flex:1;font-size:26px;font-weight:800;margin:0}
  .chl-sos{display:flex;align-items:center;gap:8px;background:#FEE2E2;color:#DC2626;border:0;border-radius:14px;padding:11px 15px;font-weight:700;font-size:14px;cursor:pointer;white-space:nowrap}
  .chl-sos b{background:#DC2626;color:#fff;border-radius:7px;padding:2px 7px;font-size:12px;font-weight:800}
  .chl-hd2{display:flex;align-items:center;gap:12px;margin:2px 0 16px}
  .chl-hd2 h1{font-size:24px;font-weight:800;margin:0}
  .chl-srch{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:13px 16px;margin-bottom:14px}
  .chl-si svg{width:20px;height:20px;stroke:var(--muted);display:block}
  .chl-srch input{flex:1;border:0;background:none;outline:none;font-size:15px;color:var(--fg);min-width:0}
  .chl-tabs{display:flex;gap:10px;margin-bottom:6px}
  .chl-tabs button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--line);border-radius:14px;padding:14px;font-size:15px;font-weight:700;background:var(--surface);color:var(--muted);cursor:pointer}
  .chl-tabs button svg{width:20px;height:20px}
  .chl-tabs button.on{background:var(--accent-soft);color:var(--accent);border-color:transparent}
  .chl-list{display:flex;flex-direction:column}
  .chl-row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);background:none;padding:15px 22px 15px 20px;cursor:pointer;position:relative}
  .chl-row:hover{background:var(--surface2)}
  .chl-row:last-child{border-bottom:0}
  .chl-dot{position:absolute;left:3px;top:50%;transform:translateY(-50%);width:9px;height:9px;border-radius:50%;background:transparent}
  .chl-row.unread .chl-dot{background:#2563EB}
  .chl-ic{flex:0 0 52px;width:52px;height:52px;border-radius:15px;display:grid;place-items:center}
  .chl-ic svg{width:26px;height:26px}
  .chl-bd{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
  .chl-top{display:flex;justify-content:space-between;gap:10px;align-items:center}
  .chl-top b{font-size:16.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;gap:5px}
  .chl-pin{font-size:13px}
  .chl-rt{display:flex;align-items:center;gap:7px;flex:0 0 auto;color:var(--muted)}
  .chl-tm{font-size:13px;white-space:nowrap}
  .chl-cv{font-size:22px;line-height:1;color:var(--muted)}
  .chl-last{font-size:14px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .chl-empty{padding:44px 12px;text-align:center;color:var(--muted)}
  .chl-new{position:fixed;right:20px;bottom:88px;display:flex;align-items:center;gap:8px;background:var(--accent-soft);color:var(--accent);border:0;border-radius:16px;padding:14px 20px;font-weight:700;font-size:15px;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.16);z-index:15}
  .chl-new svg{width:18px;height:18px}
  .igf .ig-head,.igf .ig-mem,.igf .ig-pick{display:none!important}
  .igf-mem{font-size:13px;color:var(--muted);font-weight:600}
  /* --- v102: შიდა ჯგუფის მიმოწერა (რეფერენსის მიხედვით) --- */
  .igf{display:flex;flex-direction:column;min-height:calc(100dvh - 118px);margin:-4px -2px 0}
  .igf>.chx-head{position:sticky;top:0;z-index:5}
  .igf .igf-thread{flex:1 1 auto;overflow-y:auto;display:flex;flex-direction:column;gap:13px;padding:10px 4px 14px;margin:0;min-height:40px}
  .igf-day{display:flex;justify-content:center;margin:2px 0}
  .igf-day span{background:var(--surface2);color:var(--muted);font-size:12.5px;font-weight:600;padding:5px 16px;border-radius:999px}
  .igf-row{display:flex;gap:9px;align-items:flex-start;max-width:86%}
  .igf-row.them{align-self:flex-start}
  .igf-row.me{align-self:flex-end;margin-left:auto}
  .igf-av{flex:0 0 38px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:16px;margin-top:19px;overflow:hidden;background:#EDE9FE;color:#7C3AED}
  .igf-av.adm{background:#FEF3C7;font-size:18px}
  .igf-av img{width:100%;height:100%;object-fit:cover}
  .igf-main{display:flex;flex-direction:column;min-width:0}
  .igf-main.me{align-items:flex-end;margin-left:auto}
  .igf-nm{font-weight:700;font-size:13.5px;margin:0 0 4px 5px}
  .igf-nm.me{color:#2563EB;margin:0 5px 4px 0}
  .igf-line{display:flex;align-items:flex-end;gap:8px}
  .igf-bub{border-radius:17px;padding:10px 14px;font-size:14.5px;line-height:1.42;word-break:break-word;max-width:100%}
  .igf-bub.them{background:var(--surface2);border-top-left-radius:6px;color:var(--fg)}
  .igf-bub.me{background:#DBEAFE;border-top-right-radius:6px;color:#0f172a}
  .igf-bub.pic{padding:0;background:none;overflow:hidden;border-radius:16px}
  .igf-tx{white-space:pre-wrap}
  .igf-pic{display:block;max-width:270px;width:100%;border-radius:16px;cursor:pointer}
  .igf-tm{font-size:11.5px;color:var(--muted);white-space:nowrap}
  .igf-row.them .igf-main>.igf-tm{margin:5px 0 0 5px}
  .igf-tm.me{margin:5px 2px 0 0}
  .igf-tm.in{display:block;text-align:right;margin-top:4px}
  .igf-tm.in.me{color:#1d4ed8;opacity:.8;font-weight:600}
  .igf-ck{color:#2563EB;font-weight:700}
  /* --- v113: მართვის ჩატის სტატუს-სექციები --- */
  .ch-sec{font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:.4px;margin:14px 2px 8px;padding-top:4px}
  .ch-sec:first-child{margin-top:4px}
  /* --- v113: „ოფიციალური" ნიშანი (მართვის სივრციდან მოქმედება) --- */
  .off-bdg{display:inline-flex;align-items:center;gap:3px;background:#FEF3C7;color:#92400E;font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;margin-left:5px;letter-spacing:.2px;vertical-align:middle;white-space:nowrap}
  .off-bdg::before{content:"🛡";font-size:9px}
  :root:not([data-theme="light"]) .off-bdg{background:rgba(217,119,6,.22);color:#FCD34D}
  :root[data-theme="dark"] .off-bdg{background:rgba(217,119,6,.22);color:#FCD34D}
  /* --- v105: პირად სივრცეში ზედა ზოლიდან გვერდის იკონა + „პირადი სივრცე" ამოღებულია --- */
  html .topbar .tb-sec-ic,html .topbar .tb-loc{display:none!important}
  /* --- v106: სექციაში ქვედა ნავიგაცია იმალება, მარჯვნივ „უკან" ღილაკი --- */
  html.ch-nonav .bottombar{display:none!important}
  html.ch-nonav .main{padding-bottom:0!important}
  /* v118: სექციაში ავატარი იმალება, რომ „უკან" კარგად ჩანდეს */
  html.ch-nonav .topbar .tb-av{display:none!important}
  /* --- v107: პირად სივრცეში ზედა ძებნა ამოღებულია, ზოლი ლოგიკურად დალაგებული --- */
  html.ch-fresh .topbar .tb-ic[aria-label="ფუნქციის ძიება"]{display:none!important}
  html .topbar .tb-mid{margin-left:auto;margin-right:0;gap:7px}
  html .topbar .tb-act{margin-left:7px!important;gap:7px}
  /* --- v109: ზარი/WhatsApp ანკერებად; იკონები ერთ რიგად მარჯვნივ --- */
  .tb-call,.tb-wa{text-decoration:none}
  html .topbar{gap:8px}
  /* --- v116/v117: ზედა პანელის ღილაკები — თეთრი მომრგვალებული ფილები (ორივე სივრცე) --- */
  html .topbar .btn.sm,
  html .topbar .tb-sos,
  html .topbar .tb-call,
  html .topbar .tb-wa,
  html .topbar .tb-chat,
  html .topbar .tb-act .tb-ic,
  html .topbar .tb-av{width:46px;height:46px;min-width:46px;min-height:46px;border-radius:14px;background:var(--surface);box-shadow:0 4px 11px rgba(90,70,160,.15);border:0;display:grid;place-items:center;flex:0 0 auto;padding:0;overflow:visible}
  html .topbar .btn.sm{font-size:21px;color:var(--fg);line-height:1;font-weight:700}
  html .topbar .tb-sos{background:#EF4444;color:#fff;box-shadow:0 5px 13px rgba(239,68,68,.42);font-size:12px;letter-spacing:.3px}
  html .topbar .tb-call{color:var(--accent)}
  html .topbar .tb-call svg{width:22px;height:22px;stroke:var(--accent)}
  html .topbar .tb-wa{color:#25D366}
  html .topbar .tb-wa svg{width:24px;height:24px;fill:#25D366}
  html .topbar .tb-chat{color:var(--accent)}
  html .topbar .tb-chat svg{width:23px;height:23px;stroke:var(--accent);fill:none}
  html .topbar .tb-act .tb-ic{color:var(--fg)}
  html .topbar .tb-act .tb-ic svg{width:23px;height:23px;stroke:var(--fg)}
  html .topbar .tb-av{color:var(--accent);font-weight:800;font-size:15px}
  html .topbar .tb-act .tb-ic .badge{background:var(--accent);top:5px;right:5px}
  @media (max-width:430px){html .topbar{gap:6px}html .topbar .btn.sm,html .topbar .tb-sos,html .topbar .tb-call,html .topbar .tb-wa,html .topbar .tb-chat,html .topbar .tb-act .tb-ic,html .topbar .tb-av{width:42px;height:42px;min-width:42px;min-height:42px;border-radius:12px}}
  @media (max-width:360px){html .topbar .btn.sm,html .topbar .tb-sos,html .topbar .tb-call,html .topbar .tb-wa,html .topbar .tb-chat,html .topbar .tb-act .tb-ic,html .topbar .tb-av{width:38px;height:38px;min-width:38px;min-height:38px;border-radius:10px}}
  .tb-back{margin-left:3px;display:inline-flex;align-items:center;gap:3px;background:var(--accent-soft);color:var(--accent);border:0;border-radius:12px;padding:8px 10px 8px 8px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap;flex:0 0 auto}
  @media (max-width:430px){html .topbar{gap:5px}}
  .tb-back svg{width:18px;height:18px}
  .tb-back:hover{background:var(--accent);color:#fff}
  .tb-back:active{transform:scale(.96)}
  @media (max-width:380px){.tb-back span{display:none}.tb-back{padding:8px 10px}}
  .igf-compose{flex:0 0 auto;position:sticky;bottom:0;background:var(--surface);border-top:1px solid var(--line);padding:10px 8px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -6px 18px rgba(0,0,0,.05)}
  .igf-compose .ch-ph{margin:0 0 8px}
  .igf-compose .ch-ph .ch-addph{display:none}
  .igf-compose .ch-ph:not(:has(.ch-pt)){display:none}
  .igf-crow{display:flex;align-items:flex-end;gap:9px}
  .igf-cam{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:60px;height:56px;border-radius:15px;background:var(--accent-soft);color:var(--accent);cursor:pointer;user-select:none}
  .igf-cam svg{width:22px;height:22px}
  .igf-cam span{font-size:11px;font-weight:700}
  .igf-cam:active{transform:scale(.95)}
  .igf-cin{flex:1 1 auto;min-width:0;border:1px solid var(--line);border-radius:22px;padding:14px 18px;min-height:52px;max-height:160px;height:52px;line-height:1.35;resize:none;overflow-y:auto;background:var(--surface2);font:inherit;font-size:15px;color:var(--fg);outline:none;box-sizing:border-box}
  .igf-cin:focus{border-color:var(--accent);background:var(--surface)}
  /* --- v103: წერის დროს ქვედა ნავიგაცია იმალება, ტექსტი სრულად ჩანს --- */
  html.ch-inchat:not(.employee-persistent-nav) .bottombar{display:none!important}
  html.ch-inchat:not(.employee-persistent-nav) .main{padding-bottom:0!important}
  html.ch-inchat .chl-new{bottom:20px}
  .ch-inchat .igf,.ch-inchat .scx-screen{min-height:calc(100dvh - 74px)}
  .igf-send{flex:0 0 auto;display:inline-flex;align-items:center;gap:7px;background:#2563EB;color:#fff;border:0;border-radius:16px;padding:0 20px;height:56px;font-weight:700;font-size:15px;cursor:pointer}
  .igf-send svg{width:20px;height:20px}
  .igf-send:hover{background:#1d4ed8}
  .igf-send:active{transform:scale(.97)}
  @media (max-width:600px){.chl-hd h1{font-size:23px}.chl-new{bottom:84px}.igf-send{padding:0 15px}.igf-cam{width:54px}}
  /* Desktop (mouse): the chat was built mobile-first; keep it a readable centred column
     instead of a full-width, full-viewport-height stretch. */
  @media (hover:hover) and (pointer:fine){
    .scx-screen{min-height:auto!important;margin:0!important}
    .scx-scroll{max-width:760px;margin:0 auto;width:100%;padding-left:0;padding-right:0}
    .scx-thread,.scx-panel{max-width:760px;margin-left:auto;margin-right:auto}
    .scx-rmsg{max-width:66%}
    .chat-msg,.ch-bub,.igf-msg{max-width:66%}
    .igf-compose{max-width:760px;margin:0 auto;left:0;right:0}
    .scx-chips{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
    .scx-addm .scx-addlist{max-height:420px}
  }
  </style>`);
})();
