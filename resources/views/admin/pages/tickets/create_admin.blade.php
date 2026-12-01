@extends('admin.layouts.app')

@push('css')

   <link href="{{ asset('admin/libs/datatables.net-bs4/css/dataTables.bootstrap4.min.css') }}" rel="stylesheet"

         type="text/css"/>

   <link href="{{ asset('admin/libs/datatables.net-buttons-bs4/css/buttons.bootstrap4.min.css') }}"

         rel="stylesheet" type="text/css"/>



   <!-- Responsive datatable examples -->

   <link href="{{ asset('admin/libs/datatables.net-responsive-bs4/css/responsive.bootstrap4.min.css') }}"

         rel="stylesheet" type="text/css"/>



   <link href="{{ asset('/admin/libs/select2/css/select2.min.css') }}" rel="stylesheet" type="text/css" />

   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/font/bootstrap-icons.min.css">

@endpush

@section('content')

<style>

:root{

   --navy:#081521;

   --bg:#f3f6fa;

   --card:#ffffff;

   --text:#111318;

   --muted:#788394;

   --border:#dce2ea;

   --blue:#1684f8;

   --blue-soft:#eaf4ff;

   --green:#18c878;

   --orange:#ff9518;

   --red:#ff3042;

   --shadow:0 20px 60px rgba(18,39,68,.08);

}

.desktop-card{

   /* max-width:1520px; */

   margin:0 auto;

   background:#fff;

   border-radius:24px;

   /* box-shadow:var(--shadow); */

   overflow:hidden;

}



.card-top{

   display:flex;

   align-items:center;

   gap:20px;

   /* padding:28px 34px 24px; */

   border-bottom:1px solid #edf0f4;

}



