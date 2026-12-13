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
</style>
