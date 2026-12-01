@extends('admin.layouts.app')

@section('content')

<style>

.dms {

    max-width:1480px;

    margin:auto;

    padding:22px;

    color:#1c2c44

}

.dms * {

    box-sizing:border-box

}

.dms-head {

    display:flex;

    justify-content:space-between;

    align-items:center;

    gap:15px;

    margin-bottom:22px

}

.dms-head h2 {

    font-size:28px;

    font-weight:800;

    margin:0

}

.dms-muted {

    color:#7e8a9e;

    font-size:13px

}

.dms-card {

    background:#fff;

    border:1px solid #e7ecf3;

    border-radius:19px;

    box-shadow:0 8px 32px #172a4909;

    padding:24px;

    margin-bottom:20px

}

.dms-tabs {

    display:flex;

    gap:7px;

    padding:6px;

    background:#eef2f8;

    border-radius:13px;

    width:max-content;

    max-width:100%;

    margin-bottom:22px;

    flex-wrap:wrap

}

.dms-tab {

    background:transparent;

    border:0;

    padding:11px 18px;

    border-radius:10px;

    font-weight:700;

    color:#718197;

    cursor:pointer

}

.dms-tab.active {

    background:#fff;

    color:#245ed6;

    box-shadow:0 3px 12px #263d5712

}

.dms-tab-panel[hidden],.dms-list-body[hidden],.dms-progress[hidden] {

    display:none!important

}

.dms-grid {

    display:grid;

    grid-template-columns:repeat(3,minmax(0,1fr));

    gap:16px

}

.dms-field {

    margin-bottom:17px

}

.dms-field label {

    display:block;

    font-size:13px;

    font-weight:700;

    margin-bottom:8px

}

.dms .form-control {

    width:100%;

    min-height:44px;

    border:1px solid #dce4ef;

    border-radius:10px;

    padding:10px 12px;

    background:#fff;

    color:#233451;

    outline:0

}

.dms .form-control:focus {

    border-color:#3b80f6;

    box-shadow:0 0 0 3px #3b80f61a

}

.dms-btn {

    border:0;

    display:inline-flex;

    justify-content:center;

    align-items:center;

    gap:7px;

    border-radius:10px;

    padding:11px 18px;

    cursor:pointer;

    font-weight:700;

    text-decoration:none;

    transition:all .2s

}

.dms-btn-primary {

    background:#2563eb;

    color:#fff

}

.dms-btn-primary:hover {

    background:#1b51c5;

    color:#fff

}

.dms-btn-light {

    background:#eef3fb;

    color:#305074

}

.dms-btn-danger {

    background:#fff0f0;

    color:#c52834

}

.dms-btn-sm {

    font-size:12px;

    padding:7px 10px

}

.dms-drop {

    border:2px dashed #b7c9e5;

    background:#f7faff;

    border-radius:15px;

    padding:29px 16px;

    text-align:center;

    cursor:pointer;

    transition:.2s

}

.dms-drop.dragging {

    border-color:#2563eb;

    background:#eaf1ff

}

.dms-drop strong {

    display:block;

    font-size:15px;

    margin:8px 0

}

.dms-drop svg {

    width:36px;

    height:36px;

    color:#3472e3

}

.dms-file-list {

    display:grid;

    gap:8px;

    margin-top:13px

}

.dms-file-item {

    display:flex;

    gap:11px;

    align-items:center;

    border:1px solid #e9edf5;

    background:#fff;

    border-radius:10px;

    padding:10px 12px

}

.dms-file-meta {

    min-width:0;

    flex:1

}

.dms-file-name {

    font-size:13px;

    font-weight:700;

    word-break:break-all

}

.dms-file-remove {

    border:0;

    background:#fff0f0;

    color:#bd3333;

    border-radius:7px;

    padding:5px 9px;

    cursor:pointer

}

.dms-progress {

    margin-top:16px;

    background:#f4f7fc;

    border:1px solid #e0e8f6;

    padding:15px;

    border-radius:12px

}

.dms-meter {

    height:10px;

    border-radius:99px;

    background:#dbe6f6;

    overflow:hidden;

    margin:11px 0

}

