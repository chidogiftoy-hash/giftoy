<style>
/* 2026-12-25 (Claude): აგროვების სტატისტიკა. ყველა კლასი gp- თავსართით, რომ თემის სტილებს არ შეეჯახოს. */
.gps{--ink:#1f1b2d;--mut:#77708a;--line:#eae2ec;--track:#efeaf5;--fast:#6d4fd1;--slow:#c2610c;--slowbg:#f8e6d5;--btw:#cfc7dd;color:var(--ink);max-width:1180px;font-variant-numeric:tabular-nums;font-size:14px;line-height:1.35}
.gps *{box-sizing:border-box}
.gps a{color:inherit;text-decoration:none}
.gps h1{font-size:22px;font-weight:700;margin:0;color:var(--ink)}
.gps h2{font-size:15px;font-weight:600;margin:0 0 10px;color:var(--ink)}
.gp-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px}
.gp-back{font-size:13px;color:var(--mut);display:inline-block;margin-bottom:4px}
.gp-sub{font-size:12.5px;color:var(--mut)}
.gp-sel{font-size:13px;font-weight:500;border:1px solid var(--line);border-radius:10px;padding:7px 10px;background:#fff;color:var(--ink);max-width:100%}
.gp-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.gp-chip{font-size:13px;padding:6px 12px;border-radius:999px;background:#fff;border:1px solid var(--line);color:var(--ink);white-space:nowrap}
.gp-chip.on{background:var(--ink);border-color:var(--ink);color:#fff!important;font-weight:600}
.gp-panel{background:#fff;border:1px solid var(--line);border-radius:14px;margin-top:12px}
.gp-kpi{display:grid;grid-template-columns:repeat(4,1fr)}
.gp-kpi div{padding:12px 4px 11px;text-align:center;border-left:1px solid var(--line)}
.gp-kpi div:first-child{border-left:0}
.gp-kpi b{display:block;font-size:19px;font-weight:700}
.gp-kpi span{font-size:11.5px;color:var(--mut)}
.gp-leg{padding:11px 14px;font-size:12.5px;color:var(--mut)}
.gp-leg p{margin:0}.gp-leg p+p{margin-top:7px}
.gp-leg b{color:var(--ink);font-weight:600}
.gp-sw{display:inline-block;width:22px;height:10px;border-radius:3px;vertical-align:-1px;margin:0 5px 0 2px}
.gp-sw.w{background:var(--fast)}
.gp-sw.l,.gp-sg.l{background:repeating-linear-gradient(135deg,var(--slow) 0 2px,var(--slowbg) 2px 5px)}
.gp-sw.b{background:var(--btw)}
.gp-sort{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:12.5px;color:var(--mut)}
.gp-segc{display:flex;background:#e9e3f1;border-radius:10px;padding:3px;flex:1;max-width:420px}
.gp-segc a{flex:1;text-align:center;font-size:13px;padding:6px 0;border-radius:8px;color:var(--ink)}
.gp-segc a.on{background:#fff;font-weight:600;box-shadow:0 1px 2px rgba(31,27,45,.12)}
.gp-row{display:grid;grid-template-columns:minmax(180px,1.2fr) 170px minmax(200px,1fr) minmax(260px,1.5fr);gap:6px 24px;align-items:center;padding:14px 16px;border-top:1px solid var(--line)}
.gp-row:first-child{border-top:0}
.gp-nm{font-size:15.5px;font-weight:600;display:block}
a.gp-nm:hover{color:var(--fast)}
.gp-tag{font-size:13px;margin-top:3px}
.gp-me{display:inline-block;font-size:11px;font-weight:600;color:#fff;background:var(--fast);border-radius:999px;padding:1px 8px;margin-left:6px;vertical-align:2px}
.gp-row.gp-mine{background:#faf8ff}
.gp-out{white-space:nowrap}
.gp-out b{font-size:21px;font-weight:700;line-height:1.1}
.gp-out small{font-size:12px;color:var(--mut);font-weight:400;margin-left:3px}
.gp-out div{font-size:12px;color:var(--mut);margin-top:1px}
.gp-m{display:grid;grid-template-columns:78px 1fr 46px;align-items:center;column-gap:10px}
.gp-l{font-size:12.5px;color:var(--mut)}
.gp-v{font-size:15px;font-weight:600;text-align:right}
.gp-dv{position:relative;height:8px;background:var(--track);border-radius:4px}
.gp-dv i{position:absolute;top:0;height:8px}
.gp-dv i.f{background:var(--fast);left:50%;border-radius:0 4px 4px 0}
.gp-dv i.s{background:var(--slow);right:50%;border-radius:4px 0 0 4px}
.gp-dv:after{content:"";position:absolute;left:calc(50% - 1px);top:-4px;width:2px;height:16px;background:var(--ink);border-radius:1px}
.gp-strip{position:relative;height:14px;background:var(--track);border-radius:4px;overflow:hidden}
.gp-strip.tall{height:22px}
.gp-sg{position:absolute;top:0;height:100%}
.gp-sg.w{background:var(--fast)}
.gp-sg.b{background:var(--btw)}
.gp-under{display:grid;grid-template-columns:78px 1fr;column-gap:10px;margin-top:4px;font-size:12px;color:var(--mut)}
.gp-under>span:last-child{display:flex;justify-content:space-between;gap:8px;white-space:nowrap}
.gp-under b{color:var(--ink);font-weight:500}
.gp-few{font-size:13px;color:var(--mut);background:#f6f4f9;border-radius:8px;padding:8px 10px;grid-column:3/5}
.gp-note{margin-top:12px;font-size:12px;color:var(--mut)}
.gp-empty{padding:26px 16px;text-align:center;color:var(--mut)}
.gp-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 12px;align-items:start}
.gp-three{display:grid;grid-template-columns:1fr 1fr 1fr}
.gp-three div{padding:13px 12px 12px;border-left:1px solid var(--line)}
.gp-three div:first-child{border-left:0}
.gp-three span{font-size:12px;color:var(--mut);display:block}
.gp-three b{font-size:26px;font-weight:700;display:block;line-height:1.15;margin-top:2px}
.gp-three em{font-style:normal;font-size:12px;display:block;margin-top:2px}
.gp-sec{padding:14px 14px 13px}
.gp-axis{position:relative;height:16px;margin-top:4px;font-size:11px;color:var(--mut)}
.gp-axis span{position:absolute;transform:translateX(-50%)}
.gp-axis span:first-child{transform:none}
.gp-axis span:last-child{transform:translateX(-100%)}
.gp-two{margin-top:10px;font-size:13px}
.gp-two>div{display:flex;align-items:center;justify-content:space-between;padding:3px 0}
.gp-two b{font-weight:600}
.gp-pl{margin:8px 0 0;padding:0;list-style:none;font-size:13px}
.gp-pl li{display:flex;justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)}
.gp-pl li span{color:var(--mut)}
.gp-g{display:grid;grid-template-columns:minmax(110px,150px) 1fr 44px;align-items:center;column-gap:10px;margin-top:9px}
.gp-g .gp-gl{font-size:13px;overflow:hidden;text-overflow:ellipsis}
.gp-g small{display:block;font-size:11px;color:var(--mut)}
.gp-g .gp-v{font-size:14px}
.gp-subh{font-size:12px;color:var(--mut);margin:14px 0 0}
.gp-tbl{width:100%;border-collapse:collapse;font-size:13px}
.gp-tbl th{font-weight:400;color:var(--mut);font-size:12px;text-align:right;padding:0 0 6px 10px;white-space:nowrap}
.gp-tbl th:first-child,.gp-tbl td:first-child{text-align:left;padding-left:0}
.gp-tbl td{padding:7px 0 7px 10px;border-top:1px solid var(--line);text-align:right;white-space:nowrap}.gp-tbl td:first-child{padding-left:0;white-space:normal}
.gp-tbl td small{display:block;color:var(--mut);font-size:11.5px}
.gp-tbl td.x{font-weight:600}
.gp-trend{width:100%;max-width:420px;height:auto;display:block}
@media(max-width:900px){
  .gp-row{grid-template-columns:1fr auto;gap:0 10px;padding:14px 14px 13px}
  .gp-who{grid-column:1}.gp-out{grid-column:2;grid-row:1;text-align:right}
  .gp-row>.gp-m,.gp-row>.gp-c,.gp-few{grid-column:1/3;margin-top:11px}
  .gp-grid{grid-template-columns:1fr}
  .gp-segc{max-width:none}
}
/* 2026-12-25 (Claude): ერთიანი რიცხვი (დღიური გამომუშავება) და დღეების უჯრები */
.gp-u{padding:14px 16px 13px;border-top:1px solid var(--line)}
.gp-u:first-child{border-top:0}
.gp-u.gp-mine{background:#faf8ff}
.gp-ut{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
.gp-ud{font-size:12.5px;color:var(--mut);margin-top:2px}
.gp-ub{font-size:28px;font-weight:700;line-height:1;white-space:nowrap;text-align:right}
.gp-ub.big{font-size:38px}
.gp-ub small{font-size:12px;font-weight:500;color:var(--mut);display:block;margin-top:3px}
.gp-ob{display:block;position:relative;height:12px;border-radius:6px;background:var(--track);margin:10px 0 0}
.gp-ob i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:var(--fast)}
.gp-ob i.lo{background:var(--slow)}
.gp-ob u{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--ink);left:40%}
.gp-uw{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:12px}
.gp-uw div{background:#faf7fc;border-radius:9px;padding:7px 9px;font-size:11.5px;color:var(--mut)}
.gp-uw b{display:block;font-size:14px;color:var(--ink);font-weight:700}
.gp-uw .bad b{color:var(--slow)}
.gp-us{margin-top:10px}
.gp-rd{color:var(--fast);font-weight:600}
.gp-trr{display:flex;justify-content:space-between;gap:12px;padding:10px 14px;border-top:1px solid var(--line);font-size:13px}
.gp-trr:first-child{border-top:0}
.gp-trr>div:last-child{text-align:right}
.gp-trr b{display:block;font-size:14px}
.gp-trr span{color:var(--mut);font-size:12.5px}
.gp-trr a{color:var(--fast)!important;text-decoration:underline!important}
.gp-hero{padding:14px 16px}
.gp-hl{font-size:15px;font-weight:600}
.gp-wk{padding:12px 14px;border-top:1px solid var(--line)}
.gp-wk:first-child{border-top:0}
.gp-wkh{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:var(--mut);margin-bottom:8px}
.gp-wkh b{color:var(--ink);font-size:14px}
.gp-dg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:560px}
.gps .gp-d{display:block;border-radius:8px;padding:5px 2px 6px;text-align:center;background:#faf7fc;min-height:58px;min-width:44px}
.gp-d s{text-decoration:none;font-size:10px;color:var(--mut);display:block}
.gp-d b{display:block;font-size:13px;margin-top:3px}
.gp-d span{font-size:10px;color:var(--mut);display:block}
.gp-d.hi{background:#ece6fa}.gp-d.hi b{color:var(--fast)}
.gp-d.lo{background:var(--slowbg)}.gp-d.lo b{color:var(--slow)}
.gp-d.zero{background:transparent;border:1px solid var(--slowbg)}.gp-d.zero b{color:var(--slow);font-weight:600}
.gp-d.off{background:transparent;border:1px dashed var(--line)}.gp-d.off b{color:#c5bfd0;font-weight:400}
.gp-mx{overflow-x:auto;padding:8px 10px}
.gp-mx table{border-collapse:separate;border-spacing:3px}
.gp-mx th{font-size:10.5px;font-weight:500;color:var(--mut);padding:2px 0}
.gp-mx td.n{font-size:12.5px;font-weight:600;white-space:nowrap;padding-right:10px;position:sticky;left:0;background:#fff}
.gp-mx .gp-d{min-height:40px;padding:4px 2px}
@media(max-width:900px){.gp-u{padding:14px 14px 12px}}
</style>
