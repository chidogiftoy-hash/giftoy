{{-- 2026-12-13: ძველი გვერდის სტილები ხაზის დეტალისთვის (partials/details), უცვლელად --}}
    <style>
        /* Discrepancy workspace — isolated styles */
        .issues-page { --ud-ink:#18253d; --ud-muted:#8290a6; --ud-orange:#ff681f; --ud-line:#e9edf4; --ud-bg:#f5f7fb; }
        .issues-page .issues-layout{display:grid;grid-template-columns:minmax(0,1.68fr) minmax(350px,.94fr);gap:18px;align-items:start}
        .issues-page .issues-panel{background:#fff;border:1px solid var(--ud-line);border-radius:17px;min-width:0;box-shadow:0 7px 30px rgba(24,37,61,.035);overflow:hidden}
        .issues-page .issues-left{padding:22px}
        .issues-page{color:var(--ud-ink);font-size:13px}
        .issues-page .issues-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 20px}
        .issues-page .issues-heading h4{font-size:19px;font-weight:800;letter-spacing:-.5px;margin:0;display:flex;align-items:center;gap:9px}
        .issues-page .issues-count{background:#fff0e8;color:#ec5d18;border-radius:30px;padding:5px 10px;font-size:11px;font-weight:800}
        .issues-page .ud-heading-icon{width:39px;height:39px;display:inline-grid;place-items:center;border-radius:12px;background:#fff0e8;color:var(--ud-orange);font-size:18px}
        .issues-page .ud-subtitle{color:var(--ud-muted);font-size:11px;margin:6px 0 0}
        .issues-page .ud-top-strip{display:flex;align-items:center;justify-content:space-between;gap:15px;flex-wrap:wrap;background:linear-gradient(115deg,#14243d,#273d5c);color:#fff;border-radius:17px;padding:19px 23px;margin-bottom:18px;overflow:hidden;position:relative}
        .issues-page .ud-top-strip:after{content:'';position:absolute;width:210px;height:210px;border:38px solid rgba(255,255,255,.035);border-radius:50%;right:-40px;top:-110px;pointer-events:none}
        .issues-page .ud-top-strip h4{font-size:20px;font-weight:800;color:#fff;margin:0 0 5px}
        .issues-page .ud-top-strip p{font-size:12px;color:#c0cde0;margin:0}
        .issues-page .ud-top-mark{display:inline-flex;align-items:center;gap:7px;padding:9px 13px;border:1px solid rgba(255,255,255,.17);border-radius:10px;font-size:11px;font-weight:700;z-index:1}
        .issues-page .issues-filter-box{background:#f8faff;border:1px solid #eaf0f8;border-radius:13px;padding:16px;margin-bottom:18px}
        .issues-page .ud-filter-head{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;margin-bottom:13px}
        .issues-page .ud-filter-head i{color:var(--ud-orange);font-size:15px}
        .issues-page .form-control,.issues-page .form-select{background-color:#fff;border:1px solid #e4eaf2;border-radius:9px;min-height:41px;font-size:12px;color:#344158;box-shadow:none}
        .issues-page .form-control:focus,.issues-page .form-select:focus{border-color:#ffab7d;box-shadow:0 0 0 3px rgba(255,104,31,.10)}
        .issues-page .form-label{font-size:11px;color:#5c6980;font-weight:700;margin-bottom:6px}
        .issues-page .ud-search-wrap{position:relative}.ud-search-wrap>i{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#9aa7b8;font-size:15px}.ud-search-wrap .form-control{padding-left:37px!important}
        .issues-page .issue-orange-btn{border:1px solid var(--ud-orange);background:var(--ud-orange);color:#fff!important;border-radius:9px;padding:10px 16px;font-size:12px;font-weight:800;transition:.18s;display:inline-flex;align-items:center;justify-content:center;gap:7px}
        .issues-page .issue-orange-btn:hover{background:#e7560f;border-color:#e7560f;transform:translateY(-1px);box-shadow:0 5px 14px rgba(255,104,31,.21)}
        .issues-page .issue-orange-btn:disabled{opacity:.65;transform:none}
        .issues-page .ud-clear-btn{border:1px solid #e5eaf1;background:#fff;color:#62718a;font-size:12px;font-weight:700;border-radius:9px;padding:10px 14px;text-decoration:none}.ud-clear-btn:hover{background:#f0f4f8;color:#293951}
        .issues-page .issue-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:20px}
        .issues-page .issue-stat{min-width:0;border-radius:12px;padding:15px;display:flex;align-items:center;gap:11px;border:1px solid transparent}
        .issues-page .issue-stat i{width:39px;height:39px;border-radius:11px;display:grid;place-items:center;background:rgba(255,255,255,.74);font-size:18px;flex-shrink:0}
        .issues-page .issue-stat small{font-size:11px;color:#68788d;display:block;font-weight:700;line-height:1.4}.issue-stat strong{display:block;font-size:24px;font-weight:850;line-height:1.25;margin-top:2px}
        .issues-page .stat-total{background:#fff1eb;border-color:#ffe7dc;color:#ed6226}.stat-pending{background:#fff8e8;border-color:#ffefd1;color:#e3a018}.stat-review{background:#ecf4ff;border-color:#e0ecff;color:#477ae4}.stat-resolved{background:#eafaf0;border-color:#d9f6e3;color:#18a35e}
        .issues-page .ud-table-label{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 0 12px;font-size:13px;font-weight:800}.ud-table-label small{font-weight:600;font-size:11px;color:#9aa6b6}
        .issues-page .ud-table-shell{border:1px solid var(--ud-line);border-radius:12px;overflow:hidden}
        .issues-page .issues-table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:11px}
        .issues-page .issues-table thead th{padding:13px 12px;background:#f8fafc;color:#7c8ca0;border-bottom:1px solid var(--ud-line);text-transform:none;font-size:10px;font-weight:800}
        .issues-page .issues-table tbody td{padding:12px;vertical-align:middle;border-bottom:1px solid #f0f3f8;color:#3a4961}
        .issues-page .issues-table tbody tr:last-child td{border-bottom:0}
        .issues-page .issues-table tbody tr{cursor:pointer;transition:background .16s}
        .issues-page .issues-table tbody tr:hover{background:#fff8f4}
        .issues-page .issues-table tbody tr.active-row{background:#fff4ec;box-shadow:inset 3px 0 var(--ud-orange)}
        .issues-page .issue-product-cell{display:flex;align-items:center;gap:10px;min-width:195px;max-width:270px}.issue-product-cell img{width:44px;height:44px;object-fit:contain;border:1px solid #edf0f5;border-radius:9px;background:#fff;flex-shrink:0}
        .issues-page .issue-product-title{font-size:11px;font-weight:800;color:#26364c;white-space:normal;line-height:1.45}.issue-muted{font-size:10px;color:#94a0b1;margin-top:3px}
        .issues-page .issue-status{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:7px;font-size:10px;font-weight:800;white-space:nowrap}.issue-status:before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}
        .issues-page .status-pending{background:#ffebeb;color:#e55249}.status-done{background:#477ae4;color:white}.status-resolved{background:#e4f8ed;color:#159552}.status-rejected{background:#eef1f5;color:#78859b}
        .issues-page .issue-view-btn{background:#fff;border:1px solid #e5eaf0;color:#46566b;border-radius:8px;padding:7px 10px;font-size:11px;font-weight:700}.issue-view-btn:hover{background:var(--ud-orange);color:#fff;border-color:var(--ud-orange)}
        .issues-page .issues-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:15px;flex-wrap:wrap}.issues-page .pagination{margin:0}.issues-page .page-link{font-size:11px;color:#536174;border-color:#e5eaf1}.issues-page .active>.page-link{color:#fff;background:var(--ud-orange);border-color:var(--ud-orange)}
        .issues-page .issue-detail-panel{position:sticky;top:18px;min-height:600px}.issue-detail-header{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:18px 20px;border-bottom:1px solid var(--ud-line);background:linear-gradient(90deg,#fff,#fff9f5)}
        .issues-page .issue-detail-header strong{font-size:14px;font-weight:800;color:#26364c}.issue-detail-body{padding:20px}
        .issues-page .issue-close{border:1px solid #edf0f4;background:white;color:#7b899e;display:grid;place-items:center;width:30px;height:30px;border-radius:9px;font-size:20px}.issue-close:hover{background:#fff0e7;color:var(--ud-orange)}
        .issues-page .issue-qty-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:9px;background:#fff6ea;border:1px solid #ffeed8;border-radius:12px;margin:18px 0}
        .issues-page .issue-qty-summary>div{padding:10px 6px}.issue-qty-summary>div+div{border-left:1px solid #f6e6d0}.issue-qty-summary small{font-size:10px;line-height:1.5;color:#7b8290;display:block;min-height:30px}.issue-qty-summary strong{display:block;font-size:24px;font-weight:800;color:#25374f;margin-top:4px}
        .issues-page .issue-section-title{font-size:12px;font-weight:800;margin:22px 0 12px;color:#293950;display:flex;align-items:center;gap:6px}
        .issues-page .issue-photos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.issue-photos a{display:block;aspect-ratio:1;border:1px solid var(--ud-line);border-radius:10px;overflow:hidden}.issue-photos img{width:100%;height:100%;object-fit:cover;transition:transform .2s}.issue-photos a:hover img{transform:scale(1.08)}
        .issues-page .issue-attempt-table{width:100%;font-size:11px;border:1px solid var(--ud-line);border-radius:10px;overflow:hidden}.issue-attempt-table th{padding:10px 8px;background:#f7f9fc;color:#8390a4;font-size:10px}.issue-attempt-table td{padding:10px 8px;border-bottom:1px solid #edf0f4}
        @media(max-width:1250px){.issues-layout{grid-template-columns:minmax(0,1fr)}.issue-detail-panel{position:static}.issue-stats{grid-template-columns:repeat(4,minmax(0,1fr))}}
        @media(max-width:670px){.issues-left{padding:13px}.issue-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.issue-stat{padding:12px}.issue-detail-body{padding:13px}.ud-top-strip{padding:16px}.ud-top-strip h4{font-size:17px}.issues-heading h4{font-size:16px}}

        .issues-page .order-folder-meta { display:flex; gap:6px 15px; flex-wrap:wrap; margin-top:5px; font-size:11px; color:#64748b; }
        .issues-page .order-folder-actions { display:flex; gap:7px; align-items:center; flex-wrap:wrap; justify-content:flex-end; }
        .issues-page .order-export-btn { border:1px solid #dbe8de; border-radius:8px; padding:7px 10px; font-size:11px; font-weight:750; background:#eefbf2; color:#147d45; white-space:nowrap; }
        .issues-page .order-export-btn.export-minus { border-color:#f8d6d5; background:#fff0f0; color:#c23838; }
        .issues-page .order-export-btn:disabled { opacity:.45; cursor:not-allowed; }
        .issues-page .order-export-btn:not(:disabled):hover { filter:brightness(.96); }
        @media(max-width:767px) { .issues-page .order-folder-row td>div { align-items:flex-start!important; flex-wrap:wrap; } .issues-page .order-folder-actions { justify-content:flex-start; width:100%; padding-left:25px; } }
        .issues-page .order-resolve-btn { border:1px solid #16a34a; background:#ecfdf3; color:#15803d; border-radius:8px; padding:7px 10px; font-size:11px; font-weight:800; white-space:nowrap; }
        .issues-page .order-resolve-btn:disabled { opacity:.45; cursor:not-allowed; }
        .issues-page .order-resolve-btn:not(:disabled):hover { background:#dcfce7; }
        /* Order folders */
        .issues-page .order-folder-row { background:#f2f6fb; cursor:pointer; }
        .issues-page .order-folder-row:hover { background:#eaf1f9; }
        .issues-page .order-folder-row td { padding:15px 17px; border-block:1px solid #e2e9f2; }
        .issues-page .order-folder { display:flex; align-items:center; gap:12px; }
        .issues-page .order-folder-icon { font-size:24px; color:#eaaa32; }
        .issues-page .order-folder-title { font-size:13px; font-weight:800; color:#26364c; }
        .issues-page .order-folder-subtitle { font-size:10px; color:#8794a6; margin-top:3px; }
        .issues-page .order-folder-count { background:#fff; border:1px solid #e1e7ee; border-radius:20px; padding:5px 11px; font-size:11px; font-weight:700; color:#52637a; }
        .issues-page .order-folder-arrow { font-size:16px; color:#8794a6; }
        .issues-page .order-issue-row td:first-child { padding-left:25px; }
        .issues-page .order-folder-row:focus-visible { outline:2px solid #ff681f; outline-offset:-2px; }
        .issues-page .order-issue-row[hidden] { display:none !important; }

        /* Responsive issue workspace: preserve all columns and actions. */
        .issues-page .ud-table-shell { overflow-x:auto; -webkit-overflow-scrolling:touch; scrollbar-gutter:stable; }
        .issues-page .issues-table { min-width:960px; font-size:12px; }
        .issues-page .issues-table td:nth-child(7) { min-width:112px; font-variant-numeric:tabular-nums; color:#334155; }
        .issues-page .issues-table td:nth-child(7) .issue-muted { color:#64748b; font-size:12px; }
        .issues-page .issue-view-btn { min-height:42px; min-width:86px; white-space:nowrap; }
        .issues-page .issue-muted { color:#64748b; }
        .issues-page .issue-detail-panel { min-width:0; scroll-margin-top:90px; }
        .issues-page .issue-detail-body { overflow-wrap:anywhere; }
        .issues-page .issue-detail-product { align-items:flex-start!important; }
        .issues-page .issue-detail-product>div { min-width:0; }
        .issues-page .issue-detail-product img { flex-shrink:0; }
        .issues-page .issue-barcode { font-size:16px!important; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
        .issues-page .issue-qty-summary { grid-template-columns:repeat(3,minmax(0,1fr)); padding:8px; }
        .issues-page .issue-qty-editor { margin:14px 0 20px; padding:16px; background:#f8fafc; border:1px solid var(--ud-line); border-radius:12px; }
        .issues-page .issue-qty-editor label { display:block; margin-bottom:10px; font-size:13px; font-weight:700; color:#334155; }
        .issues-page #issueQtyControl { display:grid; grid-template-columns:48px minmax(0,1fr) 48px; gap:8px; width:100%; }
        .issues-page #issueQtyControl .btn { border:1px solid #d5deea; border-radius:10px; margin:0; min-height:48px; background:#fff; color:#334155; }
        .issues-page #issueQtyControl .btn:hover { background:#fff0e8; border-color:var(--ud-orange); }
        .issues-page #issueActualQuantity { width:100%; min-width:0; height:48px; border-radius:10px; margin:0; font-size:22px; font-variant-numeric:tabular-nums; background:#fff; color:#18253d; }
        .issues-page #saveIssueQuantity { min-height:46px; border-radius:10px; white-space:normal; font-size:13px; }
        .issues-page #issueQtyMessage { min-height:20px; }
        .issues-page button:focus-visible,.issues-page input:focus-visible { outline:3px solid #ffab7d; outline-offset:2px; }
        @media(max-width:1400px) {
            .issues-page .issues-layout { grid-template-columns:minmax(0,1fr); }
            .issues-page .issue-detail-panel { position:static; min-height:0; }
        }
        @media(max-width:767px) {
            .issues-page .issues-left,.issues-page .issue-detail-body { padding:12px; }
            .issues-page .issues-heading { flex-direction:column; align-items:flex-start; gap:6px; }
            .issues-page .issues-heading h4 { flex-wrap:wrap; font-size:16px; }
            .issues-page .issue-stats { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
            .issues-page .issue-stat { padding:10px; gap:8px; }
            .issues-page .issue-stat i { width:30px; height:30px; font-size:16px; }
            .issues-page .ud-top-strip { padding:15px; }
            .issues-page .ud-top-strip h4 { font-size:17px; line-height:1.5; }
            .issues-page .ud-table-label { flex-wrap:wrap; }
            .issues-page .ud-table-shell { border:0; border-radius:0; overflow:visible; }
            .issues-page .issues-table { display:block; min-width:0; width:100%; white-space:normal; }
            .issues-page .issues-table thead,.issues-page .issues-table tbody { display:block; width:100%; }
            .issues-page .issues-table thead tr { display:block; }
            .issues-page .issues-table thead th { display:none; }
            .issues-page .issues-table thead th:first-child { display:block; border:0; background:transparent; padding:8px 0 12px; }
            .issues-page .issues-table thead th:first-child::after { content:' ყველა საკითხის მონიშვნა'; }
            .issues-page .order-folder-row { display:block; margin:8px 0; border-radius:10px; }
            .issues-page .order-folder-row td { display:block; padding:12px 8px; border-radius:10px; white-space:normal; }
            .issues-page .order-folder { gap:7px; min-width:0; }
            .issues-page .order-folder-title { font-size:12px; overflow-wrap:anywhere; }
            .issues-page .order-folder-subtitle { font-size:10px; }
            .issues-page .order-folder-count { padding:5px 7px; white-space:nowrap; }
            .issues-page .order-folder-row td>div>div:last-child { gap:6px!important; }
            .issues-page .issues-table .order-issue-row { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 12px; padding:12px; margin:10px 0; border:1px solid var(--ud-line); border-radius:12px; background:#fff; }
            .issues-page .issues-table .order-issue-row[hidden] { display:none!important; }
            .issues-page .issues-table .order-issue-row td { display:block; min-width:0; padding:10px 0; border:0; overflow-wrap:anywhere; }
            .issues-page .order-issue-row td::before { content:attr(data-label); display:block; color:#64748b; font-size:11px; margin-bottom:5px; font-weight:600; }
            .issues-page .order-issue-row td:first-child { grid-column:1/-1; border-bottom:1px solid var(--ud-line); padding:0 0 10px; }
            .issues-page .order-issue-row td:first-child::before,.issues-page .order-issue-row td:last-child::before { display:none; }
            .issues-page .order-issue-row td:nth-child(4) { grid-column:1/-1; grid-row:2; }
            .issues-page .issue-product-cell { min-width:0; max-width:none; align-items:flex-start; }
            .issues-page .issue-product-cell>div { min-width:0; }
            .issues-page .issue-product-title { font-size:13px; }
            .issues-page .order-issue-row td:last-child { grid-column:1/-1; padding-bottom:0; }
            .issues-page .issue-view-btn { width:100%; }
            .issues-page .form-control,.issues-page .form-select { font-size:16px; }
            .issues-page .select2-container { max-width:100%; }
            .issues-page .issue-detail-header { padding:14px 12px; }
            .issues-page .issue-photos { grid-template-columns:repeat(3,minmax(0,1fr)); }
            .issues-page .issue-transfer-details>[class*=col-] { flex:0 0 100%; max-width:100%; }
            .issues-page .issue-qty-summary small { font-size:11px; min-height:34px; }
            .issues-page .issue-qty-summary strong { font-size:23px; overflow-wrap:anywhere; }
            .issues-page .issue-detail-product .issue-status { float:none!important; margin-bottom:8px; }
        }

        /* The existing detail panel is moved, never duplicated. */
        #issueMobileModal .modal-dialog { margin:12px; height:calc(100vh - 24px); height:calc(100dvh - 24px); max-width:none; }
        #issueMobileModal .issue-detail-panel { display:flex; flex-direction:column; min-height:0; max-height:100%; width:100%; position:static; margin:0; }
        #issueMobileModal .issue-detail-header { flex-shrink:0; }
        #issueMobileModal .issue-detail-body { flex:1 1 auto; min-height:0; overflow-y:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; }
        #issueMobileModal .issue-close { width:44px; height:44px; flex-shrink:0; }
        @media(max-width:767px) {
            .issues-layout>#issueDetailPanel { display:none; }
        }


        /* სხვაობის მიხედვით შეფერილი მწკრივები */
        .issues-page .issues-table tbody tr.issue-plus { background:#effbf3; box-shadow:inset 4px 0 #22c55e; }
        .issues-page .issues-table tbody tr.issue-plus:hover { background:#e2f7e9; }
        .issues-page .issues-table tbody tr.issue-minus { background:#fff1f1; box-shadow:inset 4px 0 #ef4444; }
        .issues-page .issues-table tbody tr.issue-minus:hover { background:#ffe5e5; }

        /* არჩეული მწკრივი: ფერი რჩება, ნარინჯისფერი მარკერით */
        .issues-page .issues-table tbody tr.issue-plus.active-row { background:#d6f3e0; box-shadow:inset 4px 0 #ff681f; }
        .issues-page .issues-table tbody tr.issue-minus.active-row { background:#ffdcdc; box-shadow:inset 4px 0 #ff681f; }

        .issues-page .issue-difference { font-weight:800; }
        .issues-page .issue-diff-plus { color:#15803d; }
        .issues-page .issue-diff-minus { color:#dc2626; }
        .issues-page .issue-diff-zero { color:#64748b; }

        @media(max-width:767px) {
            .issues-page .issues-table tbody tr.order-issue-row.issue-plus { border-color:#bbf0cd; }
            .issues-page .issues-table tbody tr.order-issue-row.issue-minus { border-color:#fecaca; }
        }
    </style>
