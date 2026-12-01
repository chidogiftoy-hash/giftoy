@extends('admin.layouts.app')

@section('content')
<link rel="stylesheet" href="{{asset('/assets/css/iziToast.min.css')}}">
    <script src="{{asset('/assets/js/iziToast.min.js')}}"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.2.0/dist/js/bootstrap.bundle.min.js"></script>

<script src="https://unpkg.com/html5-qrcode"></script>

<style>
.key,.total-box{text-align:center;font-weight:600}.key,.scan-btn{cursor:pointer}#reader,.scan-btn{width:100%}.app{max-width:420px;margin:auto;padding:20px;background:#fff;border-radius:20px;box-shadow:0 10px 30px rgba(0,0,0,.15)}.scan-btn{height:35px;border-radius:10px;background:#556ee6;display:flex;align-items:center;justify-content:center;color:#fff;font-size:30px;margin:auto;box-shadow:0 8px 20px rgb(0 0 0 / 13%)}.total-box{background:#38a169;color:#fff;font-size:15px;padding:5px;border-radius:6px;margin-top:-7px}.keypad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:5px}.key{background:#e5e7eb;padding:0;border-radius:8px;font-size:20px}.delete{background:#94a3b8;color:#fff}.save-btn{background:linear-gradient(145deg,#3b82f6,#1e40af);color:#fff;border:none;padding:10px 25px;border-radius:6px;float:right}.card-body{padding:0}.page-title-box{padding-bottom:0;margin-top:-16px}
#page-topbar, .footer {
    display: none;
}
.page-content {
    padding-top: 15px;
}
body {
    overflow: hidden;
}

input.active {
    border: 2px solid #3b82f6;
}
</style>
<div class="page-content">
    <div class="container-fluid">

        <!-- start page title -->
        <!-- <div class="row">
            <div class="col-12">
                <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                    <h4 class="mb-sm-0 font-size-18">პროდუქციის ინვენტარიზაცია</h4>


                </div>
            </div>
        </div> -->
        <!-- end page title -->
        <div class="row">

            <div class="">
                <div class="card-header bg-primary text-white" style="display: none;">
                    <h5 class="mb-0">
                        📦 პროდუქციის ინვენტარიზაცია
                    </h5>
                </div>

                <div class="card-body" >

                   

                  


                    <div class="table-responsive mt-4" style="display: none;">

                        <table class="table table-bordered table-striped align-middle">
                            <thead class="table-dark">
                                <tr>
                                    <th>#</th>
                                    <th>შტრიხკოდი</th>
                                    <th>პროდუქტი</th>
                                    <th>საწყობის რაოდენობა</th>
                                    <th>ინვენტარიზაციის რაოდენობა</th>
                                </tr>
                            </thead>

                            <tbody id="inventory_table">
                            </tbody>

                        </table>

                    </div>

                    <!-- new visual -->

                   

<div class="app">
<!-- -->
<div class="row mb-1" style="">

<div class="col-md-4 col-8" style="    padding-right: 0px;
    margin-right: 0px;">
    <!-- <label class="form-label">დოკუმენტის ნომერი</label> -->
    <input type="number" id="document_number" class="form-control" value="{{ session('document_number') }}" placeholder="მაგ: INV-0001">
</div>
<div class="col-md-4 col-4">
<button class="save-btn mt-3" onclick="startInventory()" style="width: 100%;   margin-top: 0px !important;
    height: 37px;">

<svg width="20px" style="    margin-top: -6px;" height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">

<g id="SVGRepo_bgCarrier" stroke-width="0"/>

<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>

<g id="SVGRepo_iconCarrier"> <path d="M11 6C13.7614 6 16 8.23858 16 11M16.6588 16.6549L21 21M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> </g>

</svg>
</button>
</div>


</div>