.title-icon{

   width:54px;

   height:54px;

   border-radius:18px;

   background:linear-gradient(145deg,#edf7ff,#ddebff);

   color:var(--blue);

   display:grid;

   place-items:center;

   flex:0 0 auto;

   font-size:30px;

}



.card-top h1{

   font-size:22px;

   margin:0 0 8px;

   font-weight:900;

   letter-spacing:-.4px;

}



.card-top p{

   margin:0;

   font-size:16px;

   color:var(--muted);

   max-width:900px;

   line-height:1.55;

}



.form-area{

   padding-bottom: 10px;

   padding-top: 10px;

}



.form-grid{

   display:grid;

   grid-template-columns:1.35fr .85fr;

   gap:28px;

   align-items:start;

}



.left-column,

.right-column{

   display:grid;

   gap:20px;

}



.field-card{

   border:1px solid #edf0f4;

   border-radius:18px;

   padding:20px;

   background:#fff;

}



.field-label{

   display:flex;

   align-items:center;

   gap:10px;

   font-size:14px;

   font-weight:800;

   margin-bottom:10px;

}



.field-label i{

   color:#536176;

   font-size:21px;

}



.req{color:#c51c20}



.form-control{



   border:1.5px solid var(--border);

   border-radius:11px;

   font-size:13px;

   padding:13px 15px;

   box-shadow:none!important;

}



.form-control:focus{

   border-color:var(--blue);

   box-shadow:0 0 0 4px rgba(22,132,248,.08)!important;

}



.form-control::placeholder{

   color:#97a0ae;

}



textarea.form-control{

   height:176px;

   resize:none;

   padding-bottom:35px;

}



.textarea-wrap{

   position:relative;

}



.count{

   position:absolute;

   right:14px;

   bottom:10px;

   color:#667286;

   font-size:14px;

}



.phone-wrap{

   display:grid;

   grid-template-columns:160px 1fr;

   gap:12px;

}



.phone-country{

   min-height:54px;

   border:1.5px solid var(--border);

   border-radius:11px;

   background:#fff;

   padding:0 14px;

   display:flex;

   align-items:center;

   gap:10px;

   cursor:pointer;

}



.phone-country .flag{

   font-size:24px;

}



.help-text{

   margin-top:7px;

   font-size:13px;

   color:#818b99;

}



/* COMMUNICATION */

.communication-grid{

   display:grid;

   grid-template-columns:repeat(3,1fr);

   gap:11px;

}



.comm-card{

   min-height:74px;

   border:1.5px solid var(--border);

   border-radius:12px;

   padding:12px 14px;

   display:flex;

   align-items:center;

   gap:11px;

   cursor:pointer;

   background:#fff;

   transition:.18s;

}



.comm-card:hover{

   border-color:#9ccaf9;

}



.comm-card.active{

   border-color:var(--blue);

   background:var(--blue-soft);

   box-shadow:inset 0 0 0 1px var(--blue);

}



.comm-card i{

   font-size:29px;

}



.comm-card[data-value="text"] i{color:var(--blue)}

.comm-card[data-value="call"] i{color:var(--green)}

.comm-card[data-value="private"] i{color:#59667a}



.comm-card strong{

   display:block;

   font-size:15px;

   line-height:1.2;

}



.comm-card small{

   display:block;

   color:#8b94a2;

   font-size:12px;

   margin-top:4px;

}



/* SELECTS */

.two-selects{

   display:grid;

   grid-template-columns:1fr 1fr;

   gap:15px;

}



.custom-select{

   position:relative;

}



.select-trigger{

   min-height:54px;

   width:100%;

   border:1.5px solid var(--border);

   border-radius:11px;

   background:#fff;

   padding:0 14px;

   display:flex;

   align-items:center;

   justify-content:space-between;

   font-size:15px;

   cursor:pointer;

}



.current-value{

   display:flex;

   align-items:center;

   gap:10px;

}



.select-menu{

   position:absolute;

   top:calc(100% + 6px);

   left:0;

   right:0;

   z-index:30;

   background:#fff;

   border:1px solid #e4e8ee;

   border-radius:11px;

   box-shadow:0 16px 35px rgba(28,45,72,.14);

   padding:6px;

   display:none;

}



.custom-select.open .select-menu{display:block}



.select-option{

   display:flex;

   align-items:center;

   gap:10px;

   padding:10px;

   border-radius:8px;

   cursor:pointer;

   font-size:14px;

}



.select-option:hover,

.select-option.active{

   background:#eaf3ff;

}



.status-icon{

   width:25px;

   height:25px;

   border-radius:50%;

   display:grid;

   place-items:center;

   color:#fff;

   font-size:13px;

}



.status-pending{background:var(--orange)}

.status-working{background:var(--blue)}

.status-done{background:var(--green)}



.dot{

   width:24px;

   height:24px;

   border-radius:50%;

}



.dot-yellow{background:#ffca2b}

.dot-orange{background:#ff7b13}

.dot-red{background:#ff3241}



/* FILE */

.file-drop{

   min-height:104px;

   border:1.5px dashed #93bde9;

   border-radius:14px;

   background:#f9fcff;

   display:flex;

   align-items:center;

   gap:16px;

   padding:18px;

   cursor:pointer;

   transition:.18s;

}



.file-drop:hover{

   background:#f3f9ff;

   border-color:var(--blue);

}



.file-drop i{

   width:48px;

   height:48px;

   border-radius:12px;

   background:#e8f3ff;

   color:var(--blue);

   display:grid;

   place-items:center;

   font-size:24px;

}



.file-drop strong{

   display:block;

   font-size:15px;

}



.file-drop span{

   font-size:13px;

   color:#7a8595;

}



#fileInput{display:none}



/* SIDE SUMMARY */

.side-summary{

   background:#f8fafc;

   border-radius:16px;

   padding:18px;

   border:1px solid #edf0f4;

}



.side-summary h3{

   font-size:17px;

   font-weight:850;

   margin:0 0 14px;

}



.summary-item{

   display:flex;

   gap:10px;

   align-items:flex-start;

   padding:10px 0;

   border-bottom:1px solid #e9edf2;

}



.summary-item:last-child{

   border-bottom:0;

}



.summary-item i{

   color:var(--blue);

   margin-top:1px;

}



.summary-item strong{

   display:block;

   font-size:13px;

}



.summary-item span{

   color:#7f8998;

   font-size:12px;

}



.submit-btn{

   width:100%;

   min-height:58px;

   border:0;

   border-radius:12px;

   background:linear-gradient(90deg,#0c7df2,#1688fb);

   color:#fff;

   font-size:17px;

   font-weight:850;

   display:flex;

   align-items:center;

   justify-content:center;

   gap:10px;

   box-shadow:0 10px 24px rgba(22,132,248,.18);

   transition:.2s;

}



.submit-btn:hover{

   transform:translateY(-1px);

   filter:brightness(.98);

}



.submit-btn i{

   font-size:20px;

}



.dropdown-menu{

   border-radius:11px;

   padding:6px;

   border:1px solid #e4e8ee;

   box-shadow:0 16px 30px rgba(18,38,66,.14);

}



.country-option{

   padding:8px 10px;

   display:flex;

   gap:8px;

   border-radius:7px;

   cursor:pointer;

}



.country-option:hover{

   background:#eef5fd;

}



/* SUCCESS */

.toast-message{

   position:fixed;

   right:26px;

   bottom:26px;

   background:#0c1824;

   color:#fff;

   padding:15px 18px;

   border-radius:12px;

   box-shadow:0 20px 45px rgba(0,0,0,.2);

   opacity:0;

   transform:translateY(20px);

   transition:.25s;

   pointer-events:none;

   z-index:9999;

   min-width:300px;

}



.toast-message.show{

   opacity:1;

   transform:translateY(0);

}



@media(max-width:1280px){

   .header-inner{padding:0 28px}

   .page{padding:26px 24px 40px}

   .form-grid{grid-template-columns:1.25fr .75fr}

}




/* =========================================================
   MOBILE / TABLET RESPONSIVE
   ========================================================= */
@media (max-width: 991.98px){

    .page-content{
        padding-left:0 !important;
        padding-right:0 !important;
    }

    .page-content .container-fluid{
        padding-left:14px !important;
        padding-right:14px !important;
    }

    .page-title-box{
        margin-bottom:14px !important;
    }

    .page-title-box h4{
        font-size:18px !important;
    }

    .card{
        border-radius:16px !important;
        overflow:visible !important;
    }

    .card-body{
        padding:14px !important;
        overflow:visible !important;
    }

    .desktop-card{
        width:100%;
        border-radius:16px;
        overflow:visible;
    }

    .card-top{
        align-items:flex-start;
        gap:13px;
        padding:4px 0 18px;
    }

    .title-icon{
        width:46px;
        height:46px;
        min-width:46px;
        border-radius:14px;
        font-size:23px;
    }

    .card-top h1{
        font-size:19px;
        line-height:1.25;
        margin-bottom:5px;
    }

    .card-top p{
        font-size:13px;
        line-height:1.55;
    }

    .form-area{
        padding-top:14px;
    }

    .form-grid{
        grid-template-columns:1fr;
        gap:16px;
    }

    .left-column,
    .right-column{
        gap:14px;
        min-width:0;
    }

    .field-card{
        border-radius:15px;
        padding:15px;
        min-width:0;
    }

    .field-label{
        font-size:13px;
        gap:8px;
        line-height:1.35;
        margin-bottom:9px;
    }

    .field-label i{
        font-size:18px;
        flex:0 0 auto;
    }

    .form-control{
        width:100%;
        min-height:48px;
        font-size:16px !important; /* prevents iPhone input zoom */
        padding:11px 13px;
        border-radius:10px;
    }

    select.form-control{
        min-height:48px;
        padding-right:34px;
    }

    textarea.form-control{
        min-height:150px;
        height:150px;
        resize:vertical;
        padding-bottom:34px;
    }

    .count{
        right:12px;
        bottom:8px;
        font-size:12px;
    }

    .phone-wrap{
        grid-template-columns:1fr;
        gap:9px;
    }

    .phone-country{
        width:100%;
        min-height:48px;
        padding:0 12px;
    }

    .phone-country .flag{
        font-size:21px;
    }

    .help-text{
        font-size:12px;
        line-height:1.45;
        margin-top:7px;
    }

    .communication-grid{
        grid-template-columns:1fr;
        gap:8px;
    }

    .comm-card{
        min-height:62px;
        padding:10px 12px;
        border-radius:11px;
    }

    .comm-card i{
        width:36px;
        font-size:23px;
        text-align:center;
        flex:0 0 36px;
    }

    .comm-card strong{
        font-size:14px;
    }

    .comm-card small{
        font-size:11px;
        margin-top:2px;
    }

    .two-selects{
        grid-template-columns:1fr;
        gap:14px;
    }

    .custom-select{
        width:100%;
    }

    .select-trigger{
        width:100%;
        min-height:48px;
        font-size:14px;
        padding:0 12px;
        border-radius:10px;
    }

    .select-menu{
        position:absolute;
        top:calc(100% + 5px);
        left:0;
        right:0;
        z-index:1055;
        max-height:240px;
        overflow-y:auto;
        -webkit-overflow-scrolling:touch;
    }

    .select-option{
        min-height:44px;
        padding:10px;
        font-size:13px;
    }

    .status-icon{
        width:24px;
        height:24px;
        min-width:24px;
    }

    .dot{
        width:21px;
        height:21px;
        min-width:21px;
    }

    .file-drop{
        min-height:92px;
        padding:14px;
        gap:12px;
        border-radius:12px;
        align-items:center;
    }

    .file-drop i{
        width:42px;
        height:42px;
        min-width:42px;
        border-radius:11px;
        font-size:21px;
    }

    .file-drop > div{
        min-width:0;
        width:calc(100% - 54px);
    }

    .file-drop strong,
    .file-drop span{
        display:block;
        max-width:100%;
        overflow:hidden;
        text-overflow:ellipsis;
    }

    .file-drop strong{
        font-size:13px;
        white-space:nowrap;
    }

    .file-drop span{
        font-size:11px;
        line-height:1.45;
        white-space:normal;
    }

    .side-summary{
        border-radius:14px;
        padding:15px;
    }

    .side-summary h3{
        font-size:15px;
        margin-bottom:8px;
    }

    .summary-item{
        padding:9px 0;
    }

    .summary-item strong{
        font-size:12px;
    }

    .summary-item span{
        display:block;
        font-size:11px;
        line-height:1.45;
        margin-top:2px;
    }

    .submit-btn{
        min-height:52px;
        border-radius:11px;
        font-size:15px;
        position:relative;
        z-index:1;
    }

    .toast-message{
        left:14px;
        right:14px;
        bottom:14px;
        min-width:0;
        width:auto;
        font-size:13px;
        padding:13px 14px;
    }

    .dropdown-menu{
        max-height:250px;
        overflow-y:auto;
        -webkit-overflow-scrolling:touch;
    }
}

@media (max-width: 575.98px){

    .page-content .container-fluid{
        padding-left:10px !important;
        padding-right:10px !important;
    }

    .card-body{
        padding:10px !important;
    }

    .card-top{
        gap:10px;
        padding-bottom:14px;
    }

    .title-icon{
        width:42px;
        height:42px;
        min-width:42px;
        font-size:21px;
        border-radius:12px;
    }

    .card-top h1{
        font-size:17px;
    }

    .card-top p{
        font-size:12px;
    }

    .field-card{
        padding:13px;
        border-radius:13px;
    }

    .form-grid{
        gap:12px;
    }

    .left-column,
    .right-column{
        gap:12px;
    }

    .form-control,
    .select-trigger,
    .phone-country{
        min-height:46px;
    }

    textarea.form-control{
        min-height:135px;
        height:135px;
    }

    .comm-card{
        min-height:58px;
    }

    .file-drop{
        min-height:84px;
        padding:12px;
    }

    .side-summary{
        padding:13px;
    }

    .submit-btn{
        min-height:50px;
        font-size:14px;
    }
}

</style>





   <div class="page-content">

       <div class="container-fluid">



           <!-- start page title -->

           <div class="row">

               <div class="col-12">

                   <div class="page-title-box d-sm-flex align-items-center justify-content-between">

                       <h4 class="mb-sm-0 font-size-18">საკითხები</h4>





                   </div>

               </div>

           </div>

           <!-- end page title -->

           <div class="row">

               <div class="col-12">

                   <div class="card">

                       <div class="card-body">



<!-- -->

<div class="desktop-card">



   <div class="card-top">

     <div class="title-icon">

       <i class="bi bi-file-earmark-text"></i>

     </div>

     <div>

       <h1>საკითხის რეგისტრაცია</h1>

       <p>შეავსეთ საჩივრის დეტალები, რომ ინფორმაცია სრულად დაფიქსირდეს და შესაბამისმა პირმა დროულად მიიღოს.</p>

     </div>

   </div>



   <form class="form-area" id="complaintForm" action="{{ route('admin.tickets.store') }}"

         method="POST"

         enctype="multipart/form-data">

       @csrf

     <div class="form-grid">



       <!-- LEFT -->

       <div class="left-column">



         <div class="field-card">

           <label class="field-label" for="subject">

             <i class="bi bi-file-earmark-text-fill"></i>

             აირჩიეთ სათაური <span class="req">*</span>

           </label>

             <select class="form-control" id="subject_id" name="subject_id">

                 <option value="">აირჩიეთ</option>

                 @foreach($ticketSubjects as $subject)

                     <option value="{{ $subject->id }}">{{ $subject->title }}</option>

                 @endforeach

             </select>

             <label class="field-label" for="subject">

                 <i class="bi bi-file-earmark-text-fill"></i>

                 ან ჩაწერეთ <span class="req">*</span>

             </label>

             <input class="form-control" id="title" name="title"

                    type="tel" placeholder="">



         </div>



         <div class="field-card">

           <label class="field-label" for="details">

             <i class="bi bi-chat-dots-fill"></i>

             შეტყობინება / დეტალური აღწერა <span class="req">*</span>

           </label>



           <div class="textarea-wrap">

             <textarea class="form-control" id="details" maxlength="1000" name="message"

                       placeholder="დაწერეთ რა მოხდა, რა პრობლემაა, რომელ დღეს, დამატებითი დეტალები..." required></textarea>

             <div class="count"><span id="charCount">0</span>/1000</div>

           </div>

         </div>



         <div class="field-card">

           <div class="field-label">

             <i class="bi bi-share-fill"></i>

             კომუნიკაციის არხი <span class="req">*</span>

           </div>



           <div class="communication-grid">

             <div class="comm-card active" data-value="text">

               <i class="bi bi-chat-dots-fill"></i>

               <div>

                 <strong>წერილობითი</strong>

                 <small>მესენჯერი / SMS</small>

               </div>

             </div>



             <div class="comm-card" data-value="call">

               <i class="bi bi-telephone-fill"></i>

               <div>

                 <strong>ზარი</strong>

                 <small>ტელეფონით</small>

               </div>

             </div>



             <div class="comm-card" data-value="private">

               <i class="bi bi-person-fill"></i>

               <div>

                 <strong>პირადად</strong>

                 <small>პირადი შეხვედრა</small>

               </div>

             </div>

           </div>



           <input type="hidden" id="communication" value="text" name="communication">

         </div>



       </div>



       <!-- RIGHT -->

       <div class="right-column">



         <div class="field-card">

           <div class="field-label">

             <i class="bi bi-telephone-fill"></i>

             ტელეფონის ნომერი <span class="req">*</span>

           </div>









               <div class="dropdown-menu w-100">

                 <div class="country-option" data-flag="🇬🇪" data-code="+995">🇬🇪 +995</div>

                 <div class="country-option" data-flag="🇹🇷" data-code="+90">🇹🇷 +90</div>

                 <div class="country-option" data-flag="🇺🇸" data-code="+1">🇺🇸 +1</div>

                 <div class="country-option" data-flag="🇬🇧" data-code="+44">🇬🇧 +44</div>

               </div>



             <input class="form-control" id="phone" name="phone"

                    type="tel" placeholder="5XX XX XX XX">



           <div class="help-text">მიუთითეთ თქვენი ან იმ თანამშრომლის ნომერი, ვისაც ეხება საჩივარი.</div>

         </div>



         <div class="field-card">

           <div class="two-selects">



             <div style="display: none">

               <div class="field-label">

                 <i class="bi bi-list-ul"></i>

                 სტატუსი <span class="req">*</span>

               </div>



               <div class="custom-select" id="statusSelect">

                 <button type="button" class="select-trigger">

                   <span class="current-value">

                     <span class="status-icon status-pending"><i class="bi bi-clock"></i></span>

                     <span class="current-text">მიმდინარე</span>

                   </span>

                   <i class="bi bi-chevron-down"></i>

                 </button>



                 <div class="select-menu">

                   <div class="select-option active" data-value="pending" data-label="მიმდინარე" data-kind="pending">

                     <span class="status-icon status-pending"><i class="bi bi-clock"></i></span>

                     მიმდინარე

                   </div>

                   <div class="select-option" data-value="working" data-label="შესრულებადი" data-kind="working">

                     <span class="status-icon status-working"><i class="bi bi-gear-fill"></i></span>

                     შესრულებადი

                   </div>

                   <div class="select-option" data-value="done" data-label="დასრულებული" data-kind="done">

                     <span class="status-icon status-done"><i class="bi bi-check-lg"></i></span>

                     დასრულებული

                   </div>

                 </div>

               </div>

                 <input type="hidden"

                        name="status"

                        id="status"

                        value="{{ old('status', 'pending') }}">

             </div>



             <div>

               <div class="field-label">

                 <i class="bi bi-bar-chart-fill"></i>

                 სირთულე <span class="req">*</span>

               </div>



               <div class="custom-select" id="prioritySelect">

                 <button type="button" class="select-trigger">

                   <span class="current-value">

                     <span class="dot dot-yellow"></span>

                     <span class="current-text">საშუალო</span>

                   </span>

                   <i class="bi bi-chevron-down"></i>

                 </button>



                 <div class="select-menu">

                   <div class="select-option active" data-value="medium" data-label="საშუალო" data-color="yellow">

                     <span class="dot dot-yellow"></span>

                     საშუალო

                   </div>

                   <div class="select-option" data-value="hard" data-label="რთული" data-color="orange">

                     <span class="dot dot-orange"></span>

                     რთული

                   </div>

                   <div class="select-option" data-value="critical" data-label="კრიტიკულად რთული" data-color="red">

                     <span class="dot dot-red"></span>

                     კრიტიკულად რთული

                   </div>

                 </div>

               </div>

                 <input type="hidden"

                        name="priority"

                        id="priority"

                        value="{{ old('priority', 'medium') }}">

             </div>



           </div>

         </div>



         <div class="field-card">

           <div class="field-label">

             <i class="bi bi-paperclip"></i>

             სურათი / ფაილი

           </div>



           <label for="fileInput" class="file-drop">

             <i class="bi bi-cloud-arrow-up"></i>

             <div>

               <strong id="fileName">ფაილის ატვირთვა</strong>

               <span id="fileInfo">PNG, JPG, PDF · მაქს. 10 MB</span>

             </div>

           </label>

           <input id="fileInput" type="file" accept=".png,.jpg,.jpeg,.pdf">

         </div>



         <div class="side-summary">

           <h3>რეგისტრაციის ინფორმაცია</h3>



           <div class="summary-item">

             <i class="bi bi-shield-check"></i>

             <div>

               <strong>მონაცემები დაცულია</strong>

               <span>ინფორმაცია გამოყენებული იქნება მხოლოდ საჩივრის დასამუშავებლად.</span>

             </div>

           </div>



           <div class="summary-item">

             <i class="bi bi-clock-history"></i>

             <div>

               <strong>სწრაფი დამუშავება</strong>

               <span>სრული ინფორმაციის მითითება ამცირებს პასუხის დროს.</span>

             </div>

           </div>

         </div>



         <button class="submit-btn" type="submit">

           <i class="bi bi-send-fill"></i>

           გაგზავნა

         </button>



       </div>



     </div>

   </form>



 </div>





<!-- ... -->



                       </div>

                   </div>

               </div> <!-- end col -->

           </div> <!-- end row -->

       </div> <!-- container-fluid -->

   </div>



@endsection



@push('js')



   <script src="{{ asset('admin/libs/select2/js/select2.min.js') }}"></script>

   <script>

       $(document).ready(function () {

           $('.js-example-basic-multiple').select2({

               placeholder: "აირჩიეთ თანამშრომლები"

           });



           $('.js-example-basic-multiple').on('select2:select', function(e) {

               var selectedValue = e.params.data.id;



               if(selectedValue === 'all') {

                   // Select all options except "all"

                   $(this).val($(this).find('option:not([value="all"])').map(function() {

                       return $(this).val();

                   }).get()).trigger('change');

               }

           });



           // Optional: Deselect "all" if any other option is deselected

           $('.js-example-basic-multiple').on('select2:unselect', function(e) {

               if(e.params.data.id === 'all') return; // ignore if "all" itself is deselected

               $(this).find('option[value="all"]').prop('selected', false);

           });

       });

   </script>





<script>

const details = document.getElementById('details');

const charCount = document.getElementById('charCount');



details.addEventListener('input', () => {

   charCount.textContent = details.value.length;

});



document.querySelectorAll('.comm-card').forEach(card => {

   card.addEventListener('click', () => {

       document.querySelectorAll('.comm-card').forEach(x => x.classList.remove('active'));

       card.classList.add('active');

       document.getElementById('communication').value = card.dataset.value;

   });

});



document.querySelectorAll('.country-option').forEach(item => {

   item.addEventListener('click', () => {

       document.getElementById('countryFlag').textContent = item.dataset.flag;

       document.getElementById('countryCode').textContent = item.dataset.code;

   });

});



function initSelect(id, type) {

   const select = document.getElementById(id);

   const trigger = select.querySelector('.select-trigger');

   const current = select.querySelector('.current-value');



   trigger.addEventListener('click', e => {

       e.stopPropagation();



       document.querySelectorAll('.custom-select').forEach(s => {

           if (s !== select) {

               s.classList.remove('open');

           }

       });



       select.classList.toggle('open');

   });



   select.querySelectorAll('.select-option').forEach(option => {

       option.addEventListener('click', () => {



           select.querySelectorAll('.select-option')

               .forEach(x => x.classList.remove('active'));



           option.classList.add('active');



           if (type === 'status') {



               const kind = option.dataset.kind;



               const icon = {

                   pending:

                       '<span class="status-icon status-pending"><i class="bi bi-clock"></i></span>',



                   working:

                       '<span class="status-icon status-working"><i class="bi bi-gear-fill"></i></span>',



                   done:

                       '<span class="status-icon status-done"><i class="bi bi-check-lg"></i></span>'

               };



               current.innerHTML =

                   icon[kind] +

                   '<span class="current-text">' +

                   option.dataset.label +

                   '</span>';



               // Laravel-ს გადაეცემა

               document.getElementById('status').value =

                   option.dataset.value;



           } else {



               current.innerHTML =

                   '<span class="dot dot-' +

                   option.dataset.color +

                   '"></span>' +

                   '<span class="current-text">' +

                   option.dataset.label +

                   '</span>';



               // Laravel-ს გადაეცემა

               document.getElementById('priority').value =

                   option.dataset.value;

           }



           select.classList.remove('open');

       });

   });

}



initSelect('statusSelect', 'status');

initSelect('prioritySelect', 'priority');



document.addEventListener('click', () => {

   document.querySelectorAll('.custom-select').forEach(x => x.classList.remove('open'));

});



const fileInput = document.getElementById('fileInput');

const fileName = document.getElementById('fileName');

const fileInfo = document.getElementById('fileInfo');



fileInput.addEventListener('change', () => {

   const file = fileInput.files[0];



   if(!file){

       fileName.textContent = 'ფაილის ატვირთვა';

       fileInfo.textContent = 'PNG, JPG, PDF · მაქს. 10 MB';

       return;

   }



   if(file.size > 10 * 1024 * 1024){

       fileInput.value = '';

       fileName.textContent = 'ფაილი ძალიან დიდია';

       fileInfo.textContent = 'მაქსიმალური ზომაა 10 MB';

       return;

   }



   fileName.textContent = file.name;

   fileInfo.textContent = (file.size / 1024 / 1024).toFixed(2) + ' MB';

});



const form = document.getElementById('complaintForm');

const toast = document.getElementById('toastMessage');





</script>

@endpush