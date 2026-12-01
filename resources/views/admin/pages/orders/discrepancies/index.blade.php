@extends('admin.layouts.app')

@push('css')
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">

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
@endpush

@section('content')

    <link href="https://cdn.jsdelivr.net/npm/select2@4.0.13/dist/css/select2.min.css" rel="stylesheet">

    <script src="https://cdn.jsdelivr.net/npm/select2@4.0.13/dist/js/select2.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">უზუსტობების მართვა</h4>


                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-body">

                            <div class="issues-page">
                                <div class="ud-top-strip">
                                    <div>
                                        <h4><i class="bi bi-shield-exclamation me-2"></i>უზუსტობების მართვის პანელი</h4>
                                        <p>შეკვეთების რაოდენობრივი შეუსაბამობების კონტროლი და დამუშავება</p>
                                    </div>
                                    <span class="ud-top-mark"><i class="bi bi-clipboard-data"></i> საკითხების მონიტორინგი</span>
                                </div>
                                <div class="issues-layout">

                                    {{-- LEFT --}}
                                    <div class="issues-panel issues-left">

                                        <div class="issues-heading">
                                            <h4>
                                                <span class="ud-heading-icon"><i class="bi bi-list-check"></i></span>
                                                უზუსტობების საკითხები
                                                <span class="issues-count">
                                            {{ $statistics->total ?? 0 }}
                                        </span>
                                            </h4>
                                            <span class="ud-subtitle">მოძებნე და მართე დაფიქსირებული განსხვავებები</span>
                                        </div>

                                        {{-- FILTERS --}}
                                        <form method="GET" action="{{ route('admin.discrepancies.index') }}">

                                            <div class="issues-filter-box">
                                                <div class="ud-filter-head"><i class="bi bi-sliders2"></i> ფილტრები და ძებნა</div>
                                                <div class="row g-2">

                                                    <div class="col-12 ud-search-wrap">
                                                        <i class="bi bi-search"></i>
                                                        <input
                                                                type="text"
                                                                name="search"
                                                                class="form-control"
                                                                value="{{ request('search') }}"
                                                                placeholder="ძებნა პროდუქტის დასახელებით, შტრიხკოდით ან შეკვეთის ნომრით..."
                                                        >
                                                    </div>

                                                    <div class="col-md-6">
                                                        <label class="form-label">გამგზავნი საწყობი</label>
                                                        <select name="sender_stock_id" class="form-select stock-select">
                                                            <option value="">ყველა</option>
                                                            @foreach($stocks as $stock)
                                                                <option
                                                                        value="{{ $stock->id }}"
                                                                        @selected(request('sender_stock_id') == $stock->id)
                                                                >
                                                                    {{ $stock->title ?? $stock->address ?? ('საწყობი #' . $stock->id) }}
                                                                </option>
                                                            @endforeach
                                                        </select>
                                                    </div>

                                                    <div class="col-md-6">
                                                        <label class="form-label">მიმღები საწყობი</label>
                                                        <select name="receiver_stock_id" class="form-select stock-select">
                                                            <option value="">ყველა</option>
                                                            @foreach($stocks as $stock)
                                                                <option
                                                                        value="{{ $stock->id }}"
                                                                        @selected(request('receiver_stock_id') == $stock->id)
                                                                >
                                                                    {{ $stock->title ?? $stock->address ?? ('საწყობი #' . $stock->id) }}
                                                                </option>
                                                            @endforeach
                                                        </select>
                                                    </div>

                                                    @php
                                                        $selectedStatuses = request()->has('status')
                                                            ? (array) request('status')
                                                            : ['pending', 'done'];
                                                    @endphp

                                                    <div class="col-md-4">
                                                        <label class="form-label">სტატუსი</label>

                                                        <select name="status[]"
                                                                class="form-select status-select"
                                                                multiple>

                                                            <option value="pending"
                                                                    @selected(in_array('pending', $selectedStatuses))>
                                                                ახალი
                                                            </option>

                                                            <option value="done"
                                                                    @selected(in_array('done', $selectedStatuses))>
                                                                შესრულებული
                                                            </option>

                                                            <option value="resolved"
                                                                    @selected(in_array('resolved', $selectedStatuses))>
                                                                დასრულებული
                                                            </option>

                                                            <option value="rejected"
                                                                    @selected(in_array('rejected', $selectedStatuses))>
                                                                უარყოფილი
                                                            </option>
                                                        </select>
                                                    </div>

                                                    <div class="col-md-4">
                                                        <label class="form-label">თარიღიდან</label>
                                                        <input type="date" name="date_from"
                                                               class="form-control"
                                                               value="{{ request('date_from') }}">
                                                    </div>

                                                    <div class="col-md-4">
                                                        <label class="form-label">თარიღამდე</label>
                                                        <input type="date" name="date_to"
                                                               class="form-control"
                                                               value="{{ request('date_to') }}">
                                                    </div>

                                                    <div class="col-12 d-flex gap-2 justify-content-end mt-3">
                                                        <a
                                                                href="{{ route('admin.discrepancies.index') }}"
                                                                class="ud-clear-btn"
                                                        >
                                                            გასუფთავება
                                                        </a>

                                                        <button type="submit" class="issue-orange-btn">
                                                            <i class="bi bi-search"></i>
                                                            ძებნა
                                                        </button>
                                                    </div>

                                                </div>
                                            </div>
                                        </form>

                                        {{-- STATS --}}
                                        <div class="issue-stats">
                                            <div class="issue-stat stat-total">
                                                <i class="bi bi-file-earmark-text-fill"></i>
                                                <div>
                                                    <small>სულ საკითხები</small>
                                                    <strong>{{ $statistics->total ?? 0 }}</strong>
                                                </div>
                                            </div>

                                            <div class="issue-stat stat-pending">
                                                <i class="bi bi-exclamation-circle-fill"></i>
                                                <div>
                                                    <small>ახალი</small>
                                                    <strong>{{ $statistics->pending ?? 0 }}</strong>
                                                </div>
                                            </div>

                                            <div class="issue-stat stat-review">
                                                <i class="bi bi-clock-history"></i>
                                                <div>
                                                    <small>შესრულებული</small>
                                                    <strong>{{ $statistics->done ?? 0 }}</strong>
                                                </div>
                                            </div>

                                            <div class="issue-stat stat-resolved">
                                                <i class="bi bi-check-circle-fill"></i>
                                                <div>
                                                    <small>დასრულებული</small>
                                                    <strong>{{ $statistics->resolved ?? 0 }}</strong>
                                                </div>
                                            </div>
                                        </div>

                                        {{-- TABLE --}}
                                        {{--                                        <div class="ud-table-label"><span><i class="bi bi-grid-3x3-gap me-2" style="color:#ff681f"></i>საკითხების სია</span><small>აირჩიე ჩანაწერი დეტალების სანახავად</small></div>--}}
                                        <div class="ud-table-label">
    <span>
        <i class="bi bi-grid-3x3-gap me-2" style="color:#ff681f"></i>
        საკითხების სია
    </span>

                                            <div class="d-flex align-items-center gap-2">
        <span id="selectedIssueCount" class="text-muted">
            მონიშნულია: 0
        </span>

                                                <button type="button"
                                                        id="exportSelectedIssues"
                                                        class="btn btn-success btn-sm"
                                                        disabled>
                                                    <i class="bi bi-file-earmark-excel me-1"></i>
                                                    Excel-ში ექსპორტი
                                                </button>
                                            </div>
                                        </div>
                                        <div class="table-responsive ud-table-shell">
                                            <table class="issues-table">
                                                <thead>
                                                <tr>
                                                    <th><input type="checkbox" id="selectAllIssues" class="form-check-input me-1" aria-label="გვერდზე ყველა საკითხის მონიშვნა"> #</th>
                                                    <th>რაოდენობა</th>
                                                    <th>მიმღები - გამგზავნი</th>
                                                    <th>პროდუქტი</th>
                                                   {{-- th></th>
                                                    
                                                    <th>სტატუსი</th>
                                                    
                                                    --}} 


                                                   
                                                    <th>თარიღი</th>
                                                    <th></th>
                                                </tr>
                                                </thead>

                                                <tbody>
                                                @php
                                                    $statusNames = [
                                                        'pending' => 'ახალი',
                                                        'done' => 'შესრულებული',
                                                        'resolved' => 'დასრულებული',
                                                        'rejected' => 'უარყოფილი',
                                                    ];
                                                    // Group only the records returned by the current paginator page.
                                                    $groupedIssues = $discrepancies->getCollection()->groupBy('order_id');
                                                @endphp
                                                @forelse($groupedIssues as $orderId => $orderIssues)
                                                    @php
                                                        $folderKey = $orderId === '' || $orderId === null ? 'unknown' : (string) $orderId;
                                                        $senderNames = $orderIssues->map(fn($item) => $item->senderStock->title ?? $item->senderStock->address ?? '—')->unique()->implode(', ');
                                                        $receiverNames = $orderIssues->map(fn($item) => $item->receiverStock->title ?? $item->receiverStock->address ?? '—')->unique()->implode(', ');
                                                        $minusCount = $orderIssues->filter(fn($item) => ($item->actual_quantity - $item->expected_quantity) < 0)->count();
                                                        $plusCount = $orderIssues->filter(fn($item) => ($item->actual_quantity - $item->expected_quantity) > 0)->count();
                                                    @endphp
                                                    <tr class="order-folder-row"
                                                        data-folder="{{ $folderKey }}"
                                                        role="button"
                                                        tabindex="0"
                                                        aria-expanded="false">
                                                        <td colspan="8">
                                                            <div class="d-flex align-items-center justify-content-between gap-2">
                                                                <div class="order-folder">
                                                                    <input type="checkbox"
                                                                           class="form-check-input order-folder-checkbox"
                                                                           data-folder-checkbox="{{ $folderKey }}"
                                                                           aria-label="შეკვეთა #{{ $orderId ?: 'უცნობი' }} - ყველა საკითხის მონიშვნა"
                                                                           title="შეკვეთის ყველა საკითხის მონიშვნა">
                                                                    <i class="bi bi-folder-fill order-folder-icon"></i>
                                                                    <div>
                                                                        <div class="order-folder-title">შეკვეთა #{{ $orderId ?: 'უცნობი' }}</div>
                                                                        <div class="order-folder-subtitle">საკითხები მიმდინარე გვერდზე</div>
                                                                        <div class="order-folder-meta">
                                                                            <span><strong>გამგზავნი:</strong> {{ $senderNames }}</span>
                                                                            <span><strong>მიმღები:</strong> {{ $receiverNames }}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div class="order-folder-actions">
                                                                    <span class="order-folder-count">{{ $orderIssues->count() }} საკითხი</span>
                                                                    <button type="button" class="order-export-btn export-minus"
                                                                            data-export-folder="{{ $folderKey }}" data-export-sign="minus"
                                                                            data-export-order="{{ $orderId ?: 'unknown' }}"
                                                                            @disabled($minusCount === 0)
                                                                            title="ამ შეკვეთის უარყოფითი სხვაობები Excel-ში">
                                                                        <i class="bi bi-file-earmark-excel"></i> მინუსები ({{ $minusCount }})
                                                                    </button>
                                                                    <button type="button" class="order-export-btn export-plus"
                                                                            data-export-folder="{{ $folderKey }}" data-export-sign="plus"
                                                                            data-export-order="{{ $orderId ?: 'unknown' }}"
                                                                            @disabled($plusCount === 0)
                                                                            title="ამ შეკვეთის დადებითი სხვაობები Excel-ში">
                                                                        <i class="bi bi-file-earmark-excel"></i> პლუსები ({{ $plusCount }})
                                                                    </button>
                                                                    <button type="button" class="order-resolve-btn"
                                                                            data-resolve-folder="{{ $folderKey }}"
                                                                            data-resolve-order="{{ $orderId }}"
                                                                            disabled
                                                                            title="მხოლოდ ამ შეკვეთაში მონიშნული საკითხების დასრულება">
                                                                        <i class="bi bi-check2-circle"></i> მონიშნულის დასრულება (0)
                                                                    </button>
                                                                    <i class="bi bi-chevron-right order-folder-arrow"></i>
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    @foreach($orderIssues as $issue)
                                                        @php
                                                            $difference = $issue->actual_quantity - $issue->expected_quantity;
                                                        @endphp
                                                        <tr
                                                                class="issue-row order-issue-row {{ $difference > 0 ? 'issue-plus' : ($difference < 0 ? 'issue-minus' : '') }}"
                                                                data-folder-item="{{ $folderKey }}"
                                                                hidden
                                                                data-url="{{ route('admin.discrepancies.show', $issue->id) }}"
                                                                data-id="{{ $issue->id }}"
                                                                tabindex="0"
                                                                role="button"
                                                        >
                                                            <td data-label="საკითხი"><i class="bi bi-file-earmark-text text-muted me-1"></i>#{{ $issue->id }}
                                                                <input type="checkbox"
                                                                       class="form-check-input issue-checkbox"
                                                                       value="{{ $issue->id }}"
                                                                       data-barcode="{{ $issue->product->barcode ?? '' }}"
                                                                       data-difference="{{ $difference }}"
                                                                       data-status="{{ $issue->status }}"
                                                                       aria-label="საკითხი #{{ $issue->id }} მონიშვნა">
                                                                       <br />
                                                                       {{ $issue->created_at?->format('d.m.Y') }}
                                                                <div class="issue-muted">
                                                                    {{ $issue->created_at?->format('H:i') }}
                                                                </div>
                                                            </td>
                                                            <td data-label="რაოდენობა">
                                                                <strong class="issue-expected-qty">{{ $issue->expected_quantity }}</strong>
                                                                /
                                                                <strong class="issue-muted issue-actual-qty">{{ $issue->actual_quantity }}</strong>

                                                                <div class="issue-muted">
                                                                    სხვაობა:
                                                                    <span class="issue-difference {{ $difference > 0 ? 'issue-diff-plus' : ($difference < 0 ? 'issue-diff-minus' : 'issue-diff-zero') }}"
                                                                          style="font-size: 16px">{{ $difference > 0 ? '+' : '' }}{{ $difference }}</span>
                                                                </div>
                                                                <br />
                                                                <span class="issue-status status-{{ $issue->status }}">
                                                        {{ $statusNames[$issue->status] ?? $issue->status }}
                                                    </span>
                                                            </td>
                                                            <td data-label="გამგზავნი - მიმღები">
                                                                    {{ $issue->senderStock->title
                                                                    ?? $issue->senderStock->address
                                                                    ?? '—' }}

                                                                    <br />
                                                                {{ $issue->receiverStock->title
                                                                ?? $issue->receiverStock->address
                                                                ?? '—' }}
                                                            </td>
                                                            <td data-label="პროდუქტი">
                                                                <div class="issue-product-cell" style="display: block;max-width:50px;">
                                                                    <img
                                                                            src="{{ $issue->product->get_image ?? '' }}"
                                                                            alt="პროდუქტი"
                                                                            loading="lazy"
                                                                    >
                                                              

                                                                    <div>
                                                                        <div class="issue-product-title">
                                                                            {{ $issue->product->title ?? 'პროდუქტი' }}
                                                                        </div>
                                                                        <div class="issue-muted">
                                                                            {{ $issue->product->barcode ?? '' }}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>

                                                            {{-- 
                                                            <td data-label="გამგზავნი">
                                                             
                                                            </td>
                                                                --}}




                                                                {{--
                                                            <td data-label="სტატუსი">
                                                  
                                                            </td>
                                                            --}}

                                                            {{-- 
                                                            <td data-label="თარიღი">
                                                               
                                                            </td>
                                                            --}}

                                                            <td data-label="მოქმედება">
                                                                <button type="button" class="issue-view-btn">
                                                                    <i class="bi bi-eye"></i> ნახვა
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    @endforeach
                                                @empty
                                                    <tr>
                                                        <td colspan="8" class="text-center py-5 text-muted">
                                                            <i class="bi bi-inbox fs-2 d-block mb-2"></i>
                                                            საკითხები ვერ მოიძებნა
                                                        </td>
                                                    </tr>
                                                @endforelse
                                                </tbody>
                                            </table>
                                        </div>

                                        <div class="issues-footer">
                                            <small class="text-muted">
                                                სულ {{ $discrepancies->total() }} საკითხი
                                            </small>

                                            {{ $discrepancies->onEachSide(1)->links('pagination::bootstrap-5') }}
                                        </div>

                                    </div>

                                    {{-- RIGHT --}}
                                    <div class="issues-panel issue-detail-panel" id="issueDetailPanel">

                                        <div class="issue-detail-header">
                                            <strong id="issueDetailTitle">საკითხის დეტალები</strong>

                                            <button type="button" id="closeIssueDetail" class="issue-close">
                                                &times;
                                            </button>
                                        </div>

                                        <div id="issueDetailContent" class="issue-detail-body">
                                            <div class="text-center text-muted py-5">
                                                <i class="bi bi-file-earmark-text fs-1 d-block mb-3"></i>
                                                აირჩიეთ საკითხი მარცხენა სიიდან
                                            </div>
                                        </div>

                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        @endsection

        @push('js')
            <script>


                $('.status-select').select2({
                    width: '100%',
                    placeholder: 'აირჩიეთ სტატუსები',
                    closeOnSelect: false
                });
                $(function () {

                    const selectedIssues = new Map();

                    function updateExportButton() {
                        const count = selectedIssues.size;

                        $('#selectedIssueCount').text('მონიშნულია: ' + count);
                        $('#exportSelectedIssues').prop('disabled', count === 0);

                        const total = $('.issue-checkbox').length;
                        const checked = $('.issue-checkbox:checked').length;

                        $('#selectAllIssues')
                            .prop('checked', total > 0 && total === checked)
                            .prop('indeterminate', checked > 0 && checked < total);

                        // თითოეული შეკვეთის checkbox ასახავს მხოლოდ თავისი საკითხების მდგომარეობას
                        $('.order-folder-checkbox').each(function () {
                            const folderId = String($(this).attr('data-folder-checkbox'));
                            const items = $('.issue-checkbox').filter(function () {
                                return String($(this).closest('.order-issue-row').attr('data-folder-item')) === folderId;
                            });
                            const marked = items.filter(':checked').length;
                            $(this)
                                .prop('checked', items.length > 0 && marked === items.length)
                                .prop('indeterminate', marked > 0 && marked < items.length);
                        });

                        $('.order-resolve-btn').each(function () {
                            const folderId = String($(this).attr('data-resolve-folder'));
                            const eligible = $('.issue-checkbox:checked').filter(function () {
                                const row = $(this).closest('.order-issue-row');
                                return String(row.attr('data-folder-item')) === folderId &&
                                    ['pending', 'done'].includes(String($(this).attr('data-status')));
                            });
                            $(this)
                                .prop('disabled', eligible.length === 0)
                                .html('<i class="bi bi-check2-circle"></i> მონიშნულის დასრულება (' + eligible.length + ')');
                        });
                    }

                    // თითოეული შეკვეთის ორი დამოუკიდებელი XLSX ექსპორტი.
                    // ღილაკები ექსპორტს აკეთებს მიმდინარე გვერდის ყველა შესაბამის ჩანაწერზე,
                    // მონიშვნის მდგომარეობის მიუხედავად.
                    $(document).on('click keydown', '.order-export-btn', function (e) {
                        e.stopPropagation();
                    });

                    $(document).on('click', '.order-export-btn', function (e) {
                        e.preventDefault();
                        const folder = String($(this).attr('data-export-folder'));
                        const sign = String($(this).attr('data-export-sign'));
                        const order = String($(this).attr('data-export-order'));
                        const records = [];

                        $('.order-issue-row').filter(function () {
                            return String($(this).attr('data-folder-item')) === folder;
                        }).each(function () {
                            const checkbox = $(this).find('.issue-checkbox');
                            const difference = Number(checkbox.attr('data-difference'));
                            if (!Number.isFinite(difference)) return;
                            if ((sign === 'minus' && difference < 0) || (sign === 'plus' && difference > 0)) {
                                records.push({
                                    barcode: String(checkbox.attr('data-barcode') ?? ''),
                                    difference: difference
                                });
                            }
                        });

                        if (records.length === 0) {
                            Swal.fire({icon:'info', text:'ამ შეკვეთაში შესაბამისი სხვაობა არ მოიძებნა.'});
                            return;
                        }
                        if (typeof XLSX === 'undefined') {
                            Swal.fire({icon:'error', text:'Excel ბიბლიოთეკა ვერ ჩაიტვირთა. შეამოწმეთ ინტერნეტკავშირი.'});
                            return;
                        }

                        const data = [['შტრიხ-კოდი', 'რაოდენობა'], ...records.map(x => [x.barcode, Math.abs(x.difference)])];
                        const worksheet = XLSX.utils.aoa_to_sheet(data);
                        worksheet['!cols'] = [{wch:24}, {wch:15}];
                        // პირველი სვეტი ყოველთვის ტექსტია, რომ წამყვანი ნულები არ დაიკარგოს.
                        for (let row = 1; row < data.length; row++) {
                            const cell = worksheet[XLSX.utils.encode_cell({r:row, c:0})];
                            if (cell) { cell.t = 's'; cell.v = data[row][0]; cell.z = '@'; }
                        }
                        const workbook = XLSX.utils.book_new();
                        XLSX.utils.book_append_sheet(workbook, worksheet, sign === 'minus' ? 'მინუსები' : 'პლუსები');
                        XLSX.writeFile(workbook, `order_${order}_${sign}.xlsx`);
                    });

                    // შეკვეთის ფარგლებში მხოლოდ მონიშნული საკითხების დასრულება.
                    $(document).on('click keydown', '.order-resolve-btn', function (e) {
                        e.stopPropagation();
                    });

                    $(document).on('click', '.order-resolve-btn', async function () {
                        const button = $(this);
                        if (button.prop('disabled')) return;

                        const folderId = String(button.attr('data-resolve-folder'));
                        const orderId = String(button.attr('data-resolve-order'));
                        const ids = $('.issue-checkbox:checked').filter(function () {
                            return String($(this).closest('.order-issue-row').attr('data-folder-item')) === folderId &&
                                ['pending', 'done'].includes(String($(this).attr('data-status')));
                        }).map(function () { return Number($(this).val()); }).get();

                        if (!ids.length || !orderId) return;

                        const confirm = await Swal.fire({
                            title: 'საკითხების დასრულება',
                            text: 'შეკვეთა #' + orderId + ' — დასრულებული სტატუსი მიენიჭება ' + ids.length + ' მონიშნულ საკითხს. გააგრძელოთ?',
                            icon: 'question',
                            showCancelButton: true,
                            confirmButtonText: 'დიახ, დასრულება',
                            cancelButtonText: 'გაუქმება',
                            confirmButtonColor: '#16a34a'
                        });
                        if (!confirm.isConfirmed) return;

                        button.prop('disabled', true).text('მიმდინარეობს...');
                        $.ajax({
                            url: @json(route('admin.discrepancies.bulk-resolve')),
                            type: 'PATCH',
                            data: {
                                _token: @json(csrf_token()),
                                order_id: orderId,
                                issue_ids: ids
                            },
                            success: function (res) {
                                Swal.fire({ icon: 'success', title: 'დასრულებულია',
                                    text: res.message || 'საკითხების სტატუსი განახლდა.'
                                }).then(() => location.reload());
                            },
                            error: function (xhr) {
                                Swal.fire({ icon: 'error', title: 'შეცდომა',
                                    text: xhr.responseJSON?.message || 'სტატუსის განახლება ვერ მოხერხდა.' });
                                updateExportButton();
                            }
                        });
                    });

                    // Checkbox-ზე დაჭერამ არ უნდა გახსნას დეტალები
                    $(document).on('click keydown', '.issue-checkbox, #selectAllIssues, .order-folder-checkbox', function (e) {
                        e.stopPropagation();
                    });

                    // ერთი საკითხის მონიშვნა
                    $(document).on('change', '.issue-checkbox', function () {
                        const id = String($(this).val());

                        if (this.checked) {
                            selectedIssues.set(id, {
                                barcode: String($(this).attr('data-barcode') ?? ''),
                                difference: Number($(this).attr('data-difference') ?? 0)
                            });
                        } else {
                            selectedIssues.delete(id);
                        }

                        updateExportButton();
                    });

                    // მხოლოდ ამ შეკვეთის ყველა საკითხის მონიშვნა / მოხსნა
                    $(document).on('change', '.order-folder-checkbox', function () {
                        const folderId = String($(this).attr('data-folder-checkbox'));
                        const checked = this.checked;

                        $('.issue-checkbox').filter(function () {
                            return String($(this).closest('.order-issue-row').attr('data-folder-item')) === folderId;
                        }).each(function () {
                            $(this).prop('checked', checked).trigger('change');
                        });
                    });

                    // ყველა საკითხის მონიშვნა / მოხსნა
                    $('#selectAllIssues').on('change', function () {
                        const checked = this.checked;

                        $('.issue-checkbox').each(function () {
                            $(this).prop('checked', checked).trigger('change');
                        });
                    });

                    // Excel-ში ექსპორტი
                    $('#exportSelectedIssues').on('click', function () {

                        if (selectedIssues.size === 0) {
                            Swal.fire({
                                icon: 'warning',
                                text: 'გთხოვთ, მონიშნოთ მინიმუმ ერთი პროდუქტი.'
                            });
                            return;
                        }

                        const rows = [
                            ['შტრიხ-კოდი', 'რაოდენობა']
                        ];

                        selectedIssues.forEach(function (item) {
                            const barcode = String(item.barcode ?? '');

                            rows.push([
                                '="' + barcode + '"',
                                Math.abs(item.difference)
                            ]);
                        });

                        function escapeCSV(value) {
                            return '"' + String(value).replace(/"/g, '""') + '"';
                        }

                        const csv = rows
                            .map(row => row.map(escapeCSV).join(','))
                            .join('\r\n');

                        const blob = new Blob(
                            ['\uFEFF' + csv],
                            { type: 'text/csv;charset=utf-8;' }
                        );

                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');

                        link.href = url;
                        link.download = 'discrepancies.csv';

                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);

                        URL.revokeObjectURL(url);
                    });
                    updateExportButton();

                });


                $(document).ready(function () {
                    $('.stock-select').select2({
                        width: '100%',
                        allowClear: true,
                        placeholder: function () {
                            return $(this).data('placeholder');
                        },
                        language: {
                            noResults: function () {
                                return 'საწყობი ვერ მოიძებნა';
                            },
                            searching: function () {
                                return 'მიმდინარეობს ძებნა...';
                            }
                        }
                    });
                });
                $(function () {
                    function setFolderOpen(folder, open) {
                        const folderId = folder.attr('data-folder');
                        const rows = $('.order-issue-row').filter(function () {
                            return $(this).attr('data-folder-item') === folderId;
                        });
                        rows.prop('hidden', !open);
                        folder.attr('aria-expanded', String(open));
                        folder.find('.order-folder-icon')
                            .toggleClass('bi-folder-fill', !open)
                            .toggleClass('bi-folder2-open', open);
                        folder.find('.order-folder-arrow')
                            .toggleClass('bi-chevron-right', !open)
                            .toggleClass('bi-chevron-down', open);
                    }

                    $(document).on('click', '.order-folder-row', function () {
                        const folder = $(this);
                        setFolderOpen(folder, folder.attr('aria-expanded') !== 'true');
                    });

                    $(document).on('keydown', '.order-folder-row', function (e) {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            $(this).trigger('click');
                        }
                    });

                    $('.order-folder-row').each(function () {
                        setFolderOpen($(this), false);
                    });
                });
                $(function () {

                    let detailRequest = null;
                    const detailPanel = document.getElementById('issueDetailPanel');
                    const detailAnchor = document.createComment('issue detail panel location');
                    detailPanel.before(detailAnchor);
                    const mobileModalElement = document.createElement('div');
                    mobileModalElement.id = 'issueMobileModal';
                    mobileModalElement.className = 'modal fade issues-page';
                    mobileModalElement.tabIndex = -1;
                    mobileModalElement.setAttribute('aria-labelledby', 'issueDetailTitle');
                    mobileModalElement.setAttribute('aria-hidden', 'true');
                    mobileModalElement.innerHTML = '<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable"></div>';
                    document.body.appendChild(mobileModalElement);
                    const mobileModal = bootstrap.Modal.getOrCreateInstance(mobileModalElement);
                    const mobileMedia = window.matchMedia('(max-width: 767px)');
                    const closeDetailButton = document.getElementById('closeIssueDetail');
                    closeDetailButton.setAttribute('aria-label', 'დეტალების დახურვა');
                    mobileModalElement.addEventListener('hidden.bs.modal', function () {
                        detailPanel.classList.remove('modal-content');
                        detailAnchor.after(detailPanel);
                    });
                    mobileMedia.addEventListener('change', function (event) {
                        if (!event.matches) mobileModal.hide();
                    });

                    function loadIssue(row, scrollOnMobile = true) {
                        const url = row.data('url');
                        const id = row.data('id');

                        $('.issue-row').removeClass('active-row');
                        row.addClass('active-row');

                        $('#issueDetailTitle').text('საკითხი #' + id);

                        $('#issueDetailContent').html(`
            <div class="text-center py-5">
                <div class="spinner-border text-warning"></div>
                <div class="mt-2 text-muted">იტვირთება...</div>
            </div>
        `);

                        if (detailRequest) detailRequest.abort();
                        detailRequest = $.ajax({
                            url: url,
                            type: 'GET',

                            success: function(html) {
                                $('#issueDetailContent').html(html);
                            },

                            error: function(xhr) {
                                if (xhr.statusText === 'abort') return;
                                $('#issueDetailContent').html(
                                    '<div class="alert alert-danger">დეტალების ჩატვირთვა ვერ მოხერხდა.</div>'
                                );
                            }
                        });

                        if (scrollOnMobile && mobileMedia.matches) {
                            detailPanel.classList.add('modal-content');
                            mobileModalElement.querySelector('.modal-dialog').appendChild(detailPanel);
                            mobileModal.show();
                            document.getElementById('issueDetailContent').scrollTop = 0;
                        } else if (scrollOnMobile && window.innerWidth <= 1400) {
                            document.getElementById('issueDetailPanel')
                                .scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                    }

                    $(document).on('click', '.issue-row', function() {
                        loadIssue($(this));
                    });

                    $(document).on('keydown', '.issue-row', function(e) {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            loadIssue($(this));
                        }
                    });

                    $('#closeIssueDetail').on('click', function() {
                        mobileModal.hide();
                        if (detailRequest) detailRequest.abort();
                        $('.issue-row').removeClass('active-row');
                        $('#issueDetailTitle').text('საკითხის დეტალები');

                        $('#issueDetailContent').html(`
            <div class="text-center text-muted py-5">
                აირჩიეთ საკითხი მარცხენა სიიდან
            </div>
        `);
                    });

                    const ISSUE_STATUS_NAMES = {
                        pending: 'ახალი',
                        done: 'შესრულებული',
                        resolved: 'დასრულებული',
                        rejected: 'უარყოფილი'
                    };
                    const ISSUE_STAT_SELECTORS = {
                        pending: '.stat-pending',
                        done: '.stat-review',
                        resolved: '.stat-resolved'
                    };

                    function setIssueStatusBadge(el, status) {
                        if (!el.length) return;
                        const keepFloat = el.hasClass('float-end');
                        el.attr('class', 'issue-status status-' + status + (keepFloat ? ' float-end' : ''))
                            .text(ISSUE_STATUS_NAMES[status] || status);
                    }

                    function bumpIssueStat(status, delta) {
                        const selector = ISSUE_STAT_SELECTORS[status];
                        if (!selector) return;
                        const el = $('.issue-stats ' + selector + ' strong');
                        el.text(Math.max(0, (parseInt(el.text(), 10) || 0) + delta));
                    }

                    $(document).on('submit', '#issueStatusForm', function (e) {
                        e.preventDefault();

                        const form = $(this);
                        const button = form.find('button[type=submit]');
                        const originalHtml = button.html();
                        const newStatus = String(form.find('[name=status]').val());

                        const row = $('.issue-row.active-row');
                        const checkbox = row.find('.issue-checkbox');
                        const oldStatus = String(checkbox.attr('data-status') || '');

                        button.prop('disabled', true).html(
                            '<span class="spinner-border spinner-border-sm me-1"></span> ინახება...'
                        );

                        $.ajax({
                            url: form.attr('action'),
                            type: 'PATCH',
                            data: form.serialize(),

                            success: function (res) {
                                const status = res.status || newStatus;

                                // ცხრილის მწკრივი
                                if (row.length) {
                                    setIssueStatusBadge(row.find('.issue-status').first(), status);
                                    // change ააქტიურებს updateExportButton-ს (resolve ღილაკის მთვლელი)
                                    checkbox.attr('data-status', status).trigger('change');

                                    row.css('transition', 'background .3s').css('background', '#e4f8ed');
                                    setTimeout(() => row.css('background', ''), 900);
                                }

                                // დეტალების პანელი
                                setIssueStatusBadge(
                                    $('#issueDetailContent .issue-detail-product .issue-status'),
                                    status
                                );

                                // სტატისტიკა
                                if (oldStatus && oldStatus !== status) {
                                    bumpIssueStat(oldStatus, -1);
                                    bumpIssueStat(status, 1);
                                }

                                Swal.fire({
                                    toast: true,
                                    position: 'top-end',
                                    icon: 'success',
                                    title: res.message || 'ცვლილებები შენახულია',
                                    timer: 1800,
                                    showConfirmButton: false
                                });
                            },

                            error: function (xhr) {
                                Swal.fire({
                                    icon: 'error',
                                    title: 'შეცდომა',
                                    text: xhr.responseJSON?.message || 'სტატუსი ვერ განახლდა.'
                                });
                            },

                            complete: function () {
                                button.prop('disabled', false).html(originalHtml);
                            }
                        });
                    });

                    // პირველი საკითხის ავტომატური გახსნა
                    // const firstRow = $('.issue-row').first();
                    //
                    // if (firstRow.length) {
                    //     loadIssue(firstRow, false);
                    // }

                });
            </script>
        @endpush