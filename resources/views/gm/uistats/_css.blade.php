<style>
.gus{--ac:#6d4fd1;--soft:#efeaf9;--line:#eae2ec;--mut:#77708a;font-family:inherit;color:#1f1b2d;max-width:1200px}
.gus h1{font-size:24px;font-weight:800;margin:0}
.gus .sub{font-size:13px;color:var(--mut)}
.gus .bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}
.gus .chip{border:1px solid var(--line);background:#fff;color:#1f1b2d;border-radius:12px;padding:7px 12px;font-size:13px;text-decoration:none;white-space:nowrap}
.gus .chip.on{border-color:var(--ac);background:var(--soft);color:var(--ac);font-weight:700}
.gus .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:12px 0}
.gus .kpi{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px}
.gus .kpi .l{font-size:12.5px;color:var(--mut)} .gus .kpi .v{font-size:26px;font-weight:800;margin-top:2px} .gus .kpi .s{font-size:12px;color:var(--mut)}
.gus .box{background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden}
.gus table{width:100%;border-collapse:collapse;font-size:13.5px}
.gus th{font-size:12px;color:var(--mut);font-weight:700;text-align:left;padding:10px 12px}
.gus td{padding:9px 12px;border-top:1px solid #f1edf4;vertical-align:middle}
.gus td.n,.gus th.n{text-align:right}
.gus tr.dead td{background:#fff9f8}
.gus a.lk{color:#1f1b2d;text-decoration:none;font-weight:600} .gus a.lk:hover{color:var(--ac)}
.gus .pill{font-size:12px;font-weight:700;border-radius:20px;padding:3px 10px;white-space:nowrap;display:inline-block}
.gus .p-act{background:#e7f7ec;color:#166534}.gus .p-low{background:#fff4dc;color:#92400e}.gus .p-dead{background:#fdecec;color:#b91c1c}
.gus .ar{font-size:11.5px;color:var(--mut)}
.gus .note{font-size:12.5px;color:var(--mut);margin-top:10px}
.gus .grid2{display:grid;grid-template-columns:2fr 1fr;gap:12px;margin:12px 0}
.gus .grid2b{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.gus .card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px}
.gus .hb{display:flex;align-items:center;gap:10px;font-size:13px;margin:6px 0}.gus .hb .t{flex:1;background:#f1edf4;border-radius:6px;height:12px}.gus .hb .f{background:var(--ac);height:12px;border-radius:6px}
.gus .q{display:flex;gap:10px;margin-top:10px}.gus .q div{flex:1;border-radius:14px;padding:12px 14px}.gus .q b{font-size:24px;display:block}
.gus .chartx{overflow-x:auto}
@media(max-width:800px){.gus .grid2,.gus .grid2b{grid-template-columns:1fr}.gus .hide-m{display:none}}
</style>