.dms-meter>div {

    height:100%;

    width:0;

    background:linear-gradient(90deg,#2563eb,#16b6a2);

    border-radius:99px;

    transition:width .15s

}

.dms-progress-info {

    display:flex;

    justify-content:space-between;

    gap:10px;

    font-size:13px;

    font-weight:700

}

.dms-list-toggle {

    width:100%;

    display:flex;

    justify-content:space-between;

    align-items:center;

    gap:14px;

    background:transparent;

    border:0;

    text-align:left;

    cursor:pointer;

    color:inherit;

    padding:0

}

.dms-list-toggle strong {

    font-size:20px

}

.dms-list-chevron {

    font-size:20px;

    transition:transform .2s

}

.dms-list-toggle[aria-expanded=true] .dms-list-chevron {

    transform:rotate(180deg)

}

.dms-list-body {

    padding-top:23px;

    margin-top:19px;

    border-top:1px solid #e9eef5

}

.dms-scroll {

    overflow:auto

}

.dms-table {

    width:100%;

    border-collapse:collapse;

    min-width:880px

}

.dms-table th {

    text-transform:uppercase;

    letter-spacing:.04em;

    color:#7c8ba1;

    font-size:11px;

    background:#f7f9fc

}

.dms-table th,.dms-table td {

    padding:15px 12px;

    text-align:left;

    border-bottom:1px solid #edf1f7;

    font-size:13px

}

.dms-table td strong {

    color:#283b57

}

.dms-badge {

    display:inline-flex;

    padding:6px 10px;

    border-radius:30px;

    background:#e7f7ee;

    color:#167746;

    font-weight:700;

    font-size:11px

}

.dms-badge.red {

    background:#fce7e7;

    color:#bd2a2a

}

.dms-badge.yellow {

    background:#fff3d5;

    color:#906305

}

.dms-actions {

    display:flex;

    gap:6px;

    flex-wrap:wrap

}

.dms-actions form {

    margin:0

}

.dms-note {

    background:#f1f6ff;

    color:#4f6487;

    border-radius:10px;

    padding:12px 15px;

    font-size:13px;

    margin-bottom:17px

}

.dms-status {

    margin-top:12px;

    font-size:13px;

    font-weight:700

}

.dms-status.error {

    color:#ba273c

}

.dms-status.success {

    color:#147d53

}

@media(max-width:900px) {

    .dms-grid {

        grid-template-columns:repeat(2,minmax(0,1fr))

    }

}

@media(max-width:620px) {

    .dms {

        padding:12px

    }

    .dms-head h2 {

        font-size:22px

    }

    .dms-card {

        padding:15px;

        border-radius:14px

    }

    .dms-grid {

        grid-template-columns:1fr

    }

    .dms-tab {

        flex:1;

        padding:10px 12px;

        font-size:12px

    }

    .dms-tabs {

        width:100%

    }

    .dms-head {

        align-items:flex-start

    }

}

/* Searchable select: all DMS form and filter dropdowns */

.dms-select {

    position:relative;

    min-width:0

}

.dms-select>select {

    position:absolute!important;

    width:1px!important;

    height:1px!important;

    padding:0!important;

    opacity:0!important;

    pointer-events:none!important;

    left:0;

    bottom:0

}

.dms-select-trigger {

    width:100%;

    min-height:44px;

    border:1px solid #dce4ef;

    background:white;

    border-radius:10px;

    padding:10px 35px 10px 12px;

    text-align:left;

    color:#233451;

    cursor:pointer;

    position:relative;

    overflow:hidden;

    text-overflow:ellipsis;

    white-space:nowrap

}

.dms-select-trigger:after {

    content:'⌄';

    position:absolute;

    right:13px;

    top:8px;

    font-size:21px;

    color:#75849b

}

.dms-select-trigger:focus,.dms-select.open .dms-select-trigger {

    border-color:#3b80f6;

    outline:0;

    box-shadow:0 0 0 3px #3b80f61a

}

.dms-select-popup {

    position:absolute;

    top:calc(100% + 5px);

    left:0;

    right:0;

    background:#fff;

    border:1px solid #dce4ef;

    border-radius:12px;

    box-shadow:0 15px 35px #14264125;

    padding:9px;

    z-index:1050;

    display:none;

    min-width:190px

}

.dms-select.open .dms-select-popup {

    display:block

}

.dms-select-search {

    width:100%;

    height:40px;

    border:1px solid #dce4ef;

    border-radius:8px;

    padding:8px 10px;

    outline:0;

    font-size:13px

}

.dms-select-search:focus {

    border-color:#3b80f6

}

.dms-select-options {

    max-height:240px;

    overflow:auto;

    margin-top:7px;

    overscroll-behavior:contain

}

.dms-select-option {

    display:block;

    width:100%;

    padding:10px;

    border:0;

    border-radius:8px;

    background:transparent;

    text-align:left;

    cursor:pointer;

    font-size:13px;

    color:#233451;

    overflow-wrap:anywhere

}

.dms-select-option:hover,.dms-select-option:focus,.dms-select-option.selected {

    background:#eef4ff;

    color:#1759c8;

    outline:0

}

.dms-select-empty {

    padding:13px;

    color:#7e8a9e;

    font-size:13px

}

.dms-select-option[hidden] {

    display:none!important

}

/* DMS interface polish — locally-scoped SVG icon system */

.dms {

    \--dms-blue:#245eea;

    \--dms-ink:#182944;

    \--dms-edge:#e1e9f5;

    color:var(--dms-ink)

}

.dms .dms-ico {

    width:18px;

    height:18px;

    flex:none;

    vertical-align:middle;

    display:inline-block

}

.dms-head h2 {

    display:flex;

    align-items:center;

    gap:13px;

    letter-spacing:-.75px

}

.dms-title-icon {

    height:46px;

    width:46px;

    display:inline-grid;

    place-items:center;

    border-radius:15px;

    background:linear-gradient(145deg,#2563eb,#5d92ff);

    box-shadow:0 10px 24px #2563eb35;

    color:white

}

.dms-title-icon .dms-ico {

    width:23px;

    height:23px

}

.dms-total {

    display:inline-flex;

    align-items:center;

    gap:8px;

    background:white;

    border:1px solid var(--dms-edge);

    border-radius:100px;

    padding:10px 14px;

    color:#4b6385;

    font-size:13px;

    font-weight:800;

    white-space:nowrap

}

.dms-card {

    border:1px solid var(--dms-edge);

    box-shadow:0 12px 32px rgba(29,54,93,.055);

    border-radius:21px

}

.dms-tabs {

    background:#edf3fc;

    gap:7px;

    border:1px solid #e6edf9

}

.dms-tab {

    display:inline-flex;

    align-items:center;

    gap:9px;

    transition:background .18s,color .18s,box-shadow .18s

}

.dms-tab .dms-ico {

    width:18px;

    height:18px

}

.dms-tab.active {

    color:#1d56c7;

    box-shadow:0 4px 14px #1b41721a

}

.dms-field label {

    display:flex;

    align-items:center;

    gap:7px;

    color:#344a66;

    letter-spacing:-.1px

}

.dms-field label .dms-ico {

    color:#5781c2;

    width:17px;

    height:17px

}

.dms .form-control,.dms-select-trigger {

    transition:border-color .2s,box-shadow .2s,background .2s!important

}

.dms .form-control:hover,.dms-select-trigger:hover {

    border-color:#a7bfdf

}

.dms .form-control:focus,.dms-select-trigger:focus {

    background:#fff

}

.dms textarea.form-control {

    resize:vertical;

    min-height:79px

}

.dms-btn {

    transition:transform .16s,background .16s,box-shadow .16s;

    border-radius:11px

}

.dms-btn:hover:not(:disabled) {

    transform:translateY(-1px)

}

.dms-btn-primary {

    background:linear-gradient(135deg,#2563eb,#366fe9);

    box-shadow:0 6px 14px #2563eb23

}

.dms-btn-primary:hover {

    box-shadow:0 9px 18px #2563eb33

}

.dms-btn:disabled {

    opacity:.65;

    cursor:wait

}

.dms-drop {

    position:relative;

    background:radial-gradient(circle at 50% 0,#e9f2ff 0,#f8fbff 76%);

    border:2px dashed #adc6eb;

    padding:31px 20px;

    border-radius:18px

}

.dms-drop:hover,.dms-drop:focus {

    border-color:#3c76e7;

    background:#edf5ff;

    outline:none

}

.dms-drop>svg {

    height:48px;

    width:48px;

    padding:11px;

    border-radius:15px;

    background:#e4edff;

    box-shadow:0 5px 15px #3975e51c;

    color:#2e64d5

}

.dms-drop strong {

    font-size:16px;

    color:#26456d

}

.dms-drop-caption {

    display:block;

    color:#5e7da7;

    font-size:12px;

    margin:4px 0 8px

}

.dms-note {

    display:flex;

    align-items:flex-start;

    gap:10px;

    border:1px solid #e1ebfb;

    line-height:1.65

}

.dms-note .dms-ico {

    margin-top:2px;

    color:#3778db

}

.dms-file-item {

    border-radius:12px;

    box-shadow:0 3px 12px #14294b08

}

.dms-list-heading,.dms-section-heading {

    display:inline-flex;

    align-items:center;

    gap:11px

}

.dms-list-heading>.dms-ico,.dms-section-heading>.dms-ico {

    color:#2966dc;

    width:21px;

    height:21px

}

.dms-section-heading {

    font-size:20px;

    font-weight:800;

    margin:0 0 8px

}

.dms-list-chevron {

    width:34px;

    height:34px;

    display:grid;

    place-items:center;

    border:1px solid #e7edf6;

    background:#f5f8fd;

    border-radius:10px

}

.dms-table th {

    background:#f5f8fd

}

.dms-table tbody tr:hover {

    background:#f9fbff

}

.dms-doc-title {

    display:inline-flex;

    align-items:center;

    gap:7px

}

.dms-doc-title .dms-ico {

    color:#4b7dd5;

    width:17px;

    height:17px

}

.dms-actions .dms-ico {

    width:15px;

    height:15px

}

.dms-badge {

    border:1px solid #cdebdc

}

.dms-badge.yellow {

    border-color:#ffdf9b

}

.dms-badge.red {

    border-color:#f7c9c9

}

.dms-spinner {

    width:16px;

    height:16px;

    border:2px solid #ffffff70;

    border-top-color:#fff;

    border-radius:50%;

    display:inline-block;

    animation:dms-spin .7s linear infinite

}

@keyframes dms-spin {

    to {

        transform:rotate(360deg)

    }

}

@media(max-width:620px) {

    .dms-head {

        flex-wrap:wrap

    }

    .dms-head h2 {

        font-size:21px

    }

    .dms-title-icon {

        height:40px;

        width:40px

    }

    .dms-total {

        margin-left:53px

    }

    .dms-tab {

        justify-content:center

    }

    .dms-list-heading {

        font-size:17px

    }

}


/* Quick year selector for Georgian calendar */
.dms-calendar-title {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    flex-wrap: wrap;
}

.dms-cal-year {
    min-width: 90px;
    height: 36px;
    padding: 5px 9px;
    border: 1px solid #d9e4f4;
    border-radius: 10px;
    background: #f3f7ff;
    color: #255ac0;
    font-size: 14px;
    font-weight: 800;
    cursor: pointer;
    outline: none;
}

.dms-cal-year:focus {
    border-color: #3774dc;
    box-shadow: 0 0 0 3px rgba(55, 116, 220, .14);
}

/* Custom date picker — scoped to DMS, no external dependencies */

.dms-date-wrap {

    position:relative;

    min-width:0

}

.dms-date-native {

    position:absolute;

    width:1px;

    height:1px;

    opacity:0;

    pointer-events:none

}

.dms-date-trigger {

    display:flex;

    align-items:center;

    gap:11px;

    text-align:left;

    width:100%;

    min-height:46px;

    padding:11px 13px;

    border-radius:12px;

    border:1px solid #d9e3f0;

    background:#fff;

    color:#213650;

    cursor:pointer;

    font:inherit;

    box-shadow:0 2px 5px #15325e05;

    transition:border-color .2s,box-shadow .2s

}

.dms-date-trigger>.dms-ico {

    width:20px;

    height:20px;

    color:#3774dc

}

.dms-date-trigger span {

    flex:1;

    font-size:14px;

    font-weight:600

}

.dms-date-trigger .dms-date-placeholder {

    font-weight:400;

    color:#8190a6

}

.dms-date-chevron {

    width:16px;

    height:16px;

    color:#7188a8;

    transition:transform .2s

}

.dms-date-trigger:hover {

    border-color:#8caee8

}

.dms-date-trigger:focus-visible,.dms-date-wrap.is-open .dms-date-trigger {

    outline:0;

    border-color:#3975e8;

    box-shadow:0 0 0 4px #3174ef20

}

.dms-date-wrap.is-open .dms-date-chevron {

    transform:rotate(180deg)

}

.dms-calendar {

    position:absolute;

    left:0;

    top:calc(100% + 8px);

    z-index:1000;

    width:min(335px,calc(100vw - 42px));

    padding:16px;

    border:1px solid #e0e8f4;

    background:#fff;

    border-radius:18px;

    box-shadow:0 22px 55px #152b4b29;

    color:#213653

}

.dms-calendar[hidden] {

    display:none!important

}

.dms-cal-top {

    display:flex;

    align-items:center;

    justify-content:space-between;

    gap:8px;

    margin-bottom:16px

}

.dms-cal-top strong {

    font-size:15px;

    font-weight:800;

    text-transform:capitalize

}

.dms-cal-nav {

    height:34px;

    width:34px;

    border:1px solid #e6edf6;

    border-radius:10px;

    background:#f6f9ff;

    color:#295fbd;

    font-size:25px;

    line-height:1;

    cursor:pointer

}

.dms-cal-nav:hover {

    background:#e8f0ff

}

.dms-cal-weekdays,.dms-cal-days {

    display:grid;

    grid-template-columns:repeat(7,minmax(0,1fr));

    gap:4px;

    text-align:center

}

.dms-cal-weekdays {

    margin-bottom:8px

}

.dms-cal-weekdays span {

    font-size:10px;

    font-weight:800;

    color:#8494aa

}

.dms-cal-days button {

    width:100%;

    aspect-ratio:1;

    min-height:32px;

    border:0;

    background:transparent;

    border-radius:10px;

    color:#263a57;

    font-weight:600;

    font-size:12px;

    cursor:pointer

}

.dms-cal-days button:hover {

    background:#edf3ff;

    color:#225cce

}

.dms-cal-days button.is-today {

    box-shadow:inset 0 0 0 1px #80a6eb;

    color:#2865d8

}

.dms-cal-days button.is-selected {

    background:#2865e6!important;

    color:#fff!important;

    box-shadow:0 4px 9px #2865e633

}

.dms-cal-days button:focus-visible {

    outline:2px solid #3877e9;

    outline-offset:1px

}

.dms-cal-days span {

    display:block

}

.dms-cal-bottom {

    display:flex;

    justify-content:space-between;

    border-top:1px solid #edf1f6;

    margin-top:13px;

    padding-top:12px

}

.dms-cal-bottom button {

    border:0;

    background:#f1f5fc;

    color:#59718e;

    border-radius:9px;

    padding:8px 12px;

    font-size:12px;

    font-weight:700;

    cursor:pointer

}

.dms-cal-bottom #dmsCalToday {

    background:#e8f0ff;

    color:#2561d2

}

.dms-cal-bottom button:hover {

    filter:brightness(.96)

}

@media(max-width:480px) {

    .dms-calendar {

        left:0;

        width:min(325px,calc(100vw - 45px));

        padding:12px

    }

}

</style>

<style>.dms-nav{display:flex;flex-wrap:wrap;gap:9px;margin:0 0 24px}.dms-nav a{padding:12px 17px;border-radius:12px;background:white;border:1px solid #e1e9f4;text-decoration:none;font-weight:750;color:#495f80}.dms-nav a.active,.dms-nav a:hover{background:#2563eb;color:white;border-color:#2563eb}.dms-back{display:inline-block;color:#2563eb;text-decoration:none;margin-bottom:14px;font-weight:700}@media(max-width:650px){.dms-nav a{flex:1 1 100%;text-align:center}}</style><div class="dms" id="dmsRoot"><div class="dms-head"><div><h2>{{ $editing ? 'დოკუმენტის რედაქტირება' : 'ახალი დოკუმენტის ატვირთვა' }}</h2><p class="dms-muted">დოკუმენტის მონაცემები, რამდენიმე ფაილის ატვირთვა და პროგრესი</p></div></div>

<nav class="dms-nav"><a href="{{ route('admin.documents.index') }}" class="{{ request()->routeIs('admin.documents.index') ? 'active':'' }}">▦ ფაილების მენეჯერი</a><a href="{{ route('admin.documents.create') }}" class="{{ request()->routeIs('admin.documents.create','admin.documents.edit') ? 'active':'' }}">＋ დოკუმენტის ატვირთვა</a><a href="{{ route('admin.documents.categories.create') }}" class="{{ request()->routeIs('admin.documents.categories.create') ? 'active':'' }}">▱ კატეგორიის დამატება</a></nav>@if(session('success'))<div class="alert alert-success">{{ session('success') }}</div>@endif

@if($errors->any())<div class="alert alert-danger"><ul>@foreach($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul></div>@endif<div class="dms-card">    <section class="dms-tab-panel" data-panel="upload">

      <div class="dms-note">

        <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

          <circle cx="12" cy="12" r="9"/>

          <path d="M12 11v6m0-10h.01"/>

        </svg>

        @if($editing)ფაილის შეცვლა არასავალდებულოა. რედაქტირებისას აირჩიეთ მხოლოდ ერთი ფაილი.@elseაირჩიეთ რამდენიმე ფაილი ერთად. თითოეული ფაილი დამოუკიდებელ დოკუმენტად დაემატება. დასახელების ცარიელად დატოვებისას გამოიყენება ფაილის სახელი.@endif

      </div>

      <form id="dmsUploadForm" method="POST" enctype="multipart/form-data" action="{{ $editing ? route('admin.documents.update',$editing) : route('admin.documents.store') }}">

        @csrf @if($editing)@method('PUT')@endif

        <div class="dms-grid">

          <div class="dms-field">

            <label for="dmsTitle">

              <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                <rect x="4" y="2" width="12" height="20" rx="2"/>

                <path d="M8 7h4M8 11h4M8 15h3"/>

              </svg>

              დასახელება {{ $editing ? '*':'(არასავალდებულო)' }}

            </label>

            <input id="dmsTitle" class="form-control" name="title" maxlength="255" {{ $editing ? 'required':'' }} value="{{ old('title',$editing->title ?? '') }}" placeholder="მაგ: შრომითი ხელშეკრულება">

          </div>

          <div class="dms-field">

            <label for="dmsBranch">

              <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                <rect x="4" y="3" width="16" height="18" rx="2"/>

                <path d="M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M10 21v-3h4v3"/>

              </svg>

              ფილიალი *

            </label>

            <select id="dmsBranch" class="form-control" name="branch_id" required>

              <option value="">

                აირჩიეთ ფილიალი

              </option>

              @foreach($branches as $branch)

              <option value="{{ $branch->id }}" @selected(old('branch_id',$editing->

                branch_id ?? '')==$branch->id)>{{ $branch->title }}

              </option>

              @endforeach

            </select>

          </div>

          <div class="dms-field">

            <label for="dmsCategory">

              <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>

              </svg>

              კატეგორია *

            </label>

            <select id="dmsCategory" class="form-control" name="category_id" required>

              <option value="">

                აირჩიეთ კატეგორია

              </option>

              @foreach($categories as $category)

              <option value="{{ $category->id }}" @selected(old('category_id',$editing->

                category_id ?? '')==$category->id)>{{ $category->name }}

              </option>

              @endforeach

            </select>

          </div>

          <div class="dms-field">

            <label for="dmsEmployees">

              <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                <circle cx="12" cy="8" r="4"/>

                <path d="M4 21a8 8 0 0 1 16 0"/>

              </svg>

              თანამშრომელი

            </label>

            <select class="form-control" name="employee_id" id="dmsEmployees">

              <option value="">

                არ არის მითითებული

              </option>

              @foreach($employees as $employee)

              <option value="{{ $employee->id }}" @selected(old('employee_id',$editing->

                employee_id ?? '')==$employee->id)>{{ $employee->name }} {{ $employee->surname }} (ID {{ $employee->id }})

              </option>

              @endforeach

            </select>

          </div>

          <div class="dms-field">

            <label for="dmsExpires">

              <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                <rect x="3" y="5" width="18" height="16" rx="2"/>

                <path d="M7 3v4m10-4v4M3 10h18"/>

              </svg>

              მოქმედების ვადა

            </label>

            <div class="dms-date-wrap" id="dmsDateWrap">

              <input id="dmsExpires" name="expires_at" type="date" value="{{ old('expires_at',$editing?->expires_at?->format('Y-m-d')) }}" class="dms-date-native" tabindex="-1" aria-hidden="true">

              <button type="button" id="dmsDateTrigger" class="dms-date-trigger" aria-expanded="false" aria-haspopup="dialog" aria-controls="dmsCalendar">

                <svg class="dms-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                  <rect x="3" y="5" width="18" height="16" rx="2"/>

                  <path d="M7 3v4m10-4v4M3 10h18"/>

                </svg>

                <span id="dmsDateText" class="dms-date-placeholder">

                  აირჩიეთ მოქმედების ვადა

                </span>

                <svg class="dms-date-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">

                  <path d="m6 9 6 6 6-6"/>

                </svg>

              </button>

              <div id="dmsCalendar" class="dms-calendar" role="dialog" aria-label="მოქმედების ვადის არჩევა" hidden>

                <div class="dms-cal-top">

                  <button type="button" class="dms-cal-nav" id="dmsCalPrev" aria-label="წინა თვე">

                    ‹

                  </button>

                  <div class="dms-calendar-title">
                    <strong id="dmsCalHeading" aria-live="polite"></strong>
                    <select id="dmsCalYear" class="dms-cal-year" aria-label="აირჩიეთ წელი"></select>
                  </div>

                  <button type="button" class="dms-cal-nav" id="dmsCalNext" aria-label="შემდეგი თვე">

                    ›

                  </button>

                </div>

                <div class="dms-cal-weekdays">

                  <span>

                    ორშ

                  </span>

                  <span>

                    სამ

                  </span>

                  <span>

                    ოთხ

                  </span>

                  <span>

                    ხუთ

                  </span>

                  <span>

                    პარ

                  </span>

                  <span>

                    შაბ

                  </span>

                  <span>

                    კვი

                  </span>

                </div>

                <div class="dms-cal-days" id="dmsCalDays">

                </div>

                <div class="dms-cal-bottom">

                  <button type="button" id="dmsCalClear">

                    გასუფთავება

                  </button>

                  <button type="button" id="dmsCalToday">

                    დღეს

                  </button>

                </div>

              </div>

            </div>

          </div>

          <div class="dms-field">

            <label for="dmsDesc">

              <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                <path d="M4 6h16M4 12h16M4 18h10"/>

              </svg>

              აღწერა

            </label>

            <textarea class="form-control" id="dmsDesc" name="description" rows="2">

              {{ old('description',$editing->description ?? '') }}

            </textarea>

          </div>

        </div>

        <div class="dms-field">

          <label>

            <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

              <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>

            </svg>

            ფაილების ატვირთვა {{ $editing ? '':'*' }}

          </label>

          <div class="dms-drop" id="dmsDrop" tabindex="0" role="button" aria-label="ფაილების არჩევა">

            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7">

              <path stroke-linecap="round" stroke-linejoin="round" d="M12 16V3m0 0L7 8m5-5 5 5M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/>

            </svg>

            <strong>

              დააკლიკეთ ან გადმოიტანეთ ფაილები

            </strong>

            <span class="dms-drop-caption">

              უსაფრთხო მრავალფაილიანი ატვირთვა

            </span>

            <span class="dms-muted">

              PDF, Word (DOC, DOCX), Excel (XLS, XLSX), JPG, JPEG, PNG, WEBP · მაქს. 10 MB თითოეულზე {{ $editing ? '':'· მაქს. 20 ფაილი' }}

            </span>

          </div>

          <input id="dmsFiles" type="file" name="{{ $editing ? 'file':'files[]' }}" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp" {{ $editing ? '':'multiple' }} style="position:absolute;opacity:0;width:1px;height:1px;pointer-events:none" aria-label="ფაილები">

          <div id="dmsFileList" class="dms-file-list">

          </div>

        </div>

        <div id="dmsProgress" class="dms-progress" hidden>

          <div class="dms-progress-info">

            <span id="dmsProgressLabel">

              იტვირთება...

            </span>

            <span id="dmsProgressPercent">

              0%

            </span>

          </div>

          <div class="dms-meter" role="progressbar" aria-label="ატვირთვის პროგრესი" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="dmsProgressBar">

            <div id="dmsProgressFill">

            </div>

          </div>

          <div class="dms-muted" id="dmsProgressBytes">

            მზადდება...

          </div>

        </div>

        <div id="dmsUploadStatus" class="dms-status" aria-live="polite">

        </div>

        <button type="submit" id="dmsSubmit" class="dms-btn dms-btn-primary">

          <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

            <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>

          </svg>

          {{ $editing ? 'ცვლილებების შენახვა':'ფაილების ატვირთვა' }}

        </button>

        @if($editing)

        <a href="{{ route('admin.documents.index') }}" class="dms-btn dms-btn-light">

          <svg class="dms-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

            <path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5"/>

          </svg>

          გაუქმება

        </a>

        @endif

      </form>

    </section></div></div>

<script>

(function(){'use strict';

const root=document.getElementById('dmsRoot');if(!root)return;



// Search box inside every DMS select (upload form + list filters).

const searchable=[];

function fold(value){return String(value).toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();}

root.querySelectorAll('select.form-control').forEach(select=>{

 const wrapper=document.createElement('div');wrapper.className='dms-select';

 select.parentNode.insertBefore(wrapper,select);wrapper.appendChild(select);

 const trigger=document.createElement('button');trigger.type='button';trigger.className='dms-select-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');

 const popup=document.createElement('div');popup.className='dms-select-popup';

 const search=document.createElement('input');search.type='search';search.className='dms-select-search';search.placeholder='ძიება...';search.setAttribute('aria-label','ძიება სიაში');search.autocomplete='off';

 const options=document.createElement('div');options.className='dms-select-options';options.setAttribute('role','listbox');

 const empty=document.createElement('div');empty.className='dms-select-empty';empty.textContent='ვერაფერი მოიძებნა';empty.hidden=true;

 const optionButtons=[];

 Array.from(select.options).forEach(option=>{

  const btn=document.createElement('button');btn.type='button';btn.className='dms-select-option';btn.textContent=option.textContent;btn.dataset.value=option.value;btn.setAttribute('role','option');

  btn.addEventListener('click',()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));close();trigger.focus();});

  options.appendChild(btn);optionButtons.push(btn);

 });

 options.appendChild(empty);popup.append(search,options);wrapper.append(trigger,popup);

 function sync(){const current=select.options[select.selectedIndex];trigger.textContent=current?current.textContent:'აირჩიეთ';optionButtons.forEach((btn,i)=>{const active=select.options[i].selected;btn.classList.toggle('selected',active);btn.setAttribute('aria-selected',String(active));});}

 function filter(){const q=fold(search.value);let count=0;optionButtons.forEach(btn=>{const match=fold(btn.textContent).includes(q);btn.hidden=!match;if(match)count++;});empty.hidden=count!==0;}

 function close(){wrapper.classList.remove('open');trigger.setAttribute('aria-expanded','false');}

 function open(){searchable.forEach(item=>item.close());wrapper.classList.add('open');trigger.setAttribute('aria-expanded','true');search.value='';filter();search.focus();const selected=optionButtons.find(x=>x.classList.contains('selected'));selected?.scrollIntoView({block:'nearest'});}

 trigger.addEventListener('click',()=>wrapper.classList.contains('open')?close():open());

 search.addEventListener('input',filter);

 search.addEventListener('keydown',e=>{if(e.key==='Escape'){close();trigger.focus();}if(e.key==='Enter'){e.preventDefault();const first=optionButtons.find(x=>!x.hidden);first?.click();}if(e.key==='ArrowDown'){e.preventDefault();optionButtons.find(x=>!x.hidden)?.focus();}});

 options.addEventListener('keydown',e=>{if(e.key==='Escape'){close();trigger.focus();}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const visible=optionButtons.filter(x=>!x.hidden);const idx=visible.indexOf(document.activeElement);visible[Math.min(visible.length-1,Math.max(0,idx+(e.key==='ArrowDown'?1:-1)))]?.focus();}});

 select.addEventListener('change',sync);sync();searchable.push({wrapper,close});

});

document.addEventListener('pointerdown',e=>{searchable.forEach(item=>{if(!item.wrapper.contains(e.target))item.close();});});

document.addEventListener('keydown',e=>{if(e.key==='Escape')searchable.forEach(item=>item.close());});



// Georgian calendar; native date input remains the form's source of truth.

const dateWrap=document.getElementById('dmsDateWrap');

if(dateWrap){

 const native=dateWrap.querySelector('#dmsExpires'),trigger=dateWrap.querySelector('#dmsDateTrigger'),popup=dateWrap.querySelector('#dmsCalendar'),text=dateWrap.querySelector('#dmsDateText'),heading=dateWrap.querySelector('#dmsCalHeading'),yearSelect=dateWrap.querySelector('#dmsCalYear'),days=dateWrap.querySelector('#dmsCalDays');

 const months=['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];

 const parse=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?new Date(Number(v.slice(0,4)),Number(v.slice(5,7))-1,Number(v.slice(8,10))):null;

 const pad=n=>String(n).padStart(2,'0');const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());

 const initial=parse(native.value)||new Date();let year=initial.getFullYear(),month=initial.getMonth();

 // Select years quickly without clicking through months. Include historic and future dates.
 const startYear=Math.min(1950,year-25),endYear=Math.max(2120,year+25);
 for(let y=startYear;y<=endYear;y++){
     const option=document.createElement('option');
     option.value=String(y);
     option.textContent=String(y);
     yearSelect.appendChild(option);
 }
 yearSelect.addEventListener('change',()=>{
     year=Number(yearSelect.value);
     render();
 });

 const refresh=()=>{const d=parse(native.value);text.textContent=d?pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear():'აირჩიეთ მოქმედების ვადა';text.classList.toggle('dms-date-placeholder',!d);};

 function close(){popup.hidden=true;dateWrap.classList.remove('is-open');trigger.setAttribute('aria-expanded','false');}

 function setDate(d){native.value=d?iso(d):'';native.dispatchEvent(new Event('change',{bubbles:true}));refresh();close();trigger.focus();}

 function render(){heading.textContent=months[month];yearSelect.value=String(year);days.replaceChildren();const first=(new Date(year,month,1).getDay()+6)%7,last=new Date(year,month+1,0).getDate();const selected=native.value,today=iso(new Date());

  for(let i=0;i<first;i++){const spacer=document.createElement('span');days.appendChild(spacer);}

  for(let day=1;day<=last;day++){const d=new Date(year,month,day),value=iso(d),b=document.createElement('button');b.type='button';b.textContent=day;b.setAttribute('aria-label',value);b.setAttribute('aria-pressed',String(value===selected));if(value===today)b.classList.add('is-today');if(value===selected)b.classList.add('is-selected');b.addEventListener('click',()=>setDate(d));days.appendChild(b);}

 }

 trigger.addEventListener('click',()=>{if(!popup.hidden){close();return;}const current=parse(native.value);if(current){year=current.getFullYear();month=current.getMonth();}render();popup.hidden=false;dateWrap.classList.add('is-open');trigger.setAttribute('aria-expanded','true');});

 dateWrap.querySelector('#dmsCalPrev').addEventListener('click',()=>{month--;if(month<0){month=11;year--;}render();});

 dateWrap.querySelector('#dmsCalNext').addEventListener('click',()=>{month++;if(month>11){month=0;year++;}render();});

 dateWrap.querySelector('#dmsCalToday').addEventListener('click',()=>setDate(new Date()));

 dateWrap.querySelector('#dmsCalClear').addEventListener('click',()=>setDate(null));

 document.addEventListener('pointerdown',e=>{if(!dateWrap.contains(e.target))close();});

 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.hidden){close();trigger.focus();}});

 refresh();

}

