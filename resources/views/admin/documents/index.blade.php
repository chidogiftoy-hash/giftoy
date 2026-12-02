@extends('admin.layouts.app')

@section('content')
<style>
.dmx {
    --dmx-blue: #2563eb;
    --dmx-border: #e3eaf4;
    --dmx-text: #20324e;
    max-width: 1500px;
    margin: 0 auto;
    padding: 25px;
    color: var(--dmx-text);
}
.dmx * { box-sizing: border-box; }
.dmx svg { width: 19px; height: 19px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
.dmx-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 18px; margin-bottom: 22px; }
.dmx-header h1 { margin: 0; font-size: 29px; font-weight: 800; letter-spacing: -.6px; }
.dmx-hint { margin-top: 6px; color: #8190a4; font-size: 13px; }
.dmx-actions { display: flex; gap: 9px; flex-wrap: wrap; align-items: center; }
.dmx-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 43px; padding: 10px 15px; border: 1px solid #dfe7f1; border-radius: 11px; background: #fff; color: #334c6f; font-size: 13px; font-weight: 750; text-decoration: none; cursor: pointer; transition: .18s ease; }
.dmx-btn:hover { background: #f4f7ff; border-color: #b8cdf8; color: #245ada; transform: translateY(-1px); }
.dmx-btn.primary { background: var(--dmx-blue); border-color: var(--dmx-blue); color: #fff; box-shadow: 0 7px 19px #2563eb24; }
.dmx-btn.primary:hover { background: #174fc9; }
.dmx-shell { background: #fff; border: 1px solid var(--dmx-border); border-radius: 20px; box-shadow: 0 12px 42px #1d39590a; overflow: visible; }
.dmx-toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding: 19px 23px; border-bottom: 1px solid #e7edf5; border-radius: 20px 20px 0 0; background: #f9fbfe; }
.dmx-breadcrumb { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; font-weight: 750; font-size: 13px; }
.dmx-breadcrumb a { display: inline-flex; align-items: center; gap: 7px; text-decoration: none; color: #2862db; }
.dmx-breadcrumb .crumb-separator { width: 15px; height: 15px; color: #a6b2c2; }
.dmx-grid { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 12px; padding: 22px; }
.dmx-folder { display: flex; flex-direction: column; gap: 13px; min-height: 140px; padding: 13px; border: 1px solid #e5ebf4; border-radius: 16px; color: #263951; text-decoration: none; transition: .2s; }
.dmx-folder:hover { border-color: #8eb2ff; background: #f7faff; transform: translateY(-3px); box-shadow: 0 12px 24px #345ea015; }
.dmx-folder svg { width: 40px; height: 40px; fill: #f8cc70; stroke: #df9f2f; stroke-width: 1.3; }
.dmx-folder strong { font-size: 13px; overflow-wrap: anywhere; }
.dmx-folder small { font-size: 12px; color: #8492a5; }
.dmx-subheading { padding: 16px 22px; border-bottom: 1px solid #e9eef5; font-size: 13px; font-weight: 700; color: #677e9a; }
.dmx-filters { padding: 22px; border-bottom: 1px solid #e9eef5; background: linear-gradient(180deg, #fff, #fbfdff); }
.dmx-filters form { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.dmx-filter { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.dmx-filter label { font-size: 12px; color: #607591; font-weight: 750; }
.dmx-control { position: relative; display: flex; align-items: center; width: 100%; }
.dmx-control > svg { position: absolute; left: 13px; width: 18px; height: 18px; color: #8da0b9; z-index: 1; pointer-events: none; }
.dmx-control input, .dmx-control select, .dmx-date-trigger { width: 100%; height: 46px; min-width: 0; padding: 9px 12px 9px 41px; border: 1px solid #dce5f0; border-radius: 11px; background: #fff; color: #2b3f5a; font-size: 13px; outline: none; transition: .16s; }
.dmx-control input:focus, .dmx-control select:focus, .dmx-date-trigger:focus-visible { border-color: #7ca6ff; box-shadow: 0 0 0 4px #2563eb15; }
.dmx-control select { padding-right: 28px; }
.dmx-filter-actions { display: flex; gap: 8px; align-items: flex-end; flex-wrap: wrap; height: 100%; }
.dmx-filter-actions .dmx-btn { flex: 1; }
.dmx-date-wrap { position: relative; width: 100%; }
.dmx-date-native { position: absolute !important; width: 1px !important; height: 1px !important; opacity: 0 !important; pointer-events: none !important; }
.dmx-date-trigger { display: flex; align-items: center; gap: 10px; padding-left: 12px; text-align: left; cursor: pointer; }
.dmx-date-trigger > svg { color: #7b93b2; }
.dmx-date-text { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dmx-date-text.placeholder { color: #9aa7b7; }
.dmx-date-chevron { width: 15px !important; height: 15px !important; color: #9caac0; }
.dmx-date-wrap.is-open .dmx-date-trigger { border-color: #7ca6ff; box-shadow: 0 0 0 4px #2563eb15; }
.dmx-calendar { position: absolute; z-index: 1000; top: calc(100% + 9px); left: 0; width: 316px; max-width: min(316px, calc(100vw - 35px)); padding: 15px; background: #fff; border: 1px solid #e0e8f4; border-radius: 18px; box-shadow: 0 24px 60px #1834582a; }
.dmx-calendar[hidden] { display: none !important; }
.dmx-calendar-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 13px; }
.dmx-calendar-head strong { font-size: 14px; font-weight: 800; }
.dmx-calendar-nav { display: flex; gap: 5px; }
.dmx-calendar-nav button, .dmx-cal-days button, .dmx-cal-footer button { border: 0; background: transparent; cursor: pointer; }
.dmx-calendar-nav button { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; color: #546c8b; }
.dmx-calendar-nav button:hover { background: #eff4fd; }
.dmx-calendar-week, .dmx-cal-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; text-align: center; }
.dmx-calendar-week { margin-bottom: 7px; color: #9ba8ba; font-size: 11px; font-weight: 700; }
.dmx-calendar-week span { padding: 6px 0; }
.dmx-cal-days button, .dmx-cal-days span { display: grid; place-items: center; width: 100%; aspect-ratio: 1; font-size: 12px; border-radius: 10px; }
.dmx-cal-days button { color: #334760; }
.dmx-cal-days button:hover { background: #edf4ff; }
.dmx-cal-days button.is-today { box-shadow: inset 0 0 0 1px #6b9bfb; color: #2563eb; font-weight: 800; }
.dmx-cal-days button.is-selected, .dmx-cal-days button.is-selected:hover { background: #2563eb; color: #fff; font-weight: 800; box-shadow: none; }
.dmx-cal-footer { display: flex; justify-content: space-between; gap: 10px; border-top: 1px solid #edf1f7; margin-top: 13px; padding-top: 12px; }
.dmx-cal-footer button { padding: 7px 10px; border-radius: 8px; color: #3365c9; font-size: 12px; font-weight: 800; }
.dmx-cal-footer button:hover { background: #edf4ff; }
.dmx-table-wrap { width: 100%; overflow-x: auto; }
.dmx-table { width: 100%; border-collapse: collapse; min-width: 920px; }
.dmx-table th { text-align: left; padding: 15px 18px; background: #f9fbfd; color: #647894; font-size: 12px; white-space: nowrap; border-bottom: 1px solid #e8eef5; }
.dmx-table td { padding: 14px 18px; border-bottom: 1px solid #eef2f7; vertical-align: middle; font-size: 13px; }
.dmx-table tr:hover td { background: #fbfdff; }
.dmx-file-name { display: flex; align-items: center; gap: 11px; }
.dmx-file-icon { width: 41px; height: 41px; display: grid; place-items: center; border-radius: 12px; background: #eef4ff; color: #376beb; flex-shrink: 0; }
.dmx-file-name strong { display: block; font-size: 13px; color: #233653; }
.dmx-file-name small { display: block; color: #8a96a7; margin-top: 4px; font-size: 11px; }
.dmx-description-cell { min-width: 200px; max-width: 310px; }
.dmx-description { color: #4b5f7b; font-size: 12px; line-height: 1.55; }
.dmx-description-preview { display: block; overflow-wrap: anywhere; white-space: pre-line; }
.dmx-description-empty { color: #a0abba; font-size: 12px; }
.dmx-description details { margin-top: 5px; }
.dmx-description summary { display: inline-flex; align-items: center; gap: 5px; cursor: pointer; color: #2563eb; font-size: 11px; font-weight: 750; list-style: none; }
.dmx-description summary::-webkit-details-marker { display: none; }
.dmx-description summary svg { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 1.8; }
.dmx-description-full { white-space: pre-wrap; overflow-wrap: anywhere; padding: 9px 11px; margin-top: 6px; border: 1px solid #e2eaf5; border-radius: 9px; background: #f8fbff; color: #344960; }
.dmx-status { display: inline-block; padding: 6px 9px; border-radius: 8px; font-size: 11px; font-weight: 750; color: #178452; background: #e6f8ef; white-space: nowrap; }
.dmx-status.warning { background: #fff3d5; color: #96620b; }
.dmx-status.danger { background: #ffebed; color: #d82d42; }
.dmx-row-actions { display: flex; align-items: center; gap: 7px; }
.dmx-row-actions form { margin: 0; }
.dmx-row-actions a, .dmx-row-actions button { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-width: 34px; height: 34px; border: 0; border-radius: 9px; padding: 7px 9px; text-decoration: none; color: #3563a7; background: #f1f5fc; cursor: pointer; }
.dmx-row-actions a:hover { background: #e2ebff; }
.dmx-row-actions button { color: #c43844; background: #fff0f2; }
.dmx-empty { padding: 55px 20px; text-align: center; color: #8190a4; }
.dmx-pagination { padding: 18px; }
@media (max-width: 1199px) { .dmx-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
@media (max-width: 950px) { .dmx-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 1050px) { .dmx-filters form { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 650px) { .dmx { padding: 12px; } .dmx-grid { padding: 14px; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .dmx-folder { padding: 13px; } .dmx-filters { padding: 15px; } .dmx-filters form { grid-template-columns: 1fr; } .dmx-header h1 { font-size: 23px; } .dmx-calendar { left: 0; } }

/* Secure in-app preview modal */
.dmx-preview-modal[hidden] { display: none !important; }
.dmx-preview-modal { position: fixed; inset: 0; z-index: 99999; display: grid; place-items: center; padding: 20px; }
.dmx-preview-backdrop { position: absolute; inset: 0; background: rgba(14, 28, 50, .78); backdrop-filter: blur(5px); }
.dmx-preview-dialog { position: relative; display: flex; flex-direction: column; width: min(1100px, 100%); height: min(850px, 94vh); background: #fff; border-radius: 18px; overflow: hidden; box-shadow: 0 30px 90px #08152c55; }
.dmx-preview-header { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 14px 18px; border-bottom: 1px solid #e5eaf3; }
.dmx-preview-title { font-size: 15px; font-weight: 800; color: #1d2b43; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.dmx-preview-tools { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.dmx-preview-tools a, .dmx-preview-tools button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 1px solid #dae4f2; border-radius: 9px; background: #f7faff; padding: 9px 12px; color: #295cc2; font-size: 12px; font-weight: 750; text-decoration: none; cursor: pointer; }
.dmx-preview-tools svg { width: 17px; height: 17px; }
.dmx-preview-frame { flex: 1; width: 100%; min-height: 0; border: 0; background: #eff3f9; }
body.dmx-preview-lock { overflow: hidden; }
@media(max-width: 650px) { .dmx-preview-modal { padding: 0; } .dmx-preview-dialog { width: 100%; height: 100dvh; border-radius: 0; } .dmx-preview-header { padding: 12px; } .dmx-preview-tools a { font-size: 0; gap: 0; } }

/* Category completeness is specific to each branch. */
.dmx-folder.dmx-completion-pending { border-color: #f3b5bd; background: #fff6f7; }
.dmx-folder.dmx-completion-done { border-color: #8ed6ad; background: #f1fbf5; }
.dmx-folder.dmx-completion-pending:hover { background: #ffeff1; }
.dmx-folder.dmx-completion-done:hover { background: #e8f8ef; }
.dmx-category-state { display: inline-flex; align-items: center; gap: 6px; color: #c22f44; font-size: 12px; font-weight: 750; }
.dmx-completion-done .dmx-category-state { color: #138148; }
.dmx-category-complete { display: flex; align-items: center; gap: 8px; cursor: pointer; margin-top: auto; padding-top: 9px; border-top: 1px solid rgba(90,107,137,.12); color: #364b64; font-size: 12px; font-weight: 700; }
.dmx-category-complete input { width: 18px; height: 18px; accent-color: #15965a; cursor: pointer; }
.dmx-category-complete input:disabled { cursor: wait; opacity: .55; }
.dmx-completion-note { font-size: 12px; margin-left: 12px; font-weight: 700; }


/* Branch completion summary: aggregate of the manually confirmed categories. */
.dmx-branch-progress {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: auto;
    padding-top: 11px;
    border-top: 1px solid #edf1f7;
}
.dmx-progress-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 10px;
    line-height: 1.3;
    font-weight: 750;
    color: #5e718a;
}
.dmx-progress-percent { font-size: 12px; font-weight: 850; color: #d54b57; }
.dmx-progress-track {
    height: 7px;
    border-radius: 99px;
    background: #f0e7e9;
    overflow: hidden;
}
.dmx-progress-bar {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #e87981, #d74b5d);
}
.dmx-branch-progress.is-partial .dmx-progress-percent { color: #ad7516; }
.dmx-branch-progress.is-partial .dmx-progress-track { background: #fcf0d8; }
.dmx-branch-progress.is-partial .dmx-progress-bar { background: linear-gradient(90deg, #eac15c, #e4a128); }
.dmx-branch-progress.is-complete .dmx-progress-percent { color: #138652; }
.dmx-branch-progress.is-complete .dmx-progress-track { background: #dcf4e6; }
.dmx-branch-progress.is-complete .dmx-progress-bar { background: linear-gradient(90deg, #40bb7b, #169b5b); }
.dmx-progress-caption { color: #8191a4; font-size: 10px; line-height: 1.35; }

/* ფილიალის საქაღალდე: არასრული დოკუმენტაცია წითელია, სრული მწვანე — რომ ერთი შეხედვით ჩანდეს, სად არის პრობლემა */
.dmx-folder:has(.dmx-branch-progress.is-empty),.dmx-folder:has(.dmx-branch-progress.is-partial){border:2px solid #dc2626!important;background:linear-gradient(180deg,#fff7f7,#fde2e2)!important;box-shadow:0 3px 0 #b91c1c,0 6px 14px rgba(185,28,28,.14)!important}
.dmx-folder:has(.dmx-branch-progress.is-empty) svg,.dmx-folder:has(.dmx-branch-progress.is-partial) svg{fill:#fca5a5!important;stroke:#dc2626!important}
.dmx-folder:has(.dmx-branch-progress.is-empty) .dmx-progress-percent,.dmx-folder:has(.dmx-branch-progress.is-partial) .dmx-progress-percent,.dmx-folder:has(.dmx-branch-progress.is-empty) .dmx-progress-caption,.dmx-folder:has(.dmx-branch-progress.is-partial) .dmx-progress-caption{color:#b91c1c!important;font-weight:700}
.dmx-folder:has(.dmx-branch-progress.is-partial) .dmx-progress-bar{background:linear-gradient(90deg,#f87171,#dc2626)!important}
.dmx-folder:has(.dmx-branch-progress.is-partial) .dmx-progress-track,.dmx-folder:has(.dmx-branch-progress.is-empty) .dmx-progress-track{background:#fbd5d5!important}
.dmx-folder:has(.dmx-branch-progress.is-complete){border:2px solid #16a34a!important;background:linear-gradient(180deg,#f6fff8,#dcf7e5)!important;box-shadow:0 3px 0 #15803d,0 6px 14px rgba(21,128,61,.12)!important}
.dmx-folder:has(.dmx-branch-progress.is-complete) svg{fill:#86efac!important;stroke:#16a34a!important}
</style>
<style>
.dmx-filter-toggle { display: inline-flex; align-items: center; gap: 10px; background: #eff5ff; color: #245ed6; border: 1px solid #cbdcfb; padding: 12px 16px; border-radius: 12px; font-weight: 800; cursor: pointer; }
.dmx-filter-toggle svg { width: 18px; height: 18px; }
.dmx-filter-toggle[aria-expanded="true"] { background: #2563eb; color: white; }
.dmx-filters[hidden] { display: none !important; }
.dmx-folder { position: relative; }
.dmx-drag-handle { position: absolute; right: 12px; top: 12px; color: #8093ae; background: #f0f4fa; padding: 7px; border: 0; border-radius: 8px; cursor: grab; }
.dmx-drag-handle svg { width: 17px; height: 17px; fill: none; stroke: currentColor; }
.dmx-folder.is-dragging { opacity: .45; }
.dmx-folder.drag-target { outline: 2px dashed #2563eb; background: #f0f6ff; }
.dmx-sort-message { color: #667b96; font-size: 12px; }
.dmx-folder-body { display:flex; flex-direction: column; gap: 12px; text-decoration: none; color: inherit; padding-right: 15px; }
.dmx-filter-heading { padding: 16px 23px 0; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
@media (max-width: 650px) { .dmx-filter-heading { padding: 14px; } .dmx-drag-handle { top: 8px; right: 8px; } }

/* ============================================================
   DMS UI Refresh — visual styles only, no behavior changes
   ============================================================ */
.dmx {
    --dmx-blue: #386cf2;
    --dmx-border: #e5eaf3;
    --dmx-text: #233653;
    max-width: 1700px;
    padding: 28px 24px 45px;
    color: var(--dmx-text);
}
.dmx-header {
    padding: 24px 28px;
    border: 1px solid #e3ebfa;
    border-radius: 22px;
    background: linear-gradient(112deg, #f2f6ff 0%, #fff 60%, #f8fbff 100%);
    box-shadow: 0 9px 28px rgba(39, 80, 145, .045);
    margin-bottom: 20px;
}
.dmx-header h1 {
    font-size: clamp(23px, 2.3vw, 31px);
    font-weight: 850;
    color: #172f54;
    letter-spacing: -.85px;
}
.dmx-hint { color: #8392a8; line-height: 1.55; }
.dmx-btn {
    border-radius: 12px;
    min-height: 44px;
    padding: 10px 17px;
    font-weight: 750;
    box-shadow: 0 2px 4px rgba(25, 46, 81, .025);
}
.dmx-btn.primary { box-shadow: 0 8px 18px rgba(56, 108, 242, .2); }
.dmx-shell {
    border-radius: 23px;
    border-color: #e5eaf3;
    box-shadow: 0 16px 48px rgba(25, 48, 81, .055);
}
.dmx-toolbar {
    background: linear-gradient(95deg, #fff, #f8faff);
    padding: 20px 26px;
    border-radius: 23px 23px 0 0;
}
.dmx-breadcrumb { color: #5b7290; }
.dmx-breadcrumb a { color: #386cf2; }
.dmx-filter-heading { padding: 19px 25px 17px; }
.dmx-filter-heading > div { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
.dmx-filter-toggle {
    border-radius: 12px;
    padding: 11px 16px;
    background: #eef4ff;
    border: 1px solid #dce7ff;
    transition: background .2s ease, transform .2s ease;
}
.dmx-filter-toggle:hover { background: #e4eeff; transform: translateY(-1px); }
.dmx-filters { margin: 0 22px 20px; border: 1px solid #e4ebf7; border-radius: 17px; background: #fafcff; }
.dmx-subheading {
    background: #fcfdff;
    color: #57708e;
    padding: 17px 25px;
    font-weight: 750;
}
.dmx-grid { gap: 13px; padding: 22px; }
.dmx-folder {
    min-height: 168px;
    border-radius: 17px;
    border: 1px solid #e3e9f4;
    background: linear-gradient(148deg, #fff 40%, #fafcff 100%);
    padding: 15px;
    box-shadow: 0 4px 14px rgba(32, 57, 98, .035);
    isolation: isolate;
    transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}
.dmx-folder:hover {
    transform: translateY(-4px);
    box-shadow: 0 15px 30px rgba(30, 61, 111, .11);
    border-color: #b8caf0;
}
.dmx-folder-body { gap: 12px; min-height: 100px; padding-right: 8px; }
.dmx-folder-body > svg {
    width: 43px;
    height: 43px;
    padding: 7px;
    border-radius: 12px;
    background: #fff4d9;
    stroke: #d79a25;
    fill: #f8d47e;
    filter: drop-shadow(0 4px 4px rgba(200, 144, 35, .11));
}
.dmx-folder strong {
    color: #253957;
    font-size: 13px;
    line-height: 1.45;
    font-weight: 780;
    min-height: 19px;
}
.dmx-folder small { font-size: 11px; font-weight: 650; color: #8394ad; }
.dmx-drag-handle {
    top: 11px;
    right: 11px;
    background: rgba(239, 244, 252, .95);
    color: #8ea0b8;
    border: 1px solid #e5eaf4;
    border-radius: 10px;
    transition: .18s ease;
}
.dmx-drag-handle:hover { color: #386cf2; border-color: #aebff0; background: #eaf0ff; }
.dmx-drag-handle:active { cursor: grabbing; }
.dmx-folder.dmx-completion-pending {
    background: linear-gradient(150deg, #fff 20%, #fff7f8 100%);
    border-color: #efc8cf;
}
.dmx-folder.dmx-completion-done {
    background: linear-gradient(150deg, #fff 20%, #f2fbf6 100%);
    border-color: #b5dec7;
}
.dmx-completion-pending .dmx-folder-body > svg { background: #fff0e5; fill: #ffd29b; stroke: #d39040; }
.dmx-completion-done .dmx-folder-body > svg { background: #e5f8ec; fill: #bcebcf; stroke: #289e60; }
.dmx-category-state {
    width: fit-content;
    min-height: 24px;
    padding: 5px 8px;
    font-size: 10px;
    line-height: 1.2;
    border-radius: 8px;
    background: #ffecf0;
    color: #bc354b;
}
.dmx-completion-done .dmx-category-state { background: #e1f7e9; color: #16844d; }
.dmx-category-complete {
    margin-top: auto;
    padding: 11px 0 0;
    font-size: 11px;
    line-height: 1.35;
    color: #5d6f85;
    border-top-color: rgba(122, 143, 173, .14);
}
.dmx-category-complete input {
    appearance: none;
    width: 19px;
    height: 19px;
    margin: 0;
    flex: 0 0 auto;
    border: 1.5px solid #c4cfdf;
    border-radius: 6px;
    background: #fff;
    transition: .15s ease;
}
.dmx-category-complete input:checked { background: #1a9e60; border-color: #1a9e60; }
.dmx-category-complete input:checked::after {
    content: '';
    display: block;
    width: 9px;
    height: 5px;
    border-left: 2px solid #fff;
    border-bottom: 2px solid #fff;
    transform: translate(3px, 4px) rotate(-45deg);
}
.dmx-category-complete input:focus-visible { outline: 3px solid rgba(56, 108, 242, .25); outline-offset: 2px; }
.dmx-table th { font-weight: 800; letter-spacing: .02em; }
.dmx-table tbody tr { transition: background .15s ease; }
.dmx-row-actions a, .dmx-row-actions button { border: 1px solid transparent; transition: .16s ease; }
.dmx-row-actions a:hover, .dmx-row-actions button:hover { transform: translateY(-1px); }
.dmx-status { border-radius: 999px; padding: 7px 10px; }
.dmx-empty { padding: 55px 22px; }
@media (max-width: 650px) {
    .dmx { padding: 12px; }
    .dmx-header { padding: 18px; border-radius: 17px; }
    .dmx-header .dmx-actions { width: 100%; }
    .dmx-header .dmx-actions .dmx-btn { flex: 1; }
    .dmx-toolbar { padding: 16px; }
    .dmx-filter-heading { padding: 15px; }
    .dmx-filters { margin: 0 12px 15px; }
    .dmx-grid { gap: 10px; padding: 13px; }
    .dmx-folder { min-height: 165px; padding: 12px; }
    .dmx-folder strong { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) {
    .dmx-folder, .dmx-btn, .dmx-drag-handle { transition: none; }
}
</style>
<div class="page-content">
    <div class="dmx">
        <header class="dmx-header">
            <div>
                <h1>ფაილების მენეჯერი</h1>
                <div class="dmx-hint">ფილიალი → კატეგორია → დოკუმენტები</div>
            </div>
            <div class="dmx-actions">
                <a class="dmx-btn" href="{{ route('admin.documents.categories.create') }}">კატეგორიების მართვა</a>
                <a class="dmx-btn primary" href="{{ route('admin.documents.create') }}">ფაილის ატვირთვა</a>
            </div>
        </header>

        @if(session('success'))
            <div class="alert alert-success">{{ session('success') }}</div>
        @endif
        @if($errors->any())
            <div class="alert alert-danger">{{ $errors->first() }}</div>
        @endif

        <main class="dmx-shell">
            <div class="dmx-toolbar">
                <div class="dmx-breadcrumb">
                    <a href="{{ route('admin.documents.index') }}">მთავარი</a>
                    <span>›</span>
                    <a href="{{ route('admin.documents.companies.index') }}">კლიენტები / კომპანიები</a>
                    @if($selectedBranch)
                        <span>›</span>
                        <a href="{{ route('admin.documents.index', ['branch_id' => $selectedBranch->id]) }}">{{ $selectedBranch->title }}</a>
                    @endif
                    @if($selectedCategory)
                        <span>›</span><strong>{{ $selectedCategory->name }}</strong>
                    @endif
                </div>
                <span class="dmx-hint">{{ $documents !== null ? 'ძიების შედეგები' : ($selectedBranch ? 'კატეგორიები' : 'ფილიალები') }}</span>
            </div>

            <div class="dmx-filter-heading">
                <div>
                    <button type="button" id="dmxFilterToggle" class="dmx-filter-toggle" aria-expanded="{{ $hasFilter ? 'true' : 'false' }}" aria-controls="dmxFilterPanel">
                        <svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
                        ძირითადი ფილტრები
                    </button>
                    <span class="dmx-sort-message">მოძებნე ყველა დოკუმენტში, ნებისმიერი საქაღალდიდან</span>
                </div>
                @if($hasFilter)
                    <a href="{{ route('admin.documents.index') }}" class="dmx-btn">ფილტრების გასუფთავება</a>
                @endif
            </div>
            <div class="dmx-filters" id="dmxFilterPanel" @if(!$hasFilter) hidden @endif>
                <form action="{{ route('admin.documents.index') }}" method="GET">
                    <div class="dmx-filter">
                        <label for="dmsBranch">ფილიალი</label>
                        <div class="dmx-control">
                            <svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V5l7-3 7 3v16M9 9h1M14 9h1M9 14h1M14 14h1"/></svg>
                            <select name="branch_id" id="dmsBranch">
                                <option value="">ყველა ფილიალი</option>
                                @foreach($filterBranches as $branch)
                                    <option value="{{ $branch->id }}" @selected(request('branch_id') == $branch->id)>{{ $branch->title }}</option>
                                @endforeach
                            </select>
                        </div>
                    </div>
                    <div class="dmx-filter">
                        <label for="dmsCategory">კატეგორია</label>
                        <div class="dmx-control">
                            <svg viewBox="0 0 24 24"><path d="M3 7h7l2 2h9v11H3z"/></svg>
                            <select name="category_id" id="dmsCategory">
                                <option value="">ყველა კატეგორია</option>
                                @foreach($filterCategories as $category)
                                    <option value="{{ $category->id }}" @selected(request('category_id') == $category->id)>{{ $category->name }}</option>
                                @endforeach
                            </select>
                        </div>
                    </div>
                    <div class="dmx-filter">
                        <label for="dmsQ">დასახელება / ფაილის სახელი</label>
                        <div class="dmx-control">
                            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg>
                            <input name="q" id="dmsQ" value="{{ request('q') }}" placeholder="საძიებო სიტყვა">
                        </div>
                    </div>
                    <div class="dmx-filter">
                        <label for="dmsEmployee">თანამშრომელი</label>
                        <div class="dmx-control">
                            <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 16-5 16 0"/></svg>
                            <select name="employee_id" id="dmsEmployee">
                                <option value="">ყველა თანამშრომელი</option>
                                @foreach($employees as $employee)
                                    <option value="{{ $employee->id }}" @selected(request('employee_id') == $employee->id)>{{ $employee->name }} {{ $employee->surname }}</option>
                                @endforeach
                            </select>
                        </div>
                    </div>
                    @foreach([
                        ['name' => 'date_from', 'label' => 'ატვირთვის თარიღი — დან'],
                        ['name' => 'date_to', 'label' => 'ატვირთვის თარიღი — მდე'],
                        ['name' => 'expires_from', 'label' => 'მოქმედების ვადა — დან'],
                        ['name' => 'expires_to', 'label' => 'მოქმედების ვადა — მდე'],
                    ] as $dateField)
                        <div class="dmx-filter">
                            <label for="dmx-{{ $dateField['name'] }}">{{ $dateField['label'] }}</label>
                            <div class="dmx-date-wrap" data-date-picker>
                                <input class="dmx-date-native" type="date" id="dmx-{{ $dateField['name'] }}" name="{{ $dateField['name'] }}" value="{{ request($dateField['name']) }}" tabindex="-1" aria-hidden="true">
                                <button class="dmx-date-trigger" type="button" data-calendar-trigger aria-expanded="false" aria-label="{{ $dateField['label'] }}">
                                    <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></svg>
                                    <span class="dmx-date-text placeholder" data-calendar-text>აირჩიეთ თარიღი</span>
                                    <svg class="dmx-date-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
                                </button>
                                <div class="dmx-calendar" data-calendar-popup role="dialog" aria-label="კალენდარი" hidden>
                                    <div class="dmx-calendar-head">
                                        <strong data-calendar-heading></strong>
                                        <div class="dmx-calendar-nav">
                                            <button type="button" data-calendar-prev aria-label="წინა თვე"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>
                                            <button type="button" data-calendar-next aria-label="შემდეგი თვე"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button>
                                        </div>
                                    </div>
                                    <div class="dmx-calendar-week"><span>ორშ</span><span>სამ</span><span>ოთხ</span><span>ხუთ</span><span>პარ</span><span>შაბ</span><span>კვი</span></div>
                                    <div class="dmx-cal-days" data-calendar-days></div>
                                    <div class="dmx-cal-footer">
                                        <button type="button" data-calendar-clear>გასუფთავება</button>
                                        <button type="button" data-calendar-today>დღეს</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    @endforeach
                    <div class="dmx-filter">
                        <label for="dmsStatus">სტატუსი</label>
                        <div class="dmx-control">
                            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>
                            <select name="status" id="dmsStatus">
                                <option value="">ყველა სტატუსი</option>
                                <option value="active" @selected(request('status') === 'active')>აქტიური</option>
                                <option value="soon" @selected(request('status') === 'soon')>ვადა იწურება</option>
                                <option value="expired" @selected(request('status') === 'expired')>ვადაგასული</option>
                            </select>
                        </div>
                    </div>
                    <div class="dmx-filter">
                        <label>მოქმედებები</label>
                        <div class="dmx-filter-actions">
                            <button class="dmx-btn primary" type="submit">გაფილტვრა</button>
                            <a class="dmx-btn" href="{{ route('admin.documents.index') }}">გასუფთავება</a>
                        </div>
                    </div>
                </form>
            </div>

            @if($documents === null)
                <div class="dmx-subheading">
                    {{ $selectedBranch ? 'კატეგორიების საქაღალდეები' : 'ფილიალების საქაღალდეები' }}
                    · {{ $selectedBranch ? $folderCategories->count() : $folderBranches->count() }}
                    <span class="dmx-sort-message" id="dmxSortSaveStatus" role="status" aria-live="polite">· გადაათრიე საქაღალდე მის დასალაგებლად</span>
                </div>
                <div class="dmx-grid" id="dmxSortableFolders" data-sort-type="{{ $selectedBranch ? 'categories' : 'branches' }}" data-branch-id="{{ $selectedBranch?->id }}">
                    @if(!$selectedBranch)
                        @forelse($folderBranches as $branch)
                            <div class="dmx-folder" data-folder-id="{{ $branch->id }}">
                                <button type="button" class="dmx-drag-handle" draggable="true" aria-label="რიგითობის შეცვლა" title="გადაიტანე დასალაგებლად"><svg viewBox="0 0 24 24"><circle cx="8" cy="5" r="1"/><circle cx="16" cy="5" r="1"/><circle cx="8" cy="12" r="1"/><circle cx="16" cy="12" r="1"/><circle cx="8" cy="19" r="1"/><circle cx="16" cy="19" r="1"/></svg></button>
                                <a class="dmx-folder-body" href="{{ route('admin.documents.index', ['branch_id' => $branch->id]) }}">
                                    <svg viewBox="0 0 24 24"><path d="M3 7h7l2 2h11v12H3z"/></svg>
                                    <strong>{{ $branch->title }}</strong>
                                    <small>{{ $branch->documents_count }} ფაილი</small>
                                </a>
                                @php
                                    $completed = min((int) $branch->completed_categories, $totalCategories);
                                    $percentage = $totalCategories > 0
                                        ? (int) round(($completed / $totalCategories) * 100)
                                        : 0;
                                    $progressClass = $totalCategories > 0 && $completed === $totalCategories
                                        ? 'is-complete'
                                        : ($completed > 0 ? 'is-partial' : 'is-empty');
                                @endphp
                                <div class="dmx-branch-progress {{ $progressClass }}"
                                     aria-label="შევსებულია {{ $completed }} კატეგორია {{ $totalCategories }}-დან, {{ $percentage }} პროცენტი">
                                    <div class="dmx-progress-head">
                                        <span>შევსებულია {{ $completed }}/{{ $totalCategories }}</span>
                                        <span class="dmx-progress-percent">{{ $percentage }}%</span>
                                    </div>
                                    <div class="dmx-progress-track" role="progressbar"
                                         aria-valuenow="{{ $percentage }}" aria-valuemin="0" aria-valuemax="100">
                                        <span class="dmx-progress-bar" style="width: {{ $percentage }}%"></span>
                                    </div>
                                    <div class="dmx-progress-caption">
                                        @if($totalCategories === 0)
                                            კატეგორიები ჯერ არ არის დამატებული
                                        @elseif($completed === $totalCategories)
                                            ✓ ყველა კატეგორია დასრულებულია
                                        @else
                                            {{ $totalCategories - $completed }} კატეგორია შესავსებია
                                        @endif
                                    </div>
                                </div>
                            </div>
                        @empty
                            <div class="dmx-empty">ფილიალის დოკუმენტები ჯერ არ არსებობს.</div>
                        @endforelse
                    @else
                        @forelse($folderCategories as $category)
                            <div class="dmx-folder {{ $category->is_complete ? 'dmx-completion-done' : 'dmx-completion-pending' }}"
                                 data-folder-id="{{ $category->id }}">
                                <button type="button" class="dmx-drag-handle" draggable="true"
                                        aria-label="რიგითობის შეცვლა" title="გადაიტანე დასალაგებლად">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <circle cx="8" cy="5" r="1"/>
                                        <circle cx="16" cy="5" r="1"/>
                                        <circle cx="8" cy="12" r="1"/>
                                        <circle cx="16" cy="12" r="1"/>
                                        <circle cx="8" cy="19" r="1"/>
                                        <circle cx="16" cy="19" r="1"/>
                                    </svg>
                                </button>

                                <a class="dmx-folder-body"
                                   href="{{ route('admin.documents.index', ['branch_id' => $selectedBranch->id, 'category_id' => $category->id]) }}">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M3 7h7l2 2h11v12H3z"/>
                                    </svg>
                                    <strong>{{ $category->name }}</strong>
                                    <small>{{ $category->documents_count }} ფაილი</small>
                                    <span class="dmx-category-state" data-completion-label>
                                        {{ $category->is_complete ? '✓ სრულად შევსებულია' : '● შესავსებია' }}
                                    </span>
                                </a>

                                <label class="dmx-category-complete">
                                    <input type="checkbox" class="dmx-completion-checkbox"
                                           data-category-id="{{ $category->id }}"
                                           @checked($category->is_complete)>
                                    <span>დასრულებულად მონიშვნა</span>
                                </label>
                            </div>
                        @empty
                            <div class="dmx-empty">კატეგორიები ჯერ არ არის დამატებული.</div>
                        @endforelse
                    @endif
                </div>
            @else
                <div class="dmx-subheading">ნაპოვნია {{ $documents->total() }} დოკუმენტი</div>
                <div class="dmx-table-wrap">
                    <table class="dmx-table">
                        <thead>
                            <tr>
                                <th>დასახელება</th>
                                <th>ფილიალი / კატეგორია</th>
                                <th>თანამშრომელი</th>
                                <th>აღწერა</th>
                                <th>ატვირთვის თარიღი</th>
                                <th>მოქმედების ვადა</th>
                                <th>სტატუსი</th>
                                <th>მოქმედებები</th>
                            </tr>
                        </thead>
                        <tbody>
                                                        @forelse($documents as $d)
                                @php
                                    $expired = $d->expires_at && $d->expires_at->lt(today());
                                    $soon = $d->expires_at && !$expired && $d->expires_at->lte(today()->addDays(7));
                                @endphp
                                <tr>
                                    <td>
                                        <div class="dmx-file-name">
                                            <span class="dmx-file-icon">
                                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8"/></svg>
                                            </span>
                                            <span>
                                                <strong>{{ $d->title }}</strong>
                                                <small>{{ $d->original_filename }} · {{ strtoupper($d->file_type) }} · {{ number_format(($d->file_size ?? 0) / 1024, 1) }} KB</small>
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <small>{{ $d->branch?->title ?? '—' }}</small>
                                        <small>{{ $d->category?->name ?? '—' }}</small>
                                    </td>
                                    <td>{{ $d->employee ? trim($d->employee->name . ' ' . $d->employee->surname) : '—' }}</td>
                                    <td class="dmx-description-cell">
                                        @if(filled($d->description))
                                            <div class="dmx-description">
                                                <span class="dmx-description-preview">{{ \Illuminate\Support\Str::limit($d->description, 105) }}</span>
                                                @if(mb_strlen($d->description) > 105)
                                                    <details>
                                                        <summary>
                                                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                                                            სრულად ნახვა
                                                        </summary>
                                                        <div class="dmx-description-full">{{ $d->description }}</div>
                                                    </details>
                                                @endif
                                            </div>
                                        @else
                                            <span class="dmx-description-empty">აღწერა არ არის</span>
                                        @endif
                                    </td>
                                    <td>{{ $d->created_at?->format('d.m.Y') ?? '—' }}</td>
                                    <td>{{ $d->expires_at?->format('d.m.Y') ?? 'უვადო' }}</td>
                                    <td>
                                        <span class="dmx-status {{ $expired ? 'danger' : ($soon ? 'warning' : '') }}">
                                            {{ $expired ? 'ვადაგასული' : ($soon ? '7 დღეში იწურება' : 'აქტიური') }}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="dmx-row-actions">
                                            @if(in_array(strtolower((string) $d->file_type), ['pdf', 'jpg', 'jpeg', 'png', 'webp']))
                                                <button
                                                    type="button"
                                                    class="dmx-preview-open"
                                                    data-preview-url="{{ route('admin.documents.preview', $d) }}"
                                                    data-download-url="{{ route('admin.documents.download', $d) }}"
                                                    data-file-name="{{ $d->original_filename }}"
                                                    title="ონლაინ დათვალიერება"
                                                    aria-label="ონლაინ დათვალიერება"
                                                >
                                                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                                                </button>
                                            @endif
                                            <a href="{{ route('admin.documents.download', $d) }}" title="ჩამოტვირთვა" aria-label="ჩამოტვირთვა">
                                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg>
                                            </a>
                                            <a href="{{ route('admin.documents.edit', $d) }}" title="რედაქტირება" aria-label="რედაქტირება">
                                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.5-1 10-10a2 2 0 0 0-3-3l-10 10L4 20zM13.5 7.5l3 3"/></svg>
                                            </a>
                                            <form method="POST" action="{{ route('admin.documents.destroy', $d) }}" onsubmit="return confirm('ნამდვილად წავშალოთ დოკუმენტი?')">
                                                @csrf
                                                @method('DELETE')
                                                <button type="submit" title="წაშლა" aria-label="წაშლა">
                                                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v7M14 11v7M6 7l1 14h10l1-14M9 7V4h6v3"/></svg>
                                                </button>
                                            </form>
                                        </div>
                                    </td>
                                </tr>
                            @empty
                                <tr><td colspan="8"><div class="dmx-empty">ამ ფილტრებით დოკუმენტი ვერ მოიძებნა.</div></td></tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
                <div class="dmx-pagination">{{ $documents->links() }}</div>
            @endif
        </main>
    </div>
</div>
<script>
(function () {
    'use strict';

    const months = [
        'იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი',
        'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'
    ];

    const pad = number => String(number).padStart(2, '0');
    const toISO = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const parseDate = value => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
        const date = new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
        return toISO(date) === value ? date : null;
    };

    const pickers = Array.from(document.querySelectorAll('[data-date-picker]'));
    const closeAll = except => {
        pickers.forEach(picker => {
            if (picker === except) return;
            picker.querySelector('[data-calendar-popup]').hidden = true;
            picker.querySelector('[data-calendar-trigger]').setAttribute('aria-expanded', 'false');
            picker.classList.remove('is-open');
        });
    };

    pickers.forEach(picker => {
        const input = picker.querySelector('input[type="date"]');
        const trigger = picker.querySelector('[data-calendar-trigger]');
        const popup = picker.querySelector('[data-calendar-popup]');
        const label = picker.querySelector('[data-calendar-text]');
        const heading = picker.querySelector('[data-calendar-heading]');
        const dayGrid = picker.querySelector('[data-calendar-days]');
        const initial = parseDate(input.value) || new Date();
        let year = initial.getFullYear();
        let month = initial.getMonth();

        function refreshLabel() {
            const date = parseDate(input.value);
            label.textContent = date ? `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}` : 'აირჩიეთ თარიღი';
            label.classList.toggle('placeholder', !date);
        }

        function close() {
            popup.hidden = true;
            picker.classList.remove('is-open');
            trigger.setAttribute('aria-expanded', 'false');
        }

        function choose(date) {
            input.value = date ? toISO(date) : '';
            input.dispatchEvent(new Event('change', { bubbles: true }));
            refreshLabel();
            close();
            trigger.focus();
        }

        function render() {
            heading.textContent = `${months[month]} ${year}`;
            dayGrid.replaceChildren();
            const spaces = (new Date(year, month, 1).getDay() + 6) % 7;
            const dayCount = new Date(year, month + 1, 0).getDate();
            const today = toISO(new Date());

            for (let i = 0; i < spaces; i++) {
                dayGrid.appendChild(document.createElement('span'));
            }
            for (let day = 1; day <= dayCount; day++) {
                const date = new Date(year, month, day);
                const value = toISO(date);
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = day;
                button.setAttribute('aria-label', value);
                button.setAttribute('aria-pressed', String(value === input.value));
                if (value === today) button.classList.add('is-today');
                if (value === input.value) button.classList.add('is-selected');
                button.addEventListener('click', () => choose(date));
                dayGrid.appendChild(button);
            }
        }

        trigger.addEventListener('click', () => {
            if (!popup.hidden) return close();
            closeAll(picker);
            const selected = parseDate(input.value);
            if (selected) {
                year = selected.getFullYear();
                month = selected.getMonth();
            }
            render();
            popup.hidden = false;
            picker.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
        });

        picker.querySelector('[data-calendar-prev]').addEventListener('click', () => {
            month -= 1;
            if (month < 0) { month = 11; year -= 1; }
            render();
        });
        picker.querySelector('[data-calendar-next]').addEventListener('click', () => {
            month += 1;
            if (month > 11) { month = 0; year += 1; }
            render();
        });
        picker.querySelector('[data-calendar-today]').addEventListener('click', () => choose(new Date()));
        picker.querySelector('[data-calendar-clear]').addEventListener('click', () => choose(null));
        refreshLabel();
    });

    document.addEventListener('pointerdown', event => {
        if (!event.target.closest('[data-date-picker]')) closeAll();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeAll();
    });
})();
</script>
<script>
(() => {
    const toggle = document.getElementById('dmxFilterToggle');
    const panel = document.getElementById('dmxFilterPanel');

    toggle?.addEventListener('click', () => {
        panel.hidden = !panel.hidden;
        toggle.setAttribute('aria-expanded', String(!panel.hidden));
    });

    const grid = document.getElementById('dmxSortableFolders');
    if (!grid) return;

    let dragging = null;
    let previousOrder = [];
    let isSaving = false;

    const folders = () => Array.from(grid.querySelectorAll('[data-folder-id]'));
    const ids = () => folders().map(element => Number(element.dataset.folderId));

    const restore = order => {
        const byId = new Map(folders().map(element => [Number(element.dataset.folderId), element]));
        order.forEach(id => {
            const element = byId.get(id);
            if (element) grid.appendChild(element);
        });
    };

    const setMessage = (message, color = '#667b96') => {
        const label = document.getElementById('dmxSortSaveStatus');
        if (!label) return;
        label.textContent = message;
        label.style.color = color;
    };

    async function saveOrder(oldOrder, newOrder) {
        isSaving = true;
        setMessage('რიგითობა ინახება…', '#2563eb');

        try {
            const response = await fetch(@json(route('admin.documents.folders.sort')), {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': @json(csrf_token())
                },
                body: JSON.stringify({
                    type: grid.dataset.sortType,
                    branch_id: grid.dataset.branchId || null,
                    ids: newOrder
                })
            });

            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) {
                const details = payload.message || `HTTP ${response.status}`;
                throw new Error(`სორტირების შენახვა ვერ მოხერხდა: ${details}`);
            }
            setMessage('რიგითობა შენახულია', '#168451');
        } catch (error) {
            restore(oldOrder);
            setMessage('შენახვა ვერ მოხერხდა', '#c43844');
            alert(error.message || 'სორტირების შენახვა ვერ მოხერხდა.');
        } finally {
            isSaving = false;
        }
    }

    grid.querySelectorAll('.dmx-drag-handle').forEach(handle => {
        handle.addEventListener('dragstart', event => {
            if (isSaving) {
                event.preventDefault();
                return;
            }

            dragging = handle.closest('[data-folder-id]');
            if (!dragging) return;

            previousOrder = ids();
            dragging.classList.add('is-dragging');
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', dragging.dataset.folderId);
        });

        handle.addEventListener('dragend', () => {
            if (!dragging) return;

            dragging.classList.remove('is-dragging');
            dragging = null;

            const newOrder = ids();
            if (newOrder.join(',') !== previousOrder.join(',')) {
                void saveOrder(previousOrder, newOrder);
            }
        });
    });

    grid.addEventListener('dragover', event => {
        if (!dragging) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';

        const target = event.target.closest('[data-folder-id]');
        if (!target || target === dragging || !grid.contains(target)) return;

        const rect = target.getBoundingClientRect();
        const halfway = event.clientY > rect.top + rect.height / 2;
        grid.insertBefore(dragging, halfway ? target.nextSibling : target);
    });

    grid.addEventListener('drop', event => {
        if (dragging) event.preventDefault();
        // Saving happens in dragend, including when the pointer ends on a gap.
    });
})();
</script>

    <div id="dmxPreviewModal" class="dmx-preview-modal" role="dialog" aria-modal="true" aria-labelledby="dmxPreviewTitle" hidden>
        <div class="dmx-preview-backdrop" data-preview-close></div>
        <div class="dmx-preview-dialog">
            <div class="dmx-preview-header">
                <span class="dmx-preview-title" id="dmxPreviewTitle">დოკუმენტის დათვალიერება</span>
                <div class="dmx-preview-tools">
                    <a id="dmxPreviewDownload" href="#" title="ჩამოტვირთვა">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg>
                        ჩამოტვირთვა
                    </a>
                    <button type="button" data-preview-close aria-label="დახურვა" title="დახურვა">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                </div>
            </div>
            <iframe id="dmxPreviewFrame" class="dmx-preview-frame" title="ფაილის ონლაინ დათვალიერება" referrerpolicy="no-referrer"></iframe>
        </div>
    </div>
    <script>
        (() => {
            const modal = document.getElementById('dmxPreviewModal');
            const frame = document.getElementById('dmxPreviewFrame');
            const name = document.getElementById('dmxPreviewTitle');
            const download = document.getElementById('dmxPreviewDownload');
            let previousFocus = null;

            document.addEventListener('click', event => {
                const trigger = event.target.closest('.dmx-preview-open');
                if (!trigger) return;
                previousFocus = trigger;
                name.textContent = trigger.dataset.fileName || 'დოკუმენტის დათვალიერება';
                download.href = trigger.dataset.downloadUrl;
                frame.src = trigger.dataset.previewUrl;
                modal.hidden = false;
                document.body.classList.add('dmx-preview-lock');
                modal.querySelector('[data-preview-close]:not(.dmx-preview-backdrop)').focus();
            });

            function closePreview() {
                if (modal.hidden) return;
                frame.removeAttribute('src');
                modal.hidden = true;
                document.body.classList.remove('dmx-preview-lock');
                previousFocus?.focus();
            }

            modal.querySelectorAll('[data-preview-close]').forEach(button => {
                button.addEventListener('click', closePreview);
            });

            document.addEventListener('keydown', event => {
                if (event.key === 'Escape') closePreview();
            });
        })();
    </script>


<script>
// Save checkbox changes without refreshing the folder page.
document.querySelectorAll('.dmx-completion-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', async () => {
        const desired = checkbox.checked;
        const card = checkbox.closest('.dmx-folder');
        const label = card.querySelector('[data-completion-label]');
        checkbox.disabled = true;

        try {
            const response = await fetch(@json(route('admin.documents.categories.completion')), {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': @json(csrf_token())
                },
                body: JSON.stringify({
                    branch_id: @json($selectedBranch?->id),
                    category_id: Number(checkbox.dataset.categoryId),
                    is_complete: desired
                })
            });

            const result = await response.json().catch(() => ({}));
            if (!response.ok || result.ok !== true) {
                throw new Error(result.message || 'სტატუსის შენახვა ვერ მოხერხდა.');
            }

            checkbox.checked = Boolean(result.is_complete);
            card.classList.toggle('dmx-completion-done', checkbox.checked);
            card.classList.toggle('dmx-completion-pending', !checkbox.checked);
            label.textContent = checkbox.checked ? '✓ სრულად შევსებულია' : '● შესავსებია';
        } catch (error) {
            checkbox.checked = !desired;
            alert(error.message || 'სტატუსის შენახვა ვერ მოხერხდა.');
        } finally {
            checkbox.disabled = false;
        }
    });
});
</script>

@endsection