<!-- ... -->
{{-- 
<select class="form-select mb-1">
<option>მაღაზია: ლერმონტოვი</option>
</select>

<select class="form-select mb-1">
<option>თანამშრომელი: ნინო კაკაბაძე</option>
</select>
--}}
<div class="scan-btn" onclick="openScanner()">
<svg width="40px" height="40px" viewBox="0 0 24 24" fill="#fff" style="filter: brightness(0) saturate(100%) invert(100%) sepia(100%) saturate(1%) hue-rotate(23deg) brightness(104%) contrast(101%);" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M6.75 4.5H3V8.25H4.5V6H6.75V4.5ZM6.75 8.25V15.75H8.25V8.25H6.75ZM9.75 15.75V8.25H11.25V15.75H9.75ZM12.75 8.25V15.75H14.25V8.25H12.75ZM15.75 15.75V8.25H17.25V15.75H15.75ZM17.25 19.5H21V15.75H19.5V18H17.25V19.5ZM3 19.5V15.75H4.5L4.5 18H6.75L6.75 19.5H3ZM21 8.25V4.5H17.25V6H19.5V8.25L21 8.25Z" fill="#080341"/>
</svg>
</div>




<input type="text" style="margin-top: 5px;" id="barcode" placeholder="დაასკანერეთ ბარკოდი" class="form-control mb-1" autocomplete="off">

<div style="display:flex; gap:5px; margin-top:5px;">
    <input type="text" id="manual_barcode" class="form-control" placeholder="ხელით შეყვანაბეთ ბარკოდი">

    <button id="manualSearchBtn" class="btn btn-primary">
    <svg width="20px"  height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">

<g id="SVGRepo_bgCarrier" stroke-width="0"></g>

<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>

<g id="SVGRepo_iconCarrier"> <path d="M11 6C13.7614 6 16 8.23858 16 11M16.6588 16.6549L21 21M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g>

</svg>
    </button>
</div>


<div id="message"></div>

<div class="card p-2 mb-2">

<b>წინა ჩანაწერი</b>

<ul  style="    margin-left: 0px;
    padding-left: 10px;margin-bottom:0px;">
<li>პროდუქცია: <span id="product_name"></span></li>
<li>რაოდენობა: <span id="prevQty"></span></li>
<li>შტრიხკოდი: <span id="barcodeText"></span></li>
<li>პასუხი: <span id="resMessage"></span></li>
	<img id="product_img" src="" style="max-width:100px; display:none;">
</ul>

</div>

<div class="total-box" style="margin-bottom: 5px;">
სულ რაოდენობა: <span id="total"></span>
</div>

<!-- <label class="mt-2">რაოდენობა (ახალი)</label> -->
<input type="text" id="qty" class="form-control" inputmode="none" value="1">

<div class="keypad">

<div class="key" onclick="addNum(1)">1</div>
<div class="key" onclick="addNum(2)">2</div>
<div class="key" onclick="addNum(3)">3</div>

<div class="key" onclick="addNum(4)">4</div>
<div class="key" onclick="addNum(5)">5</div>
<div class="key" onclick="addNum(6)">6</div>

<div class="key" onclick="addNum(7)">7</div>
<div class="key" onclick="addNum(8)">8</div>
<div class="key" onclick="addNum(9)">9</div>

<div></div>
<div class="key" onclick="addNum(0)">0</div>
<div class="key delete" onclick="delNum()">⌫</div>

</div>

<button class="save-btn mt-3" onclick="saveRecord()" style="width: 100%;">შენახვა</button>

<div style="clear:both"></div>

</div>




<!-- CAMERA MODAL -->

<div class="modal fade" id="scannerModal">

<div class="modal-dialog modal-fullscreen">

<div class="modal-content">

<div class="modal-header">
<h5 class="modal-title">დასკანირება</h5>
<button class="btn-close" data-bs-dismiss="modal"></button>
</div>

<div class="modal-body">

<div id="reader"></div>

</div>

</div>

</div>

</div>




                    <!-- ... new visual -->



                </div>
            </div>
        </div>
    </div>
</div>
<script>

let row = 1;

function startInventory(){
    $('#document_number').prop('readonly',true);
	let documentNumber = $('#document_number').val();
	$.ajax({
        url: "{{ route('admin.inventory.session.save') }}",
        method: 'POST',
        data: {
            document_number: documentNumber,
            _token: "{{ csrf_token() }}",
        }
    });
    activeInput = document.getElementById('barcode');
    document.getElementById('barcode').focus({ preventScroll: true });
}

// $('#document_number').keyup(function(){

//     if($(this).val().length > 0){

//         $('#barcode_div').fadeIn();
//         $('#barcode').focus();

//     }

// });


let timer = null;

