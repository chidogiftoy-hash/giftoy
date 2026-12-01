<!DOCTYPE html>
<html lang="ka">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>ინფორმაცია შეკვეთაზე - #{{ $order->id }}</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">

    <style>
       .order-badge strong,body{color:var(--gift-dark)}@font-face{font-family:HelveticaNeueLTGEO;font-style:normal;font-weight:400;src:url('https://giftoy.ge/assets/fonts/Linotype-HelveticaNeueLTGEO55Roman.ttf') format('truetype')}:root{--gift-orange:#ff7300;--gift-orange-dark:#f45116;--gift-yellow:#ffb21a;--gift-red:#ff3d2e;--gift-dark:#151827;--gift-text:#555d70;--gift-muted:#8b91a2;--gift-line:#eceef3;--gift-bg:#f5f6f9}*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 10% 0,rgba(255,183,29,.12),transparent 27%),radial-gradient(circle at 95% 12%,rgba(255,92,32,.09),transparent 24%),var(--gift-bg);font-family:HelveticaNeueLTGEO,Arial,sans-serif}.page-wrap{padding:38px 14px 55px}.receipt-container{width:100%;max-width:920px;margin:0 auto;background:#fff;border:1px solid rgba(21,24,39,.05);border-radius:28px;overflow:hidden;box-shadow:0 22px 65px rgba(31,37,55,.1)}.receipt-top{position:relative;padding:34px 38px 28px;text-align:center;background:linear-gradient(180deg,#fff 0,#fffaf6 100%);border-bottom:1px solid #f2f0ee}.receipt-top::after,.receipt-top::before{content:'';position:absolute;border-radius:50%;pointer-events:none}.receipt-top::before{width:110px;height:110px;left:-55px;top:-55px;background:rgba(255,179,24,.14)}.receipt-top::after{width:130px;height:130px;right:-65px;bottom:-70px;background:rgba(255,84,31,.08)}.brand-logo{display:block;width:190px;height:72px;object-fit:contain;margin:0 auto 12px}.receipt-title{margin:0;font-size:29px;font-weight:800;letter-spacing:-.4px}.receipt-subtitle{margin:8px 0 0;color:var(--gift-muted);font-size:14px}.order-badges{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:17px}.order-badge{padding:8px 13px;border-radius:999px;background:#fff;border:1px solid #ececf0;color:#646b7c;font-size:12px;box-shadow:0 4px 14px rgba(31,37,55,.04)}.receipt-body{padding:30px 36px 34px}.modern-alert{border:0;border-radius:15px;padding:14px 16px;font-size:13px}.section-head h5,.section-icon{font-size:17px;font-weight:800}.section-head{display:flex;align-items:center;gap:10px;margin:0 0 14px}.section-icon{width:36px;height:36px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;background:#fff3e8;color:var(--gift-orange)}.section-head h5{margin:0}.info-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:29px}.info-card{min-height:82px;padding:16px 18px;border:1px solid var(--gift-line);border-radius:17px;background:#fff}.info-label{display:block;margin-bottom:6px;color:var(--gift-muted);font-size:11px}.info-value,.price-strong,.product-name{color:var(--gift-dark)}.info-value{font-size:14px;font-weight:700;line-height:1.45}.info-value a{color:var(--gift-orange-dark);text-decoration:none}.table-shell{border:1px solid var(--gift-line);border-radius:18px;overflow:hidden;background:#fff}.table-responsive{overflow-x:auto}.products-table{width:100%;margin:0}.products-table thead th{padding:14px 15px;border:0;background:#f8f9fb;color:#747b8d;font-size:11px;font-weight:700;white-space:nowrap}.products-table tbody td{padding:16px 15px;border-color:#f0f1f4;color:#565d6e;font-size:13px;vertical-align:middle}.products-table tbody tr:last-child td{border-bottom:0}.product-name{font-size:13px;font-weight:800;line-height:1.45}.price-strong{font-weight:800;white-space:nowrap}.total-card{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:18px;padding:19px 22px;border-radius:18px;color:#fff;background:linear-gradient(100deg,var(--gift-yellow),var(--gift-orange),var(--gift-red));box-shadow:0 12px 28px rgba(255,102,25,.2)}.total-card span{font-size:13px;opacity:.9}.total-card strong{font-size:25px;font-weight:800;white-space:nowrap}.receipt-note{margin-top:25px;padding-top:21px;border-top:1px solid var(--gift-line);text-align:center}.receipt-note p{margin:4px 0;color:#858b9b;font-size:12px}.receipt-note .thanks{color:var(--gift-dark);font-size:14px;font-weight:700}.receipt-note .heart{color:#ff4336}.rating-modal .modal-dialog{max-width:610px}.rating-modal .modal-content{border:0;border-radius:26px;overflow:hidden;box-shadow:0 28px 90px rgba(20,25,40,.25)}.rating-modal .modal-header{padding:24px 26px 18px;border:0;background:linear-gradient(180deg,#fff8f2,#fff)}.rating-modal .modal-title{font-size:22px;font-weight:800}.rating-modal .btn-close{width:38px;height:38px;padding:0;border-radius:50%;background-color:#f1f2f5;background-size:12px;opacity:1}.rating-intro{padding:0 26px 10px;color:#7a8192;font-size:13px;line-height:1.6}.rating-modal .modal-body{padding:8px 26px 26px}.rating-question{padding:17px 18px;margin-bottom:11px;border:1px solid var(--gift-line);border-radius:17px;background:#fff}.rating-question h4{margin:0 0 10px;color:var(--gift-dark);font-size:14px;font-weight:800}.gift-review-question .star-rating,.star-rating{display:flex;gap:5px;line-height:1}.star-rating .star{color:#d9dce3;cursor:pointer;font-size:30px;transition:transform .15s,color .15s}.star-rating .star:hover{transform:translateY(-2px) scale(1.05)}.star-rating .star.selected{color:#ffae18}.rating-result{margin-top:8px;color:#8b91a0;font-size:11px}.rating-result strong{color:#555d6e}.review-label{margin:17px 0 8px;color:var(--gift-dark);font-size:13px;font-weight:800}.review-textarea{min-height:115px;padding:14px 15px;border:1px solid #dfe2e9!important;border-radius:15px!important;font-size:13px;resize:vertical;box-shadow:none!important}.review-textarea:focus{border-color:#ff9b55!important;box-shadow:0 0 0 3px rgba(255,115,0,.08)!important}.rating-actions{display:flex;gap:9px;justify-content:flex-end;margin-top:17px}.btn-gift-light{border:0;border-radius:12px;padding:11px 18px;background:#f1f2f5;color:#606779;font-size:12px}.btn-gift-submit{border:0;border-radius:12px;padding:11px 22px;background:linear-gradient(90deg,#ff9f18,#ff5a1e);color:#fff;font-size:12px;font-weight:700;box-shadow:0 8px 20px rgba(255,100,25,.2)}.gift-open-review i{color:#f89828;margin-top:3px}.gift-open-review:hover{color:#f56b21}.gift-review-dialog{max-width:760px;width:calc(100% - 30px)}.gift-review-modal{position:relative;border:0!important;border-radius:28px;padding:28px 38px 27px;background:#fff;overflow:hidden;box-shadow:0 30px 100px rgba(0,0,0,.25)}.gift-review-close{position:absolute;right:20px;top:18px;z-index:100;width:47px;height:47px;padding:0;border:none;border-radius:50%;background:#f0f1f5;color:#656b7d;font-family:Arial,sans-serif;font-size:37px;font-weight:300;line-height:42px;text-align:center;cursor:pointer;transition:.2s}.gift-review-close:hover{background:#e5e7ed;color:#303542;transform:rotate(5deg)}.gift-review-hero{position:relative;height:72px}.gift-review-brand{position:absolute;left:50%;top:3px;transform:translateX(-50%);z-index:5;text-align:center}.gift-review-logo-img{display:block;width:170px;max-height:58px;object-fit:contain;margin:0 auto}.gift-review-tagline{margin-top:1px;color:#72788d;font-size:11px;line-height:1.4;white-space:nowrap}.gift-review-tagline span{color:#ff4b16;font-size:15px;vertical-align:-1px}.gift-review-side-message{position:absolute;left:8px;top:9px;width:145px;z-index:7;transform:rotate(-10deg);color:#171824;font-size:17px;line-height:1.22;font-weight:600;letter-spacing:-.3px}.gift-review-side-message strong{font-size:18px;font-weight:900}.gift-side-heart{position:absolute;right:-2px;top:26px;color:#ff681b;font-size:22px;transform:rotate(10deg)}.gift-orange-line{position:relative;width:110px;height:13px;margin:1px 0 0 9px;border-bottom:5px solid #ffa50e;border-radius:50%;transform:rotate(-4deg)}.gift-review-bear{position:absolute;right:-37px;top:17px;width:190px;height:170px;z-index:12;pointer-events:none}.gift-review-bear img{display:block;width:100%;height:100%;object-fit:contain;object-position:right top}.gift-bear-mark{position:absolute;display:block;width:7px;height:24px;border-radius:20px;background:#ff7417;z-index:-1}.gift-bear-mark.mark-one{left:-4px;top:63px;transform:rotate(-65deg)}.gift-bear-mark.mark-two{left:2px;top:40px;transform:rotate(-35deg)}.gift-bear-mark.mark-three{left:21px;top:26px;transform:rotate(-10deg)}.gift-review-heading{position:relative;z-index:8;max-width:520px;margin:-1px auto 0;color:#121321;text-align:center;font-size:36px;line-height:1.18;font-weight:900;letter-spacing:-.9px}.gift-review-heading span{color:#f24d17}.gift-review-subtitle{position:relative;z-index:7;max-width:565px;margin:13px auto 25px;color:#73798d;text-align:center;font-size:14px;line-height:1.65}.gift-review-subtitle span{color:#ff4b19;font-size:19px}.gift-rating-options{position:relative;z-index:20;display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-bottom:26px}.gift-rating-card{position:relative;min-height:165px;margin:0;padding:18px 10px 15px;border:2px solid transparent;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:transform .2s,border-color .2s,box-shadow .2s}.gift-rating-card input{position:absolute;opacity:0;pointer-events:none}.gift-rating-card:hover{transform:translateY(-3px)}.gift-rating-bad,.smile-choice.smile-bad{background:linear-gradient(145deg,#fff3f4,#ffe7e9)}.gift-rating-normal,.smile-choice.smile-normal{background:linear-gradient(145deg,#fffaf0,#fff3d9)}.gift-rating-good,.smile-choice.smile-good{background:linear-gradient(145deg,#effff8,#ddfcef)}.gift-rating-card.gift-selected{border-color:#ff741c;transform:translateY(-3px);box-shadow:0 10px 30px rgba(255,112,25,.14)}.gift-emoji{position:relative;width:73px;height:73px;margin-bottom:12px;border-radius:50%;box-shadow:0 9px 20px rgba(0,0,0,.12)}.gift-emoji-bad{background:linear-gradient(145deg,#ff5c66,#ee3448)}.gift-emoji-normal{background:linear-gradient(145deg,#ffd252,#ffb829)}.gift-emoji-good{background:linear-gradient(145deg,#62e9a7,#2dcc7d)}.emoji-eyes{position:absolute;left:19px;top:22px;width:36px;display:flex;justify-content:space-between}.emoji-eyes span{width:7px;height:10px;border-radius:50%;background:#542014}.emoji-happy-eyes{position:absolute;left:17px;top:23px;width:40px;display:flex;justify-content:space-between}.emoji-happy-eyes span{width:13px;height:8px;border-top:4px solid #164f39;border-radius:50% 50% 0 0}.emoji-mouth,.smile-mouth{position:absolute;left:50%;transform:translateX(-50%)}.emoji-mouth-bad{bottom:17px;width:28px;height:15px;border-top:5px solid #542014;border-radius:50% 50% 0 0}.emoji-mouth-normal{bottom:20px;width:27px;height:4px;border-radius:20px;background:#542014}.emoji-mouth-good{bottom:16px;width:31px;height:18px;border-bottom:5px solid #164f39;border-radius:0 0 50% 50%}.gift-rating-card strong{display:block;color:#151624;font-size:18px;font-weight:900;line-height:1.2}.gift-rating-card small{display:block;margin-top:5px;color:#73798c;font-size:12px;line-height:1.3}.gift-comment-title{display:flex;align-items:center;width:100%;margin-bottom:10px}.gift-comment-symbol{position:relative;width:27px;height:24px;margin-right:10px;border:3px solid #141827;border-radius:50%}.gift-comment-symbol::after{content:"";position:absolute;left:1px;bottom:-6px;width:9px;height:9px;border-left:3px solid #141827;transform:rotate(30deg)}.gift-comment-label{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.gift-comment-label strong{color:#171927;font-size:14px;font-weight:800}.gift-comment-label span{color:#747a8e;font-size:12px}.gift-counter{margin-left:auto;padding-left:10px;color:#646b80;font-size:13px}.gift-comment-box{width:100%;min-height:125px;display:flex;overflow:hidden;margin-bottom:13px;border:1px solid #d8dce6;border-radius:15px;background:#fff;transition:border-color .2s,box-shadow .2s}.camera-body,.camera-top{background:#555f7a;position:absolute}.gift-comment-box:focus-within{border-color:#ff812f;box-shadow:0 0 0 3px rgba(255,129,47,.08)}.gift-comment-box textarea{flex:1;width:100%;min-height:125px;padding:17px 18px;border:none!important;border-radius:0!important;outline:0!important;background:0 0;resize:none;box-shadow:none!important;color:#444a5d;font-size:14px;line-height:1.55;font-family:inherit}.gift-comment-box textarea::placeholder{color:#969cad;opacity:1}.gift-photo-upload{width:155px;min-width:155px;height:102px;align-self:center;margin:11px 11px 11px 0;border:1px dashed #adb4c5;border-radius:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:.2s}.gift-photo-upload:hover{border-color:#ff7624;background:#fffaf7}.gift-camera-icon{position:relative;width:39px;height:32px;margin-bottom:5px}.camera-body{left:2px;bottom:0;width:35px;height:25px;border-radius:4px}.camera-top{left:10px;top:1px;width:14px;height:8px;border-radius:3px 3px 0 0}.camera-lens{position:absolute;left:14px;bottom:6px;width:12px;height:12px;border:3px solid #fff;border-radius:50%;z-index:3}.smile-angry-eyes i,.smile-face{position:relative;border-radius:50%}.gift-photo-upload strong{color:#555d73;font-size:11px;line-height:1.3}.gift-photo-upload small{margin-top:2px;color:#9298a8;font-size:9px}.gift-photo-preview img{object-fit:cover}.gift-photo-preview button{padding:0}.gift-review-privacy{width:100%;display:flex;align-items:center;gap:13px;padding:13px 15px;margin-bottom:17px;border:1px solid #cce5f5;border-radius:13px;background:linear-gradient(90deg,#eff9ff,#f5fbff)}.gift-lock-icon{width:37px;min-width:37px;text-align:center;font-size:28px}.gift-privacy-text{flex:1}.gift-privacy-text strong{display:block;margin-bottom:3px;color:#455169;font-size:12px;line-height:1.4}.gift-privacy-text strong b{color:#243451;font-weight:900}.gift-privacy-text p{margin:0;color:#717b8e;font-size:10px;line-height:1.45}.gift-secure{display:flex;align-items:center;gap:7px;padding-left:12px}.gift-shield{width:32px;height:37px;display:flex;align-items:center;justify-content:center;background:#23a6a5;color:#fff;font-size:17px;font-weight:700;clip-path:polygon(50% 0,90% 15%,88% 65%,50% 100%,12% 65%,10% 15%)}.gift-secure>div:last-child{display:flex;flex-direction:column}.gift-secure strong{color:#40516b;font-size:12px;line-height:1}.gift-secure small{margin-top:3px;color:#6f788c;font-size:8px}.gift-review-submit{position:relative;width:100%;height:58px;display:flex;align-items:center;justify-content:center;gap:16px;border-radius:50px;text-decoration:none!important;overflow:hidden;background:linear-gradient(90deg,#ffb51b 0,#ff8a17 25%,#ff641a 57%,#ff3122 100%);box-shadow:0 12px 28px rgba(255,87,25,.25);transition:transform .2s,box-shadow .2s}.gift-review-submit:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(255,87,25,.32)}.gift-submit-text{color:#fff;font-size:18px;font-weight:800}.gift-submit-arrow{color:#fff;font-family:Arial,sans-serif;font-size:33px;font-weight:300;line-height:1}.gift-reason-chip,.gift-review-submit,.smile-choice{font-family:inherit;cursor:pointer}.gift-review-footer{width:100%;display:flex;align-items:center;gap:15px;margin-top:20px}.gift-footer-line{flex:1;height:1px;background:#dfe2e9}.gift-footer-heart{color:#ff3d36;font-size:23px;line-height:1}.gift-review-thanks{margin:6px 0 0;text-align:center;color:#697084;font-size:11px;line-height:1.5}.gift-review-thanks span{color:#ff3e35;font-size:17px;margin-left:3px}@media (max-width:767px){.page-wrap{padding:10px 8px 25px}.rating-modal .modal-content,.receipt-container{border-radius:20px}.receipt-top{padding:24px 16px 22px}.brand-logo{width:150px;height:58px;margin-bottom:8px}.receipt-title{font-size:22px}.gift-comment-label strong,.gift-review-side-message strong,.receipt-subtitle,.total-card span{font-size:11px}.order-badge{padding:7px 10px;font-size:10px}.receipt-body{padding:20px 13px 25px}.section-head{margin-bottom:11px}.section-icon{width:32px;height:32px}.gift-submit-text,.section-head h5{font-size:15px}.info-grid{grid-template-columns:1fr;gap:9px;margin-bottom:24px}.info-card{min-height:auto;padding:13px 14px;border-radius:14px}.table-shell{border:0;overflow:visible;background:0 0}.table-responsive{overflow:visible!important}.products-table,.products-table tbody,.products-table td,.products-table tr{display:block;width:100%}.gift-secure,.products-table thead{display:none}.products-table tbody{display:grid;gap:11px}.products-table tbody tr{padding:7px 14px;border:1px solid #e9ebf0!important;border-radius:16px;background:#fff;box-shadow:0 6px 20px rgba(31,37,55,.055)}.products-table tbody td{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:42px;padding:9px 0!important;border:0!important;border-bottom:1px solid #f0f1f4!important;text-align:right;font-size:12px}.products-table tbody td:last-child{border-bottom:0!important}.products-table tbody td::before{content:attr(data-label);flex:0 0 38%;color:#9398a7;text-align:left;font-size:10px;font-weight:600}.products-table tbody td:first-child{display:block;padding:12px 0!important;text-align:left}.products-table tbody td:first-child::before{display:block;margin-bottom:5px}.product-name{display:block;font-size:13px}.total-card{margin-top:13px;padding:16px;border-radius:15px}.total-card strong{font-size:20px}.rating-modal .modal-dialog{margin:10px}.rating-modal .modal-header{padding:20px 18px 12px}.rating-modal .modal-title{font-size:18px}.rating-intro{padding:0 18px 8px;font-size:11px}.rating-modal .modal-body{padding:7px 15px 18px}.rating-question{padding:14px;border-radius:14px}.star-rating .star{font-size:28px}.rating-actions{flex-direction:column-reverse}.btn-gift-light,.btn-gift-submit{width:100%;padding:13px}.gift-review-dialog{width:calc(100% - 18px);margin:9px auto}.gift-review-modal{padding:21px 15px 20px;border-radius:21px}.gift-review-close{right:10px;top:10px;width:37px;height:37px;font-size:28px;line-height:34px}.gift-review-hero{height:100px;margin-bottom:0}.gift-review-brand{top:1px}.gift-review-logo-img{width:120px;max-height:45px}.gift-review-tagline{font-size:7px}.gift-counter,.gift-review-tagline span{font-size:10px}.gift-review-side-message{left:1px;top:8px;width:88px;font-size:10px;line-height:1.25}.gift-side-heart{right:-2px;top:18px;font-size:13px}.gift-orange-line{width:68px;height:8px;margin-left:4px;border-bottom-width:3px}.gift-review-bear{right:-31px;top:20px;width:117px;height:112px}.gift-bear-mark{width:4px;height:15px}.gift-bear-mark.mark-one{left:3px;top:43px}.gift-bear-mark.mark-two{left:8px;top:28px}.gift-bear-mark.mark-three{left:19px;top:19px}.gift-review-heading{max-width:300px;font-size:25px;line-height:1.17;letter-spacing:-.5px}.gift-review-subtitle{max-width:310px;margin:10px auto 18px;padding:0 10px;font-size:11px;line-height:1.5}.gift-rating-options{gap:7px;margin-bottom:21px}.gift-rating-card{min-height:125px;padding:12px 3px;border-radius:14px}.gift-emoji{width:53px;height:53px;margin-bottom:9px}.emoji-eyes{left:14px;top:16px;width:26px}.emoji-eyes span{width:5px;height:7px}.emoji-happy-eyes{left:12px;top:16px;width:29px}.emoji-happy-eyes span{width:10px;height:6px;border-top-width:3px}.emoji-mouth-bad{bottom:12px;width:21px;height:11px;border-top-width:4px}.emoji-mouth-normal{bottom:15px;width:20px;height:3px}.emoji-mouth-good{bottom:11px;width:23px;height:14px;border-bottom-width:4px}.gift-rating-card strong{font-size:13px}.gift-rating-card small{font-size:9px;text-align:center}.gift-comment-symbol{width:22px;min-width:22px;height:20px;margin-right:7px;border-width:2px}.gift-comment-label span,.gift-privacy-text strong,.gift-review-thanks{font-size:9px}.gift-comment-box{min-height:145px;flex-direction:column}.gift-comment-box textarea{min-height:80px;padding:13px 14px;font-size:12px}.gift-photo-upload{width:auto;min-width:0;height:65px;margin:0 10px 10px;flex-direction:row;gap:7px}.gift-camera-icon{transform:scale(.75);margin:0 -3px 0 0}.gift-review-privacy{gap:8px;padding:10px 11px}.gift-lock-icon{width:27px;min-width:27px;font-size:21px}.gift-privacy-text p{font-size:8px}.gift-review-submit{height:52px;gap:10px}.gift-submit-arrow{font-size:27px}.gift-review-footer{margin-top:17px;gap:10px}.gift-footer-heart{font-size:19px}.gift-review-heading{margin-top:-50px}}@media (max-width:390px){.gift-review-side-message{transform:rotate(-8deg) scale(.9);transform-origin:left top}.gift-review-bear{width:105px;right:-30px}.gift-review-logo-img{width:105px}.gift-review-heading{font-size:23px}.gift-rating-card strong{font-size:12px}.gift-rating-card small{font-size:8px}}.gift-review-modal form{margin:0}.gift-review-questions{display:grid;gap:12px;margin:0 0 20px}.gift-review-question{border:1px solid #edf0f5;border-radius:17px;padding:15px 17px;background:linear-gradient(145deg,#fff,#fbfbfd)}.gift-review-question h4{margin:0 0 9px;color:#171927;font-size:14px;font-weight:800;line-height:1.45}.gift-review-question .star-rating .star{font-size:31px;color:#d9dce4;cursor:pointer;transition:.18s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.04))}.gift-review-question .star-rating .star.selected,.gift-review-question .star-rating .star:hover{color:#ffad19;transform:translateY(-1px)}.gift-review-question .rating-result{margin-top:8px;color:#7a8091;font-size:11px}.gift-review-question .rating-result strong{color:#4d5365}.gift-review-submit{border:0}.gift-review-submit:disabled{opacity:.55;cursor:not-allowed;transform:none}.smile-choice.selected,.smile-choice:hover{transform:translateY(-2px)}.gift-review-bear img{object-fit:contain}.smile-rating{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.smile-choice{appearance:none;-webkit-appearance:none;border:2px solid transparent;border-radius:16px;padding:12px 7px 10px;background:#f7f8fb;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;transition:.2s}.smile-choice.smile-very-bad{background:linear-gradient(145deg,#fff0f2,#ffdce2)}.smile-choice.selected{border-color:#ff741c;box-shadow:0 9px 24px rgba(255,112,25,.13)}.smile-face{display:block;width:58px;height:58px;box-shadow:0 8px 17px rgba(0,0,0,.12)}.smile-angry-eyes,.smile-eyes{position:absolute;justify-content:space-between}.smile-very-bad .smile-face{background:linear-gradient(145deg,#ff3e57,#e91f3d)}.smile-bad .smile-face{background:linear-gradient(145deg,#ff646c,#ee3548)}.smile-normal .smile-face{background:linear-gradient(145deg,#ffd35a,#ffb72a)}.smile-good .smile-face{background:linear-gradient(145deg,#66e9aa,#2dcc7d)}.smile-eyes{left:15px;top:17px;width:28px;display:flex}.smile-eyes i{width:6px;height:8px;border-radius:50%;background:#573027}.smile-angry-eyes{left:14px;top:16px;width:30px;display:flex}.smile-angry-eyes i{width:9px;height:9px;background:#4d1e20}.mouth-bad,.mouth-very-bad,.smile-happy-eyes i{border-radius:50% 50% 0 0}.smile-angry-eyes i:first-child{transform:rotate(18deg)}.smile-angry-eyes i:last-child{transform:rotate(-18deg)}.smile-angry-eyes i:first-child::before,.smile-angry-eyes i:last-child::before{content:"";position:absolute;top:-5px;width:13px;height:3px;border-radius:4px;background:#4d1e20}.smile-angry-eyes i:first-child::before{left:-4px;transform:rotate(24deg)}.smile-angry-eyes i:last-child::before{right:-4px;transform:rotate(-24deg)}.smile-happy-eyes{position:absolute;left:13px;top:18px;width:32px;display:flex;justify-content:space-between}.smile-happy-eyes i{width:11px;height:7px;border-top:3px solid #17503a}.mouth-very-bad{bottom:11px;width:25px;height:14px;border-top:5px solid #4d1e20}.mouth-bad{bottom:12px;width:22px;height:12px;border-top:4px solid #573027}.mouth-normal{bottom:15px;width:21px;height:3px;border-radius:10px;background:#573027}.mouth-good{bottom:11px;width:24px;height:14px;border-bottom:4px solid #17503a;border-radius:0 0 50% 50%}.smile-title{color:#252838;font-size:11px;font-weight:800;line-height:1.25;text-align:center}.gift-photo-preview{display:none;position:relative;width:92px;height:92px;margin:0 0 14px}.gift-photo-preview img{width:100%;height:100%;object-fit:cover;border-radius:13px;border:1px solid #e4e6ec}.gift-photo-preview button{position:absolute;right:-8px;top:-8px;width:25px;height:25px;border:0;border-radius:50%;background:#ff4e32;color:#fff;font-size:18px;line-height:22px;cursor:pointer}.gift-reason-section{width:100%;margin:0 0 20px;padding:18px;border:1px solid #f2e6e8;border-radius:18px;background:linear-gradient(135deg,#fff8f8 0,#fff4f5 100%)}.gift-reason-header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:13px}.gift-reason-title{display:flex;align-items:center;gap:9px;color:#171927;font-size:14px;font-weight:900}.gift-reason-title-icon{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:2px solid #1d2440;border-radius:50%;color:#1d2440;background:#fff;font-size:14px;font-weight:900;line-height:1}.gift-reason-optional{color:#8b91a2;font-size:11px;white-space:nowrap}.gift-reason-chips{display:flex;flex-wrap:wrap;gap:9px}.gift-reason-chip{min-height:42px;display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border:1px solid #e0e3ea;border-radius:999px;background:#fff;color:#343a50;font-size:12px;font-weight:700;line-height:1.25;box-shadow:0 4px 12px rgba(25,31,48,.035);transition:.18s;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.gift-reason-chip:hover{transform:translateY(-1px);border-color:#ff9a57;box-shadow:0 7px 16px rgba(255,115,0,.08)}.gift-reason-chip.selected{border-color:#ff741c;background:#fff1e8;color:#e85d13;box-shadow:0 7px 18px rgba(255,112,25,.12)}.gift-reason-chip-icon{display:inline-flex;align-items:center;justify-content:center;flex:0 0 22px}.gift-reason-chip.selected .gift-reason-chip-icon{background:#ff741c;color:#fff}@media(max-width:767px){.gift-review-question{padding:12px 13px;border-radius:14px}.gift-review-question h4{font-size:12px}.gift-review-question .star-rating .star{font-size:27px}.smile-rating{gap:6px}.smile-choice{padding:9px 3px 8px;border-radius:13px}.smile-face{width:48px;height:48px}.smile-eyes{left:12px;top:14px;width:24px}.smile-angry-eyes{left:11px;top:13px;width:26px}.smile-angry-eyes i{width:7px;height:7px}.smile-angry-eyes i:first-child::before,.smile-angry-eyes i:last-child::before{width:11px;height:2px;top:-4px}.smile-happy-eyes{left:11px;top:15px;width:27px}.mouth-very-bad{bottom:9px;width:21px;height:12px;border-top-width:4px}.mouth-bad{bottom:10px;width:19px;height:10px}.mouth-normal{bottom:13px;width:18px}.mouth-good{bottom:9px;width:21px;height:12px}.smile-title{font-size:9px}.gift-reason-section{padding:14px 12px;margin-bottom:17px;border-radius:15px}.gift-reason-header{align-items:flex-start;margin-bottom:11px}.gift-reason-title{gap:7px;font-size:12px}.gift-reason-title-icon{width:24px;height:24px;font-size:12px}.gift-reason-optional{font-size:9px;padding-top:4px}.gift-reason-chips{gap:7px}.gift-reason-chip{min-height:38px;padding:8px 10px;font-size:10px;gap:6px;touch-action:manipulation}.gift-reason-chip-icon{width:19px;height:19px;flex-basis:19px;font-size:10px}.gift-comment-box textarea{font-size:16px}}.gift-reason-chip-icon{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 32px;border-radius:50%;background:#f4f5f8;color:#252c47;font-family:Arial,sans-serif;font-size:20px;font-weight:800}.gift-reason-chip{width:49%}
</style>
</head>
<body>

<div class="page-wrap">
    <div class="receipt-container">
        <div class="receipt-top">
            <a href="{{ route('index') }}" aria-label="Giftoy">
                <img src="{{ asset('/assets/images/logo.svg') }}" class="brand-logo" alt="Giftoy">
            </a>

            <h1 class="receipt-title">ინფორმაცია შეკვეთაზე</h1>
            <p class="receipt-subtitle">თქვენი შენაძენის დეტალური ინფორმაცია</p>

            <div class="order-badges">
                <div class="order-badge">შეკვეთა <strong>#{{ $order->order_number }}</strong></div>
                <div class="order-badge">{{ $order->formatted_order_date }}</div>
            </div>
        </div>

        <div class="receipt-body">
            @if (\Session::has('Success'))
                <div class="alert alert-success modern-alert">{!! \Session::get('Success') !!}</div>
            @endif

            @if (\Session::has('Error'))
                <div class="alert alert-danger modern-alert">{!! \Session::get('Error') !!}</div>
            @endif

            <div class="section-head">
                <span class="section-icon">i</span>
                <h5>ზოგადი ინფორმაცია</h5>
            </div>

            <div class="info-grid">
                <div class="info-card">
                    <span class="info-label">თანამშრომელი</span>
                    <div class="info-value">
                        @if($order->admin)
                            {{ $order->admin->name }} {{ mb_substr($order->admin->surname, 0, 1) }}.
                        @else
                            {{ $order->employee_name }}
                        @endif
                    </div>
                </div>

                <div class="info-card">
                    <span class="info-label">მაღაზია</span>
                    <div class="info-value">
                        <a href="https://www.google.com/maps?q={{ $order->stock->latitude }},{{ $order->stock->longitude }}" target="_blank" rel="noopener">
                            {{ $order->stock->address }} ↗
                        </a>
                    </div>
                </div>
            </div>

            <div class="section-head">
                <span class="section-icon">▦</span>
                <h5>ინფორმაცია პროდუქციაზე</h5>
            </div>

            <div class="table-shell">
                <div class="table-responsive">
                    <table class="table products-table">
                        <thead>
                            <tr>
                                <th>პროდუქტი</th>
                                <th>შტრიხკოდი</th>
                                <th>რაო.</th>
                                <th>ფასი</th>
                                <th>სულ</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($order->order_details as $item)
                                <tr>
                                    <td data-label="პროდუქტი">
                                        @if($item->product->img)<img src="{{ $item->product->get_image }}" style="width:100px">@endif
                                        <strong class="product-name">{{ $item->product->title }}</strong>
                                    </td>
                                    <td data-label="შტრიხკოდი">{{ $item->product->barcode }}</td>
                                    <td data-label="რაოდენობა">{{ $item->quantity }}</td>
                                    <td data-label="ფასი">{{ number_format($item->base_price, 2) }} ₾</td>
                                    <td data-label="სულ"><strong class="price-strong">{{ number_format($item->total_price, 2) }} ₾</strong></td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="total-card">
                <span>შეკვეთის სრული ღირებულება</span>
                <strong>{{ number_format($order->total_price, 2) }} ₾</strong>
            </div>

            <div class="receipt-note">
                <p>გაყიდული საქონელი უკან არ ბრუნდება!</p>
                <p class="thanks">მადლობა შენაძენისთვის! <span class="heart">♥</span></p>
            </div>
        </div>
    </div>
</div>


<div class="modal fade" id="myModal" tabindex="-1" aria-labelledby="giftReviewModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered gift-review-dialog">
        <div class="modal-content gift-review-modal">

            <button type="button"
                    class="gift-review-close"
                    data-bs-dismiss="modal"
                    aria-label="Close">×</button>

            <div class="gift-review-hero">
                <div class="gift-review-side-message">
                    <div>
                        თქვენი აზრი<br>
                        ჩვენთვის<br>
                        <strong>მნიშვნელოვანია!</strong>
                    </div>
                    <span class="gift-side-heart">♥</span>
                    <div class="gift-orange-line"></div>
                </div>

                <div class="gift-review-brand">
                    <img src="{{ asset('/assets/images/logo.svg') }}"
                         alt="Giftoy"
                         class="gift-review-logo-img">

                    <div class="gift-review-tagline">
                        სათამაშო ბავშვების საქართველოსთვის
                        <span>♥</span>
                    </div>
                </div>

                <div class="gift-review-bear">
                    <img src="{{ asset('/assets/images/bear.webp') }}"
                         alt="Giftoy Bear">
                </div>
            </div>

            <div class="gift-review-heading" id="giftReviewModalLabel">
                როგორ შეაფასებთ<br>
                ჩვენს <span>მომსახურებას?</span>
            </div>

            <div class="gift-review-subtitle">
                თქვენი შეფასებით გვეხმარებით, რომ უფრო მეტად
                გავაუმჯობესოთ ჩვენი მომსახურება!
                <span>♥</span>
            </div>

            <form action="{{ route('receipt.rate.store') }}" method="POST" enctype="multipart/form-data">
                @csrf
                <input type="hidden" name="order_id" value="{{ $order->id }}">

                <div class="gift-review-questions">
                    @foreach($questions as $key => $question)
                        <input type="hidden" name="question_id[]" value="{{ $question->id }}">
                        <input type="hidden"
                               name="rating-{{ $question->id }}"
                               class="rating-input"
                               value="0">

                        <div class="gift-review-question">
{{--                            <h4>{{ $question->question }}</h4>--}}

                            <div class="smile-rating" data-question-id="{{ $question->id }}">
                                <button type="button" class="smile-choice smile-very-bad" data-value="5" aria-label="ძალიან ცუდი" title="ძალიან ცუდი">
                                    <span class="smile-face">
                                        <span class="smile-angry-eyes"><i></i><i></i></span>
                                        <span class="smile-mouth mouth-very-bad"></span>
                                    </span>
                                    <span class="smile-title">ძალიან ცუდი</span>
                                </button>

                                <button type="button" class="smile-choice smile-bad"
                                        data-value="10"
                                        aria-label="ცუდი">
                                    <span class="smile-face">
                                        <span class="smile-eyes"><i></i><i></i></span>
                                        <span class="smile-mouth mouth-bad"></span>
                                    </span>
                                    <span class="smile-title">ცუდი</span>
                                </button>

                                <button type="button" class="smile-choice smile-good"
                                        data-value="{{ $question->max_rating }}"
                                        aria-label="კარგი">
                                        <span class="smile-face">
                                        <span class="smile-happy-eyes"><i></i><i></i></span>
                                        <span class="smile-mouth mouth-good"></span>
                                    </span>
                                    <span class="smile-title">კარგი</span>
                                </button>

                                {{-- 
                                    <button type="button" class="smile-choice smile-normal"
                                        data-value="15"
                                        aria-label="კარგი">
                                    <span class="smile-face">
                                        <span class="smile-eyes"><i></i><i></i></span>
                                        <span class="smile-mouth mouth-normal"></span>
                                    </span>
                                    <span class="smile-title">კარგი</span>
                                </button>


                                <button type="button" class="smile-choice smile-good"
                                        data-value="{{ $question->max_rating }}"
                                        aria-label="ძალიან კარგი">
                                    <span class="smile-face">
                                        <span class="smile-happy-eyes"><i></i><i></i></span>
                                        <span class="smile-mouth mouth-good"></span>
                                    </span>
                                    <span class="smile-title">ძალიან კარგი</span>
                                </button>

                                --}}
                            </div>

                            <div class="rating-result">
                                <strong>თქვენი შეფასება:</strong>
                                <span class="rating-value">არ არის არჩეული</span>
                            </div>
                        </div>
                    @endforeach
                </div>


                <div class="gift-reason-section">
                    <div class="gift-reason-header">
                        <div class="gift-reason-title">
                            <span class="gift-reason-title-icon">?</span>
                            <span>რა იყო მთავარი მიზეზი?</span>
                        </div>
                        <span class="gift-reason-optional">(სურვილისამებრ)</span>
                    </div>

                    <div class="gift-reason-chips">
                        <button type="button" class="gift-reason-chip" data-reason="თანამშრომლის დამოკიდებულება">
                            <span class="gift-reason-chip-icon">
                            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="30" fill="#EEF4FF"/>
<circle cx="32" cy="24" r="9" fill="#2563EB"/>
<path d="M16 50C17.6 40.7 23.6 36 32 36C40.4 36 46.4 40.7 48 50" fill="#2563EB"/>
<circle cx="32" cy="24" r="5.5" fill="#60A5FA" opacity=".55"/>
</svg>
                            </span>
                            <span>თანამშრომლის დამოკიდებულება</span>
                        </button>

                        <button type="button" class="gift-reason-chip" data-reason="სისუფთავე გარემო">
                            <span class="gift-reason-chip-icon">
                            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="30" fill="#FFF7E6"/>
<path d="M36.5 11L18 36H30L26.5 53L46 27H34L36.5 11Z" fill="#FFB000"/>
</svg>
                            </span>
                            <span>სისუფთავე გარემო</span>
                        </button>

                        <button type="button" class="gift-reason-chip" data-reason="პროდუქციის არჩევანი">
                            <span class="gift-reason-chip-icon">
                            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="30" fill="#FFF0F3"/>
<path d="M18 25H46L43.5 50H20.5L18 25Z" fill="#F43F5E"/>
<path d="M25 27V22C25 18.1 28.1 15 32 15C35.9 15 39 18.1 39 22V27" stroke="#BE123C" stroke-width="4" stroke-linecap="round"/>
<path d="M21 25H43L42 32H22L21 25Z" fill="#FB7185" opacity=".8"/>
</svg>
                            </span>
                            <span>პროდუქციის არჩევანი</span>
                        </button>

                        <button type="button" class="gift-reason-chip" data-reason="მომსახურების სისწრაფე">
                            <span class="gift-reason-chip-icon">
                            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="30" fill="#FFF8E7"/>
<path d="M32 13C33.9 22 37 25.1 46 27C37 28.9 33.9 32 32 41C30.1 32 27 28.9 18 27C27 25.1 30.1 22 32 13Z" fill="#FFC107"/>
<path d="M48 36C49 40.5 50.5 42 55 43C50.5 44 49 45.5 48 50C47 45.5 45.5 44 41 43C45.5 42 47 40.5 48 36Z" fill="#FFB000"/>
<path d="M18 39C18.8 42.6 20.4 44.2 24 45C20.4 45.8 18.8 47.4 18 51C17.2 47.4 15.6 45.8 12 45C15.6 44.2 17.2 42.6 18 39Z" fill="#FFD54F"/>
</svg>
                            </span>
                            <span>მომსახურების სისწრაფე</span>
                        </button>

                        <!-- <button type="button" class="gift-reason-chip" data-reason="სხვა">
                            <span class="gift-reason-chip-icon">•••</span>
                            <span>სხვა</span>
                        </button> -->
                    </div>
                </div>

                <div class="gift-comment-title">
                    <div class="gift-comment-symbol"><span></span></div>

                    <div class="gift-comment-label">
                        <strong>გსურთ, კომენტარის დატოვება</strong>
                        <span>(სურვილისამებრ)</span>
                    </div>

                    <div class="gift-counter">
                        <span id="giftReviewCount">0</span>/300
                    </div>
                </div>

                <div class="gift-comment-box">
                    <textarea id="giftReviewText"
                              class="review-textarea"
                              name="comment"
                              maxlength="300"
                              placeholder="დაგვიტოვეთ თქვენი შთაბეჭდილება..."></textarea>

{{--                    <label class="gift-photo-upload" for="giftReviewPhoto">--}}
{{--                        <input type="file"--}}
{{--                               id="giftReviewPhoto"--}}
{{--                               name="photo"--}}
{{--                               accept="image/jpeg,image/png,image/webp"--}}
{{--                               hidden>--}}

{{--                        <div class="gift-camera-icon">--}}
{{--                            <span class="camera-body"></span>--}}
{{--                            <span class="camera-lens"></span>--}}
{{--                            <span class="camera-top"></span>--}}
{{--                        </div>--}}

{{--                        <strong>ფოტოს დამატება</strong>--}}
{{--                        <small>JPG, PNG ან WEBP</small>--}}
{{--                    </label>--}}
                </div>

                <div id="giftPhotoPreview" class="gift-photo-preview">
                    <img id="giftPreviewImage" src="" alt="არჩეული ფოტო">
                    <button type="button" id="giftRemovePhoto" aria-label="ფოტოს წაშლა">×</button>
                </div>

                <div class="gift-review-privacy">
                    <div class="gift-lock-icon">🔒</div>

                    <div class="gift-privacy-text">
                        <strong>
                            თქვენი შეფასება არის
                            <b>კონფიდენციალური</b>
                        </strong>
                        <p>
                            ინფორმაცია გამოიყენება მხოლოდ მომსახურების
                            ხარისხის გასაუმჯობესებლად.
                        </p>
                    </div>

                    <div class="gift-secure">
                        <div class="gift-shield">✓</div>
                        <div>
                            <strong>100%</strong>
                            <small>კონფიდენციალურობა</small>
                        </div>
                    </div>
                </div>

                <button type="submit" class="gift-review-submit">
                    <span class="gift-submit-text">შეფასების გაგზავნა</span>
                    <span class="gift-submit-arrow">→</span>
                </button>
            </form>

            <div class="gift-review-footer">
                <span class="gift-footer-line"></span>
                <span class="gift-footer-heart">♥</span>
                <span class="gift-footer-line"></span>
            </div>

            <p class="gift-review-thanks">
                მადლობა, რომ ჩვენთან ერთად ქმნით უკეთეს გამოცდილებას!
                <span>♥</span>
            </p>
        </div>
    </div>
</div>


<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
    document.addEventListener('DOMContentLoaded', function () {

        const reviewText = document.getElementById('giftReviewText');
        const reviewCount = document.getElementById('giftReviewCount');
        if (reviewText && reviewCount) {
            const updateReviewCount = function () {
                reviewCount.textContent = reviewText.value.length;
            };
            reviewText.addEventListener('input', updateReviewCount);
            updateReviewCount();
        }


        // Quick reason buttons: add/remove selected reasons directly in the textarea.
        const reasonButtons = document.querySelectorAll('.gift-reason-chip');
        const reasonLinePrefix = 'მთავარი მიზეზი: ';

        function syncReasonButtonsToTextarea() {
            if (!reviewText) return;

            const selectedReasons = Array.from(document.querySelectorAll('.gift-reason-chip.selected'))
                .map(function (button) {
                    return button.dataset.reason;
                })
                .filter(Boolean);

            let lines = reviewText.value.split(/\r?\n/).filter(function (line) {
                return !line.startsWith(reasonLinePrefix);
            });

            // Remove only empty lines created by this helper from the beginning.
            while (lines.length && lines[0].trim() === '') {
                lines.shift();
            }

            let manualComment = lines.join('\n');
            let nextValue = selectedReasons.length
                ? reasonLinePrefix + selectedReasons.join(', ') + (manualComment ? '\n' + manualComment : '')
                : manualComment;

            // Respect the textarea maxlength without allowing JS to exceed it.
            const maxLength = parseInt(reviewText.getAttribute('maxlength') || '300', 10);
            if (nextValue.length > maxLength) {
                nextValue = nextValue.slice(0, maxLength);
            }

            reviewText.value = nextValue;
            reviewText.dispatchEvent(new Event('input', { bubbles: true }));
        }

        reasonButtons.forEach(function (button) {
            button.addEventListener('click', function (event) {
                event.preventDefault();

                button.classList.toggle('selected');
                syncReasonButtonsToTextarea();

                // Do not focus the textarea on mobile. iOS Safari can zoom the page
                // when an input/textarea receives focus. Desktop keeps the old behavior.
                if (reviewText && window.matchMedia('(min-width: 768px)').matches) {
                    reviewText.focus({ preventScroll: true });
                }
            });
        });


        @if($order->poll()->count() == 0)
            const modalElement = document.getElementById('myModal');
            if (modalElement) {
                const myModal = new bootstrap.Modal(modalElement);
                myModal.show();
            }
        @endif

        document.querySelectorAll('.smile-rating').forEach(function (ratingBox) {
            const choices = ratingBox.querySelectorAll('.smile-choice');
            const questionId = ratingBox.dataset.questionId;
            const hiddenInput = document.querySelector('input[name="rating-' + questionId + '"]');
            const resultBox = ratingBox.nextElementSibling;
            const ratingDisplay = resultBox ? resultBox.querySelector('.rating-value') : null;

            choices.forEach(function (choice) {
                choice.addEventListener('click', function () {
                    choices.forEach(function (item) {
                        item.classList.remove('selected');
                    });

                    choice.classList.add('selected');

                    if (hiddenInput) {
                        hiddenInput.value = choice.dataset.value;
                    }

                    if (ratingDisplay) {
                        ratingDisplay.textContent = choice.querySelector('.smile-title').textContent;
                    }
                });
            });
        });

        const photoInput = document.getElementById('giftReviewPhoto');
        const previewBox = document.getElementById('giftPhotoPreview');
        const previewImage = document.getElementById('giftPreviewImage');
        const removePhoto = document.getElementById('giftRemovePhoto');

        if (photoInput && previewBox && previewImage) {
            photoInput.addEventListener('change', function () {
                const file = this.files && this.files[0] ? this.files[0] : null;

                if (!file) {
                    previewBox.style.display = 'none';
                    previewImage.src = '';
                    return;
                }

                if (!file.type.startsWith('image/')) {
                    this.value = '';
                    previewBox.style.display = 'none';
                    previewImage.src = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = function (event) {
                    previewImage.src = event.target.result;
                    previewBox.style.display = 'block';
                };
                reader.readAsDataURL(file);
            });
        }

        if (removePhoto && photoInput && previewBox && previewImage) {
            removePhoto.addEventListener('click', function () {
                photoInput.value = '';
                previewImage.src = '';
                previewBox.style.display = 'none';
            });
        }
    });
</script>
</body>
</html>