const form=document.getElementById('dmsUploadForm'),input=document.getElementById('dmsFiles'),drop=document.getElementById('dmsDrop'),fileList=document.getElementById('dmsFileList'),submit=document.getElementById('dmsSubmit'),progress=document.getElementById('dmsProgress'),fill=document.getElementById('dmsProgressFill'),bar=document.getElementById('dmsProgressBar'),percent=document.getElementById('dmsProgressPercent'),progressText=document.getElementById('dmsProgressLabel'),bytes=document.getElementById('dmsProgressBytes'),status=document.getElementById('dmsUploadStatus');

const editing={{ $editing ? 'true':'false' }},maxFiles=editing?1:20,allowed=['pdf','doc','docx','xls','xlsx','jpg','jpeg','png','webp'];let selected=[],busy=false;

const size=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':(n/1024).toFixed(1)+' KB';

function notice(message,error=true){status.textContent=message;status.className='dms-status '+(error?'error':'success');}

function syncEditFileInput() {

    if (!editing) return;



    const transfer = new DataTransfer();

    selected.forEach(file => transfer.items.add(file));

    input.files = transfer.files;

}



function display() {

    fileList.innerHTML = '';



    selected.forEach((file, index) => {

        const row = document.createElement('div');

        row.className = 'dms-file-item';



        const icon = document.createElement('span');

        icon.textContent = '📄';



        const meta = document.createElement('div');

        meta.className = 'dms-file-meta';



        const name = document.createElement('div');

        name.className = 'dms-file-name';

        name.textContent = file.name;



        const weight = document.createElement('div');

        weight.className = 'dms-muted';

        weight.textContent = size(file.size);



        meta.append(name, weight);



        const remove = document.createElement('button');

        remove.type = 'button';

        remove.className = 'dms-file-remove';

        remove.textContent = 'წაშლა';

        remove.disabled = busy;

        remove.addEventListener('click', () => {

            selected.splice(index, 1);

            syncEditFileInput();

            display();

        });



        row.append(icon, meta, remove);

        fileList.append(row);

    });

}