$('#barcode').on('input', function(){

    clearTimeout(timer);

    let input = $(this);

    timer = setTimeout(function(){

        let barcode = input.val().trim();
        let doc_id = $('#document_number').val();

        // ცარიელი ან ძალიან მოკლე კოდი არ გავუშვათ
        if(barcode.length < 3){
            return;
        }

        $.ajax({

            url: "{{ route('admin.inventory.search') }}",
            type: "POST",

            data: {
                _token: "{{ csrf_token() }}",
                barcode: barcode,
                doc_id: doc_id
            },

            success:function(response){

                if(response.status){

                    $('#product_info').show();

                    $('#product_name').text(response.name);
                    $('#prevQty').text(response.quantity);
                    $('#barcodeText').text(response.barcode);
                    $('#resMessage').html(response.message);
                    $('#total').text(response.total);

                    $('#barcode').data('barcode', response.barcode);

					if(response.img){
    $('#product_img').attr('src', response.img).show();
} else {
    $('#product_img').hide();
}

                    $('#inventory_table').prepend(`
                        <tr>
                            <td>${row++}</td>
                            <td>${barcode}</td>
                            <td>${response.name}</td>
                            <td>${response.quantity}</td>
                            <td>
                                <input 
                                    type="number"
                                    class="form-control inventory_qty"
                                    data-product="${response.product_id}"
                                    value="1">
                            </td>
                        </tr>
                    `);

                    $('#barcode').val('').focus();

                } else {
                    alert(response.message);
                }

            }

        });

    }, 200); // ⬅️ ეს არის მთავარი (200ms pause = დასრულდა შეყვანა)

});


$('#barcode').on('keypress', function(e){
    if(e.key === 'Enter'){
        e.preventDefault();
        $(this).trigger('input');
    }
});


$(document).on('change', '.inventory_qty', function(){

    let qty = $(this).val();
    let product_id = $(this).data('product');
    let document_number = $('#document_number').val();

    $.ajax({

        url: "{{ route('admin.inventory.updateQuantity') }}",
        type: "POST",

        data: {

            _token: "{{ csrf_token() }}",
            product_id: product_id,
            quantity: qty,
            document_number: document_number

        },

        success:function(response){

            if(response.status){

                console.log("განახლდა");

            }

        }

    });

});

// setInterval(() => {
//     if(document.activeElement.id !== 'barcode'){
//         $('#barcode').focus();
//     }
// }, 1000);


</script>
<script>

let activeInput = null;

// when clicking any input → set active
document.querySelectorAll('#qty, #barcode, #document_number').forEach(input => {
    input.addEventListener('click', function () {
        activeInput = this;
    });
}); 
let scanner
let totalQty = 5
let scanning = false

let modal = new bootstrap.Modal(document.getElementById('scannerModal'))

function openScanner(){

modal.show()

setTimeout(startScanner,300)

}

function startScanner(){

scanner = new Html5Qrcode("reader")

scanner.start(
{ facingMode:"environment" },
{
fps:10,
qrbox:250
},
(decodedText)=>{
handleScan(decodedText)
}
)

}


function handleScan(code){

if(scanning) return
scanning = true

let barcodeInput = document.getElementById("barcode");

// temporarily allow write
barcodeInput.removeAttribute('readonly');

barcodeInput.value = code;

// trigger event manually (IMPORTANT)
barcodeInput.dispatchEvent(new Event('input', { bubbles: true }));

// set back readonly
barcodeInput.setAttribute('readonly', true);

if(navigator.vibrate){
navigator.vibrate(200)
}

scanner.stop().then(()=>{

modal.hide()

checkProductAndSave(code)

scanning = false

})

}


function checkProductAndSave(barcode){

// აქ რეალურ სისტემაში მოხდება API request
// ახლა ვაკეთებთ სიმულაციას

let productExists = true

if(productExists){

autoAdd()
saveRecord(barcode)

}else{

showMsg("❌ პროდუქტი ბაზაში არ არის","danger")

beepError()

}

}


function autoAdd(){

let qty = parseInt(document.getElementById("qty").value) || 1

totalQty += qty

document.getElementById("total").innerText = totalQty

beep()

showMsg("✔ პროდუქტი აღწერილია","success")

}

function addNum(n) {
    if (!activeInput) return;

    activeInput.value = activeInput.value + n;

    // 🔥 trigger input event manually
    if (activeInput.id === 'barcode') {
        $('#barcode').trigger('input');
    }
}

