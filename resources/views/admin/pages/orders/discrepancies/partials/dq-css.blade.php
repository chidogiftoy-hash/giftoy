<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
<style>
/* 2026-12-13: უზუსტობები — სია და შეკვეთა (ტელეფონზე პირველ რიგში) */
.dq{max-width:760px;margin:0 auto;padding:4px 0 120px;color:#14121f;font-size:15px}
.dq *{box-sizing:border-box}
.dq a{text-decoration:none;color:inherit}
.dq-top{display:flex;align-items:center;gap:10px;padding:10px 2px 8px}
.dq-h1{font-size:24px;font-weight:800;margin:0;flex:1;color:#14121f}
.dq-back{width:44px;height:44px;flex:none;border-radius:12px;background:#fff;border:1px solid #e6e1f0;display:grid;place-items:center;font-size:22px;color:#6d4fd1!important}
.dq-fbtn{min-height:44px;padding:0 14px;border-radius:12px;background:#fff;border:1px solid #e6e1f0;display:flex;align-items:center;gap:6px;font:inherit;font-size:15px;font-weight:600;color:#4b4366;cursor:pointer}
.dq-fbtn i{font-style:normal;min-width:20px;height:20px;border-radius:10px;background:#6d4fd1;color:#fff;font-size:12px;display:grid;place-items:center}
.dq-search{margin:4px 0 10px;min-height:48px;border-radius:14px;background:#fff;border:1px solid #e6e1f0;display:flex;align-items:center;gap:8px;padding:0 14px;color:#8a8597}
.dq-search input{flex:1;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:#14121f;min-height:44px;min-width:0}
.dq-search:focus-within{border-color:#6d4fd1;box-shadow:0 0 0 3px rgba(109,79,209,.15)}
.dq-seg{display:flex;gap:6px;padding:0 0 12px;flex-wrap:wrap}
.dq-chip{min-height:40px;padding:0 14px;border-radius:20px;background:#fff;border:1px solid #e6e1f0;display:inline-flex;align-items:center;gap:6px;font-size:15px;font-weight:600;color:#4b4366;cursor:pointer;margin:0}
.dq-chip b{font-weight:800}
.dq-chip.on{background:#14121f;border-color:#14121f;color:#fff!important}
.dq-chip input{position:absolute;opacity:0;width:1px;height:1px}
.dq-chip:focus-within{outline:3px solid rgba(109,79,209,.4);outline-offset:2px}
.dq-list{display:flex;flex-direction:column;gap:10px}
.dq-oc{display:block;background:#fff;border:1px solid #ebe6f3;border-radius:18px;padding:14px 14px 12px}
.dq-oc:hover,.dq-oc:focus-visible{border-color:#b9a8ef}
.dq-oc .r1{display:flex;justify-content:space-between;align-items:center;gap:8px}
.dq-oc .no{font-size:17px;font-weight:800}
.dq-oc .tm{font-size:13px;color:#6f6987;white-space:nowrap}
.dq-oc .route{margin-top:6px;font-size:14px;color:#4b4366;display:flex;align-items:center;gap:6px;min-width:0}
.dq-oc .route span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dq-oc .nums,.dq .nums{margin-top:10px;display:flex;gap:6px;align-items:center}
.dq .pill{min-height:28px;padding:0 10px;border-radius:14px;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.dq .mi{background:#fdecec;color:#b71c1c}.dq .pl{background:#e8f5ec;color:#1f6b2a}
.dq .nw{background:#fff3e0;color:#8f4b00}.dq .dn{background:#eef0ff;color:#3c46b0}.dq .rs{background:#eeeeee;color:#555}
.dq .grow{flex:1}.dq .arrow{color:#9d8be0;font-size:22px}
.dq-empty{padding:40px 10px;text-align:center;color:#6f6987;background:#fff;border-radius:18px;border:1px dashed #d9d2ee}
.dq-toast{margin:0 0 12px;padding:14px 16px;border-radius:16px;background:#14121f;color:#fff;font-weight:600;display:flex;gap:10px;align-items:center}
.dq-toast span{color:#7ee2a0;font-size:18px}
.dq-pages{margin-top:14px;display:flex;justify-content:center}
.dq-sheet-wrap{position:fixed;inset:0;z-index:100000}
.dq-sheet-wrap[hidden]{display:none}
.dq-dim{position:absolute;inset:0;background:rgba(20,16,40,.38)}
.dq-sheet{position:absolute;left:0;right:0;bottom:0;max-width:760px;margin:0 auto;max-height:92vh;overflow:auto;background:#fff;border-radius:28px 28px 0 0;padding:10px 18px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(30,20,60,.18);color:#14121f;font-size:15px}
.dq-sheet .hd{width:44px;height:5px;border-radius:3px;background:#cfc6ef;margin:0 auto 12px}
.dq-sheet .st{font-size:21px;font-weight:800;margin:0}
.dq-sheet .sub{font-size:14px;color:#5a5470;margin-top:4px}
.dq-sheet .lab{display:block;font-size:13px;font-weight:700;color:#6f6987;margin:14px 0 6px}
.dq-field{width:100%;min-height:46px;border-radius:12px;border:1px solid #e6e1f0;background:#fff;padding:0 12px;font:inherit;font-size:16px;color:#14121f}
.dq-dates{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.dq-dates label{font-size:13px;font-weight:700;color:#6f6987;display:flex;flex-direction:column;gap:4px}
.dq-row{display:flex;gap:8px;margin-top:16px}
.dq-btn{min-height:50px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:15px;font-weight:800;padding:0 14px;border:0;cursor:pointer;flex:1;text-align:center}
.dq-btn.b1{background:#6d4fd1!important;color:#fff!important}
.dq-btn.b2{background:#fff!important;border:1.5px solid #d9d2ee;color:#14121f!important}
.dq-btn.red{background:#c62828;color:#fff}
/* ჩაკეთილი: იგივე ფერი, ფერმკრთალად (ღია ფონს თემის სკრიპტი ჩაკეტავდა) */
.dq-btn:disabled,.dq-btn.off{opacity:.42;cursor:not-allowed}
.dq-btn:focus-visible,.dq-fbtn:focus-visible,.dq-back:focus-visible{outline:3px solid rgba(109,79,209,.5);outline-offset:2px}
/* შეკვეთა */
.dq-sub{font-size:13px;color:#5a5470}
.dq-steps{display:flex;align-items:center;gap:6px;margin:4px 0 12px;padding:10px 12px;background:#fff;border:1px solid #ebe6f3;border-radius:14px;font-size:14px;font-weight:700;color:#6f6987;list-style:none}
.dq-steps li{display:flex;align-items:center;gap:6px;white-space:nowrap}
.dq-steps .n{width:24px;height:24px;border-radius:12px;border:1.5px solid #cfc6ef;display:grid;place-items:center;font-size:12px}
.dq-steps .ok{color:#1f6b2a}.dq-steps .ok .n{background:#2e7d32;border-color:#2e7d32;color:#fff}
.dq-steps .cur{color:#14121f}.dq-steps .cur .n{background:#6d4fd1;border-color:#6d4fd1;color:#fff}
.dq-steps .ar{color:#cfc6ef;flex:1;text-align:center}
.dq-sec{padding:6px 4px;font-size:14px;font-weight:700}
.dq-ln{width:100%;display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:center;background:#fff;border:1px solid #ebe6f3;border-radius:16px;padding:10px 12px;text-align:left;font:inherit;color:#14121f;cursor:pointer}
.dq-ln:hover,.dq-ln:focus-visible{border-color:#b9a8ef}
.dq-ln.closed{opacity:.6}
.dq-ln img,.dq-ln .ph{width:52px;height:52px;border-radius:12px;object-fit:contain;background:#f1eef7}
.dq-ln .lt{font-size:15px;font-weight:700;line-height:1.25}
.dq-ln .lb{font-size:12px;color:#6f6987;margin-top:2px;word-break:break-all}
.dq-ln .lq{font-size:13px;color:#4b4366;margin-top:4px}
.dq-ln .cam{font-size:12px;color:#5a3fc0;margin-top:3px;font-weight:600}
.dq-ln .df{min-width:52px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:18px;font-weight:800;padding:0 6px}
.dq-ln .df.m{background:#fdecec;color:#b71c1c}.dq-ln .df.p{background:#e8f5ec;color:#1f6b2a}.dq-ln .df.z{background:#f1eef7;color:#4b4366}
.dq-bar{position:fixed;left:0;right:0;bottom:0;z-index:1040;background:#fff;border-top:1px solid #ebe6f3;padding:10px 16px calc(14px + env(safe-area-inset-bottom))}
.dq-bar .in{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:6px}
.dq-bar .msg{font-size:13px;text-align:center;color:#5a5470;font-weight:600}
.dq-bar .msg.ok{color:#1f6b2a}.dq-bar .msg.warn{color:#8f4b00}
.dq-line-sheet #issueStatusForm{display:none}
.dq-line-sheet .issue-detail-product{margin-top:4px}
/* შეკვეთის გვერდი: ყველაფერი ერთ გვერდზე */
.dq.dq-wide{max-width:1400px;padding-bottom:210px}
.dq-ohead{flex-wrap:wrap}
.dq-ohead .dq-steps{order:3;width:100%;margin:4px 0 0}
.dq-sec{margin:12px 0 6px}
.dq-sec.g-mi{color:#b71c1c}.dq-sec.g-pl{color:#1f6b2a}.dq-sec.g-zr{color:#4b4366}.dq-sec.g-cl{color:#6f6987}
.dq-colh{display:none}
.dq-line{background:#fff;border:1px solid #ebe6f3;border-radius:18px;padding:12px;margin-bottom:10px;display:flex;flex-direction:column;gap:8px}
.dq-line.closed{opacity:.7}
.dq-line .c-prod{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center}
.dq-line .pimg{width:44px;height:44px;border-radius:12px;object-fit:contain;background:#f1eef7;display:block}
.dq-line .nm{font-size:15px;font-weight:800;line-height:1.3;overflow-wrap:anywhere}
.dq-line .bc{font-size:12px;color:#6f6987;word-break:break-all}
.dq-line .dd{min-width:56px;height:42px;border-radius:12px;display:grid;place-items:center;font-size:19px;font-weight:800;padding:0 6px}
.dq-line .dd.m{background:#fdecec;color:#b71c1c}.dq-line .dd.p{background:#e8f5ec;color:#1f6b2a}.dq-line .dd.z{background:#f1eef7;color:#4b4366}
.dq-line .only-d{display:none}
.dq-line .c-qty{display:flex;align-items:center;gap:8px;font-size:13px;color:#4b4366}
.dq-line .c-qty b{color:#14121f;font-size:15px}
.dq-line .ed{margin-left:auto;min-height:36px;font:inherit;font-size:13px;font-weight:700;color:#5a3fc0;background:#fff;border:1.5px solid #d9d2ee;border-radius:10px;padding:4px 10px;cursor:pointer}
.dq-line .qbox{padding:12px;border-radius:14px;border:2px solid #6d4fd1;background:#f8f6ff}
.dq-line .qbox[hidden]{display:none}
.dq-line .ql{font-size:13px;font-weight:700;color:#4b4366;margin-bottom:8px;display:block}
.dq-line .stp{display:flex;gap:8px}
.dq-line .stp button{width:52px;height:48px;border-radius:12px;border:1.5px solid #d9d2ee;background:#fff;font-size:22px;font-weight:700;cursor:pointer}
.dq-line .stp input{flex:1;min-width:0;height:48px;border-radius:12px;border:1.5px solid #d9d2ee;text-align:center;font:inherit;font-size:20px;font-weight:800}
.dq-line .qn{font-size:12px;color:#8f4b00;margin-top:6px}
.dq-line .c-who{display:grid;grid-template-columns:minmax(0,1fr) 14px minmax(0,1fr);gap:4px;font-size:12.5px;color:#4b4366;line-height:1.5;background:#faf8fd;border-radius:12px;padding:8px 10px}
.dq-line .c-who b{display:block;color:#14121f;font-size:13px}
.dq-line .c-who .ar{color:#9d8be0;padding-top:8px;text-align:center}
.dq-line .sm{font-size:11.5px;color:#5a5470;margin-top:2px}
.dq-line .tt{display:flex;gap:4px;flex-wrap:wrap;margin-top:4px}
.dq-line .tt span{font-size:11px;font-weight:700;padding:1px 6px;border-radius:7px;background:#fdecec;color:#b71c1c;white-space:nowrap}
.dq-line .tt span.ok{background:#e8f5ec;color:#1f6b2a}
.dq-line .c-pics{display:flex;gap:6px;flex-wrap:wrap}
.dq-line .c-pics:has(.np){display:none}
.dq-line .pic{width:72px;height:72px;padding:0;border:0;border-radius:12px;overflow:hidden;background:#f1eef7;cursor:zoom-in}
.dq-line .pic img{width:100%;height:100%;object-fit:cover;display:block}
.dq-line .np{font-size:12px;color:#6f6987}
.dq-line .cms{display:flex;flex-direction:column;gap:6px}
.dq-line .cms:empty{display:none}
.dq-line .bub{max-width:92%;padding:6px 10px;border-radius:12px;background:#f1eef7;font-size:13.5px;line-height:1.4;align-self:flex-start;overflow-wrap:anywhere}
.dq-line .bub small{display:block;font-size:11px;color:#5a5470;font-weight:600}
.dq-line .bub.me{align-self:flex-end;background:#ece6ff}
.dq-line .ci{display:flex;gap:6px;margin-top:6px}
.dq-line .ci input{flex:1;min-width:0;height:42px;border-radius:12px;border:1px solid #e6e1f0;padding:0 12px;font:inherit;font-size:16px}
.dq-line .ci button{width:42px;height:42px;border-radius:12px;border:0;background:#6d4fd1!important;color:#fff;font-size:16px;cursor:pointer}
.dq-side{position:fixed;left:0;right:0;bottom:0;z-index:1040;background:#fff;border-top:1px solid #ebe6f3;padding:10px 16px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px}
.dq-side .only-d{display:none}
.dq-side .msg{font-size:13px;text-align:center;color:#5a5470;font-weight:600}
.dq-side .msg.ok{color:#1f6b2a}.dq-side .msg.warn{color:#8f4b00}
.dq-side .xl{display:flex;gap:8px}
.dq-side .xl:empty{display:none}
.dq-side .dq-btn{flex:1 0 auto}
.dq-viewer{position:fixed;inset:0;z-index:100001;background:rgba(10,8,20,.92);display:flex;align-items:center;justify-content:center}
.dq-viewer[hidden]{display:none}
.dq-viewer img{max-width:94vw;max-height:86vh;object-fit:contain;border-radius:8px}
.dq-viewer button{position:absolute;width:48px;height:48px;border-radius:24px;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:26px;cursor:pointer}
.dq-viewer .vx{top:16px;right:16px}.dq-viewer .vp{left:12px;top:50%}.dq-viewer .vn{right:12px;top:50%}
.dq-viewer button[hidden]{display:none}
.dq-viewer .vc{position:absolute;bottom:20px;color:#fff;font-size:14px}
@media (min-width:1100px){
.dq.dq-wide{padding-bottom:40px}
.dq-ohead{flex-wrap:nowrap}
.dq-ohead .dq-steps{order:0;width:auto;margin:0}
.dq-layout{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}
.dq-colh{display:grid;grid-template-columns:200px 118px 210px 156px minmax(0,1fr);gap:16px;padding:0 17px;font-size:12px;font-weight:700;color:#6f6987;margin-top:4px}
.dq-line{display:grid;grid-template-columns:200px 118px 210px 156px minmax(0,1fr);gap:16px;align-items:start;padding:14px 16px}
.dq-line .c-prod{grid-template-columns:44px minmax(0,1fr)}
.dq-line .only-m{display:none}
.dq-line .only-d{display:grid}
.dq-line .c-qty{flex-direction:column;align-items:stretch;text-align:center;gap:6px}
.dq-line .ed{margin-left:0}
.dq-line .qbox{grid-column:1/-1}
.dq-line .c-pics{display:grid;grid-template-columns:repeat(2,72px);align-content:start}
.dq-line .c-pics:has(.np){display:block}
.dq-side{position:sticky;top:90px;left:auto;right:auto;bottom:auto;border:1px solid #ebe6f3;border-radius:18px;padding:18px;gap:10px}
.dq-side .only-d{display:flex}
.dq-side .st{font-size:16px;font-weight:800}
.dq-side .kv{justify-content:space-between;font-size:14px;color:#4b4366}
.dq-side .xl{flex-direction:column}
}
/* სია: კომპიუტერზე ცხრილი და ფილტრი ზოლზე */
.dq-fbar{display:none}
.dq-oc .dash{display:none}
.dq-oc .c-mi:has(.dash),.dq-oc .c-pl:has(.dash){display:none}
.dq-thead{display:none}
@media (min-width:1000px){
.dq.dq-listw{max-width:1400px}
.dq-listw .dq-fbtn{display:none}
.dq-listw .dq-search{display:none}
.dq-fbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:4px 0 12px}
.dq-fbar .dq-search{display:flex;flex:1;min-width:280px;margin:0}
.dq-fbar select,.dq-fbar input[type=date]{min-height:48px;border-radius:14px;border:1px solid #e6e1f0;background:#fff;padding:0 12px;font:inherit;font-size:15px;color:#14121f;max-width:240px}
.dq-fbar .dq-seg{padding:0}
.dq-fbar .dq-btn{flex:none;min-height:48px}
.dq-listw .dq-list{gap:0;background:#fff;border:1px solid #ebe6f3;border-radius:18px;overflow:hidden}
.dq-thead{display:grid;grid-template-columns:150px minmax(0,1fr) 100px 100px 150px 130px 24px;gap:12px;padding:10px 18px;background:#faf8fd;font-size:12px;font-weight:700;color:#6f6987}
.dq-listw .dq-oc{display:grid;grid-template-columns:150px minmax(0,1fr) 100px 100px 150px 130px 24px;gap:12px;align-items:center;border:0;border-top:1px solid #f1eef7;border-radius:0;padding:12px 18px}
.dq-listw .dq-oc .r1,.dq-listw .dq-oc .nums{display:contents}
.dq-listw .dq-oc .no{grid-column:1;grid-row:1}
.dq-listw .dq-oc .route{grid-column:2;grid-row:1;margin:0}
.dq-listw .dq-oc .c-mi{grid-column:3;grid-row:1}
.dq-listw .dq-oc .c-pl{grid-column:4;grid-row:1}
.dq-listw .dq-oc .c-st{grid-column:5;grid-row:1}
.dq-listw .dq-oc .tm{grid-column:6;grid-row:1}
.dq-listw .dq-oc .arrow{grid-column:7;grid-row:1}
.dq-listw .dq-oc .grow{display:none}
.dq-listw .dq-oc .dash{display:inline;color:#8a8597}
.dq-listw .dq-oc .c-mi:has(.dash),.dq-listw .dq-oc .c-pl:has(.dash){display:block}
.dq-listw .dq-empty{border:0;border-radius:0}
}
</style>
