<style>
    .dc-wrap { max-width: 1500px; margin: 0 auto; padding: 26px; color: #20324c; }
    .dc-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; flex-wrap: wrap; margin-bottom: 24px; }
    .dc-head h1 { margin: 0; font-weight: 800; font-size: 28px; }
    .dc-sub { color: #8593a7; font-size: 13px; margin-top: 6px; }
    .dc-card { background: white; border: 1px solid #e4eaf3; border-radius: 18px; box-shadow: 0 12px 36px rgba(25,50,86,.055); padding: 24px; margin-bottom: 20px; }
    .dc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid #dce4ef; border-radius: 10px; padding: 10px 14px; font-weight: 700; background: white; text-decoration: none; color: #365072; cursor: pointer; font-size: 13px; }
    .dc-btn:hover { background: #f5f8fe; color: #1b58c8; text-decoration: none; }
    .dc-btn.primary { color: white; background: #2463e9; border-color: #2463e9; }
    .dc-btn.danger { color: #c73845; background: #fff2f3; border-color: #fbdadd; }
    .dc-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .dc-field { display: flex; flex-direction: column; gap: 7px; }
    .dc-field label { font-size: 13px; color: #526884; font-weight: 700; }
    .dc-input { height: 45px; border: 1px solid #dbe4ef; border-radius: 10px; outline: none; padding: 10px 13px; background: #fff; width: 100%; color: #223954; }
    textarea.dc-input { height: auto; min-height: 110px; resize: vertical; }
    .dc-input:focus { border-color: #397cec; box-shadow: 0 0 0 3px rgba(57,124,236,.12); }
    .dc-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 18px; }
    .dc-companies { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 13px; }
    .dc-company { border: 1px solid #e4ebf5; border-radius: 14px; padding: 17px; background: #fff; min-width: 0; }
    .dc-company a.dc-name { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #234267; font-weight: 750; overflow-wrap: anywhere; }
    .dc-company a.dc-name:hover { color: #2463e9; }
    .dc-company svg { color: #d69f30; flex-shrink: 0; }
    .dc-muted { color: #8a97aa; font-size: 12px; }
    .dc-status { border-radius: 8px; padding: 4px 8px; background: #e8f7ef; color: #18844f; font-size: 11px; font-weight: 800; white-space: nowrap; }
    .dc-status.off { background: #f3f4f7; color: #7b879b; }
    .dc-table-wrap { overflow-x: auto; }
    .dc-table { width: 100%; border-collapse: collapse; min-width: 900px; }
    .dc-table th { background: #f8fafd; color: #667e9a; font-size: 12px; text-align: left; padding: 13px; border-bottom: 1px solid #e7eef6; }
    .dc-table td { border-bottom: 1px solid #eef2f7; padding: 14px 13px; font-size: 13px; vertical-align: middle; }
    .dc-table tr:hover td { background: #fbfdff; }
    .dc-filter-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 12px; }
    .dc-notice { padding: 13px 16px; border-radius: 11px; margin-bottom: 16px; background: #e9f9f0; color: #187347; }
    .dc-error { background: #fff0f0; color: #b5263b; padding: 13px 16px; border-radius: 11px; margin-bottom: 16px; }
    .dc-drop { border: 2px dashed #aac3ed; background: #f7faff; border-radius: 14px; padding: 25px; text-align: center; cursor: pointer; }
    .dc-drop.dragging { background: #eaf2ff; border-color: #2463e9; }
    .dc-progress { height: 9px; border-radius: 50px; background: #e9eef8; overflow: hidden; }
    .dc-progress > div { height: 100%; width: 0; background: #2463e9; transition: width .15s; }
    @media(min-width:1650px) { .dc-companies { grid-template-columns:repeat(8,minmax(0,1fr)); } }
    @media(min-width:1200px) and (max-width:1649px) { .dc-companies { grid-template-columns:repeat(6,minmax(0,1fr)); } }
    @media(max-width:800px) { .dc-wrap { padding: 14px; } .dc-form-grid,.dc-filter-grid { grid-template-columns:1fr; } .dc-companies { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:450px) { .dc-companies { grid-template-columns:1fr; } }

    /* DMS companies • refined UI */
    .dc-wrap { color:#20334d; }
    .dc-head { padding:6px 0 2px; }
    .dc-head h1 { letter-spacing:-.8px; }
    .dc-card { box-shadow:0 13px 38px rgba(21,52,89,.055); border-color:#e3eaf3; }
    .dc-btn { transition: background .18s, border-color .18s, transform .18s; }
    .dc-btn:hover { transform:translateY(-1px); }
    .dc-btn svg, .dc-field-icon svg, .dc-inline-icon svg, .dc-panel-toggle svg { width:17px; height:17px; fill:none; stroke:currentColor; stroke-linecap:round; stroke-linejoin:round; stroke-width:1.8; flex-shrink:0; }
    .dc-btn.primary { background:linear-gradient(135deg,#3575f0,#2156cc); border-color:#285fd7; box-shadow:0 5px 14px rgba(38,98,215,.16); }
    .dc-btn.primary:hover { background:#1e56cd; }
    .dc-field label { display:flex; align-items:center; gap:7px; }
    .dc-field-icon { display:inline-flex; align-items:center; color:#7291c2; }
    .dc-field-icon svg { width:16px; height:16px; }
    .dc-company { position:relative; border-radius:17px; background:linear-gradient(160deg,#fff 65%,#f7faff); transition:transform .18s,box-shadow .18s,border-color .18s; min-height:152px; }
    .dc-company:hover { transform:translateY(-3px); box-shadow:0 14px 35px rgba(40,72,116,.12); border-color:#b9cfee; }
    .dc-company a.dc-name::after { content:''; position:absolute; inset:0; z-index:1; border-radius:17px; }
    .dc-company .dc-card-action { position:relative; z-index:2; }
    .dc-company .dc-name svg { width:35px; height:35px; color:#dfa83c; stroke:#d79f2c; }
    .dc-company .dc-name { font-size:14px; line-height:1.4; }
    .dc-panel-top { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
    .dc-panel-toggle { display:inline-flex; align-items:center; gap:9px; cursor:pointer; border:1px solid #dbe6f5; background:#f7faff; color:#315e9c; border-radius:10px; padding:9px 12px; font-weight:750; font-size:13px; }
    .dc-panel-toggle[aria-expanded="true"] .dc-chevron { transform:rotate(180deg); }
    .dc-chevron { transition:transform .2s; }
    .dc-panel-body { margin-top:18px; }
    .dc-panel-body[hidden] { display:none!important; }
    .dc-drop { transition:background .18s, border-color .18s; }
    .dc-drop:hover { background:#eff5ff; border-color:#6c9cef; }
    .dc-modal[hidden] { display:none!important; }
    .dc-modal { position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; padding:20px; }
    .dc-modal-shade { position:absolute; inset:0; background:rgba(13,26,45,.76); backdrop-filter:blur(5px); }
    .dc-modal-dialog { position:relative; width:min(1100px,100%); height:min(88vh,900px); display:flex; flex-direction:column; background:white; border-radius:18px; overflow:hidden; box-shadow:0 30px 85px rgba(0,0,0,.35); }
    .dc-modal-heading { display:flex; align-items:center; justify-content:space-between; padding:13px 18px; gap:12px; border-bottom:1px solid #e6edf5; }
    .dc-modal-heading strong { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
    .dc-modal-content { flex:1; min-height:0; background:#f1f5fa; display:flex; align-items:center; justify-content:center; }
    .dc-modal-content iframe { display:block; width:100%; height:100%; border:0; }
    .dc-modal-content img { max-width:100%; max-height:100%; object-fit:contain; }
    .dc-modal-close { border:0; background:#edf2f8; color:#526880; border-radius:9px; width:35px; height:35px; cursor:pointer; font-size:22px; }
    .dc-pill-meta { display:inline-flex; align-items:center; gap:6px; padding:6px 9px; border-radius:8px; background:#f2f6fc; color:#617995; font-size:12px; }
    @media(max-width:650px) { .dc-card { padding:16px; } .dc-modal { padding:7px; } .dc-modal-dialog { height:94vh; } .dc-head h1 { font-size:24px; } }
</style>
