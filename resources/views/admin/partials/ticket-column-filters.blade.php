<style>
.ticket-funnel{border:0;background:transparent;color:#8793a6;padding:5px;margin-left:5px;border-radius:6px;cursor:pointer;vertical-align:middle}.ticket-funnel.active{background:#e6f1ff;color:#0877e5}.ticket-filter-pop{position:fixed;z-index:10000;width:285px;max-width:calc(100vw - 20px);padding:17px;background:white;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 15px 45px #17203330}.ticket-filter-pop .select2-container{width:100%!important}.ticket-filter-pop .select2-dropdown{z-index:10001}.ticket-filter-pop label{display:block;font-size:12px;margin:8px 0 5px}.ticket-filter-pop .form-control{width:100%}.ticket-filter-actions{display:flex;gap:8px;margin-top:14px}.ticket-filter-title{font-weight:bold;color:#263246;margin-bottom:12px}.ticket-filter-summary{display:flex;gap:10px;align-items:center;margin:10px 0;color:#667085;font-size:12px}
</style>
<script>
window.installTicketFunnels = function (api, options) {
    const node = api.table().node();
    if (node.dataset.funnelsReady) return;
    node.dataset.funnelsReady = '1';
    const settings = api.settings()[0];
    let popup = null, opener = null;
    const buttons = [];
    const selectedLabels = {};
    const summary = document.createElement('div');
    summary.className = 'ticket-filter-summary';
    const count = document.createElement('span');
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'btn btn-sm btn-outline-secondary'; reset.textContent = 'სვეტების ფილტრების გასუფთავება';
    summary.append(count, reset); api.table().container().prepend(summary);
    function close(restore) { if (popup) { $(popup).find('select.select2-hidden-accessible').select2('destroy'); popup.remove(); } popup = null; if(opener) {opener.setAttribute('aria-expanded','false'); if(restore) opener.focus();} }
    function update() {
        let active = 0;
        buttons.forEach(({button,index}) => {const on = !!api.column(index).search(); button.classList.toggle('active',on); if(on) active++;});
        count.textContent = active ? 'აქტიური სვეტის ფილტრი: '+active : 'ძაბრზე დაჭერით გაფილტრეთ სვეტი';
        reset.hidden = !active;
    }
    reset.onclick = function () {close(); buttons.forEach(({index}) => api.column(index).search('')); api.draw(); update();};
    api.columns().every(function(index) {
        const column = this, config = settings.aoColumns[index];
        if (!column.visible() || config.bSearchable === false || config.mData === 'action') return;
        const header = column.header();
        const title = header.textContent.trim();
        const button = document.createElement('button'); button.type='button'; button.className='ticket-funnel';
        button.setAttribute('aria-label',title+' — ფილტრი');button.setAttribute('aria-expanded','false');button.setAttribute('aria-haspopup','dialog');
        button.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 4h18l-7 8v7l-4 2v-9z"/></svg>';
        header.appendChild(button);buttons.push({button,index});
        button.addEventListener('click',function(event){
            event.preventDefault();event.stopPropagation();
            if(popup && opener===button){close(true);return;} close();opener=button;button.setAttribute('aria-expanded','true');
            popup=document.createElement('form');popup.className='ticket-filter-pop';popup.setAttribute('role','dialog');popup.setAttribute('aria-label',title+' — ფილტრი');
            const heading=document.createElement('div');heading.className='ticket-filter-title';heading.textContent=title;popup.appendChild(heading);
            const date = /date|created_at/.test(String(config.mData));
            const status = /status/.test(String(config.mData));
            let input,from,to;
            function field(label,type){const wrap=document.createElement('label');wrap.textContent=label;const el=document.createElement('input');el.type=type;el.className='form-control form-control-sm';wrap.appendChild(el);popup.appendChild(wrap);return el;}
            if(date){from=field('თარიღიდან','date');to=field('თარიღამდე','date');const values=column.search().replace(/^range:/,'').split('|');if(column.search().startsWith('range:')){from.value=values[0]||'';to.value=values[1]||'';}}
            else if(status){input=document.createElement('select');input.className='form-control form-control-sm';input.setAttribute('aria-label',title);const labels={'':'ყველა','pending':'მიმდინარე','preparing':'მუშავდება','done':'შესრულებული','completed':'დასრულებული','show_user':'შენიშვნა','cancel':'გაუქმებული'};Object.entries(labels).forEach(([value,text])=>input.add(new Option(text,value)));input.value=column.search();popup.appendChild(input);}
            else if(options){input=document.createElement('select');input.className='form-control form-control-sm';input.setAttribute('aria-label',title);input.add(new Option('',''));if(column.search())input.add(new Option(selectedLabels[index]||column.search(),column.search(),true,true));popup.appendChild(input);}
            else {input=field('ძიება','search');input.value=column.search();input.placeholder='ჩაწერეთ საძიებო ტექსტი…';}
            const actions=document.createElement('div');actions.className='ticket-filter-actions';
            const apply=document.createElement('button');apply.type='submit';apply.className='btn btn-primary btn-sm';apply.textContent='ძებნა';
            const clear=document.createElement('button');clear.type='button';clear.className='btn btn-light btn-sm';clear.textContent='გასუფთავება';
            actions.append(apply,clear);popup.appendChild(actions);document.body.appendChild(popup);
            const rect=button.getBoundingClientRect();popup.style.left=Math.max(10,Math.min(rect.left,innerWidth-popup.offsetWidth-10))+'px';popup.style.top=Math.max(10,Math.min(rect.bottom+8,innerHeight-popup.offsetHeight-10))+'px';
            clear.onclick=()=>{column.search('').draw();update();close(true);};
            popup.onsubmit=function(e){e.preventDefault();if(date&&from.value&&to.value&&from.value>to.value){to.setCustomValidity('ბოლო თარიღი საწყისზე ადრეა');to.reportValidity();to.oninput=()=>to.setCustomValidity('');return;}if(input && input.tagName==='SELECT')selectedLabels[index]=input.options[input.selectedIndex]?.text||'';const value=date?((from.value||to.value)?'range:'+from.value+'|'+to.value:''):input.value.trim();column.search(value,false,false).draw();update();close(true);};
            if(input && input.tagName==='SELECT' && options){
                const setup={width:'100%',dropdownParent:$(popup),placeholder:'აირჩიეთ ან მოძებნეთ…',allowClear:true,minimumResultsForSearch:0,language:{searching:()=> 'იძებნება…',noResults:()=> 'შედეგი ვერ მოიძებნა',errorLoading:()=> 'ჩატვირთვა ვერ მოხერხდა',loadingMore:()=> 'იტვირთება…'}};
                if(!status)setup.ajax={url:options.url,type:options.method||'POST',dataType:'json',delay:250,data:function(params){return {_token:options.token,funnel_options:1,field:config.mData,q:params.term||'',page:params.page||1};},processResults:data=>data};
                $(input).select2(setup).select2('open');
            }else (input||from).focus();
        });
        button.addEventListener('keydown',e=>e.stopPropagation());
    });
    const outside=e=>{if(popup&&!popup.contains(e.target)&&!opener.contains(e.target))close();};
    const escape=e=>{if(e.key==='Escape')close(true);};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
    const reposition=e=>{if(popup && e && e.target instanceof Node && popup.contains(e.target))return;close();};window.addEventListener('resize',reposition);window.addEventListener('scroll',reposition,true);
    api.on('destroy',()=>{close();summary.remove();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);window.removeEventListener('resize',reposition);window.removeEventListener('scroll',reposition,true);});
    update();
};
</script>