function add(files) {

    if (busy) return;



    const rejected = [];



    Array.from(files).forEach(file => {

        const ext = file.name.split('.').pop().toLowerCase();



        if (!allowed.includes(ext)) {

            rejected.push(file.name + ' — ფორმატი');

            return;

        }



        if (file.size > 10 * 1024 * 1024) {

            rejected.push(file.name + ' — 10 MB-ზე მეტია');

            return;

        }



        if (editing) {

            // Editing replaces the previously selected replacement file.

            selected = [file];

            return;

        }



        if (selected.length >= maxFiles) {

            rejected.push('მაქსიმუმ ' + maxFiles + ' ფაილი');

            return;

        }



        if (!selected.some(old => old.name === file.name && old.size === file.size && old.lastModified === file.lastModified)) {

            selected.push(file);

        }

    });



    if (editing) {

        // Keep the native file input populated: the edit form is submitted normally.

        syncEditFileInput();

    } else {

        // The multi-upload form builds its own FormData from selected files.

        input.value = '';

    }



    display();

    notice(rejected.join('; '), true);

}



drop.addEventListener('click',()=>{if(!busy)input.click();});drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!busy)input.click();}});input.addEventListener('change',()=>add(input.files));['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('dragging');}));['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('dragging');}));drop.addEventListener('drop',e=>add(e.dataTransfer.files));

