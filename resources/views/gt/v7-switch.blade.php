<!doctype html><html lang="ka"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>საიტის დიზაინი</title>
<style>body{font-family:"Noto Sans Georgian",system-ui,sans-serif;background:#f6f3f8;color:#1f1630;margin:0;padding:24px}.w{max-width:520px;margin:auto;background:#fff;border-radius:20px;padding:22px;box-shadow:0 10px 30px #45195214}h1{font-size:20px;margin:0 0 6px;color:#451952}p{color:#5b5368;font-size:14px;line-height:1.5}form{margin:10px 0}button{width:100%;min-height:52px;border-radius:14px;border:2px solid #e6e1f0;background:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer;text-align:left;padding:10px 16px}button.on{border-color:#451952;background:#451952;color:#fff}small{display:block;font-weight:400;font-size:13px;opacity:.8}.ok{background:#eaf6ec;color:#1b6b3a;border-radius:12px;padding:10px 14px;font-weight:700}</style>
<div class="w"><h1>საიტის დიზაინი</h1>
@if(session('ok'))<div class="ok">შეიცვალა.</div>@endif
<p>ახალი დიზაინი ცალკეა. ძველი არ იშლება — დაბრუნება ერთი დაჭერაა.</p>
@foreach(['off'=>['ძველი დიზაინი','ყველა მყიდველი ძველს ხედავს'],'staff'=>['ახალი — მხოლოდ გუნდისთვის','გუნდის წევრი ჩართავს ბმულით: giftoy.ge/?v7=1 (გამორთვა ?v7=0)'],'all'=>['ახალი — ყველასთვის','ყველა მყიდველი ახალს ხედავს']] as $k=>$t)
<form method="post">@csrf<input type="hidden" name="mode" value="{{ $k }}"><button class="{{ $mode===$k?'on':'' }}">{{ $mode===$k?'✓ ':'' }}{{ $t[0] }}<small>{{ $t[1] }}</small></button></form>
@endforeach
</div></html>