function delNum() {
    if (!activeInput) return;

    activeInput.value = activeInput.value.slice(0, -1);

    if (activeInput.id === 'barcode') {
        $('#barcode').trigger('input');
    }
}

function saveRecord(barcode = null){

// აქ უნდა წავიდეს POST API request Laravel-ში
// მაგალითად: /inventory/save
    let qty = document.getElementById("qty").value;
	if(qty == 0){
		Swal.fire('შეცდომა','რაოდენობა არ შეიძლება იყოს 0-ის ტოლი!','warning');
		return;
	}
    let product_id = $('#barcodeText').text();
    let document_number = $('#document_number').val();
    console.log(product_id, document_number, qty,barcode)
    $.ajax({

        url: "{{ route('admin.inventory.updateQuantity') }}",
        type: "POST",

        data: {

            _token: "{{ csrf_token() }}",
            product_id: product_id,
            barcode: barcode,
            quantity: qty,
            document_number: document_number

        },

        success:function(response){

            if(response.status){
                $('#product_name').text(response.name);
                $('#prevQty').text(response.quantity);
                $('#barcodeText').text(response.barcode);
                $('#resMessage').html(response.message);
                $('#total').text(response.total)
                $('#barcode').data('barcode', response.barcode)
				$('#qty').val(0);
				document.getElementById("barcode").focus()
                console.log("განახლდა");

            } else {
                    //alert(response.message);
                }

        }

    });
console.log("Saved:",{
barcode:document.getElementById("barcode").value,
qty:document.getElementById("qty").value
})

document.getElementById("barcode").value=""
document.getElementById("qty").value="1"

document.getElementById("barcode").focus()

}


function showMsg(text,type){

document.getElementById("message").innerHTML =
`<div class="alert alert-${type} mt-2">${text}</div>`

setTimeout(()=>{

document.getElementById("message").innerHTML=""

},2000)

}


function beep(){

let sound = new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg")
sound.play()

}


function beepError(){

let sound = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg")
sound.play()

}


// ENTER qty-ზე ავტომატური save

document.getElementById("qty").addEventListener("keypress",function(e){

if(e.key === "Enter"){

saveRecord()

}

})

// document.querySelectorAll('input').forEach(input => {
//     input.addEventListener('focus', function(e) {
//         if (this !== activeInput) {
//             this.blur();
//         }
//     });
// });

document.querySelectorAll('input').forEach(input => {
    input.addEventListener('click', function () {
        document.querySelectorAll('input').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        activeInput = this;
    });
});

$('#manualSearchBtn').on('click', function(){

let barcode = $('#manual_barcode').val().trim();
let doc_id = $('#document_number').val();

if(barcode.length < 3){
    alert('Enter valid barcode');
    return;
}

doManualSearch(barcode, doc_id);
});

function doManualSearch(barcode, doc_id){

$.ajax({

    url: "{{ route('admin.inventory.search') }}",
    type: "POST",

    data: {
        _token: "{{ csrf_token() }}",
        barcode: barcode,
        doc_id: doc_id
    },

    success:function(response){

        if(response.status){

            $('#product_name').text(response.name);
            $('#prevQty').text(response.quantity);
            $('#barcodeText').text(response.barcode);
            $('#resMessage').html(response.message);
            $('#total').text(response.total);

            $('#barcode').data('barcode', response.barcode);

            if(response.img){
                $('#product_img').attr('src', response.img).show();
            } else {
                $('#product_img').hide();
            }

            $('#inventory_table').prepend(`
                <tr>
                    <td>${row++}</td>
                    <td>${barcode}</td>
                    <td>${response.name}</td>
                    <td>${response.quantity}</td>
                    <td>
                        <input 
                            type="number"
                            class="form-control inventory_qty"
                            data-product="${response.product_id}"
                            value="1">
                    </td>
                </tr>
            `);

            $('#manual_barcode').val('').focus();

        } else {
            //alert(response.message);
        }

    }

});

}
$('#manual_barcode').on('keypress', function(e){
    if(e.key === 'Enter'){
        $('#manualSearchBtn').click();
    }
});
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
if (isIOS) {
    let manual = document.getElementById('manual_barcode');

    if(manual){
        manual.setAttribute('readonly', true);

        manual.addEventListener('focus', function(e){
            e.preventDefault();
            this.blur();
        });

        manual.style.caretColor = 'transparent';
    }
}

</script>


@endsection