function setProgress(n){n=Math.max(0,Math.min(100,Math.round(n)));fill.style.width=n+'%';percent.textContent=n+'%';bar.setAttribute('aria-valuenow',String(n));}

form.addEventListener('submit',e=>{if(editing)return; e.preventDefault();if(busy)return;if(!form.reportValidity())return;if(!selected.length){notice('აირჩიეთ სულ მცირე ერთი ფაილი.');return;}const data=new FormData(form);data.delete('files[]');selected.forEach(f=>data.append('files[]',f,f.name));busy=true;submit.disabled=true;submit.innerHTML='<span class="dms-spinner" aria-hidden="true"></span> მიმდინარეობს ატვირთვა...';progress.hidden=false;setProgress(0);progressText.textContent='ფაილების ატვირთვა';bytes.textContent='მზადდება...';notice('');display();const xhr=new XMLHttpRequest();xhr.open('POST',form.action,true);xhr.setRequestHeader('Accept','application/json');xhr.upload.addEventListener('progress',ev=>{if(ev.lengthComputable){setProgress(ev.loaded/ev.total*100);bytes.textContent=size(ev.loaded)+' / '+size(ev.total);}});xhr.onload=()=>{let response={};try{response=JSON.parse(xhr.responseText);}catch (_){}if(xhr.status>=200&&xhr.status<300){setProgress(100);progressText.textContent='ატვირთვა დასრულდა';notice(response.message||'ფაილები აიტვირთა.',false);setTimeout(()=>{window.location.href=response.redirect||{{ Illuminate\Support\Js::from(route('admin.documents.index')) }};},750);}else{const msgs=response.errors?Object.values(response.errors).flat().join(' '):response.message;notice(msgs||'ატვირთვა ვერ მოხერხდა. სცადეთ ხელახლა.');busy=false;submit.disabled=false;submit.textContent='ფაილების ატვირთვა';display();}};xhr.onerror=()=>{notice('კავშირის შეცდომა. გადაამოწმეთ ინტერნეტი და სცადეთ ხელახლა.');busy=false;submit.disabled=false;submit.textContent='ფაილების ატვირთვა';display();};xhr.send(data);});

})();

</script>

@endsection
