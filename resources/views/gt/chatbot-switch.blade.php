<!doctype html>
<html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ჩატბოტი · საიტზე</title>
<style>body{font-family:FiraGO,system-ui,sans-serif;background:#f6f2f9;margin:0;padding:24px;color:#2a1f33}.c{max-width:520px;margin:0 auto;background:#fff;border-radius:18px;padding:22px;box-shadow:0 6px 24px rgba(69,25,82,.08)}h1{font-size:20px;margin:0 0 6px;color:#451952}p{color:#6b5d76;font-size:14px;margin:0 0 16px}form{display:grid;gap:10px}button{font:inherit;font-size:15px;padding:14px;border-radius:12px;border:2px solid #e6dcef;background:#fff;text-align:left;cursor:pointer}button.on{border-color:#451952;background:#451952;color:#fff}.st{font-size:13px;margin:14px 0 0;padding:10px 12px;border-radius:10px;background:#f3eff8}.ok{color:#1b8a4b}.no{color:#b3261e}a{color:#451952}</style></head>
<body><div class="c"><h1>🤖 მომხმარებლის ჩატბოტი საიტზე</h1><p>რომელი ბოტი ჩანდეს საიტზე. გადართვა მაშინვე მოქმედებს, უკან დაბრუნებაც.</p>
<form method="post" action="/gt/chatbot">@csrf
@foreach(['off' => 'გამორთული — ბოტი არ ჩანს', 'staff' => 'ახალი — მხოლოდ გუნდისთვის', 'all' => 'ახალი — ყველასთვის', 'old' => 'ძველი (დეველოპერის სერვერი)'] as $k => $t)
<button name="mode" value="{{ $k }}" class="{{ $mode === $k ? 'on' : '' }}">{{ $mode === $k ? '✓ ' : '' }}{{ $t }}</button>
@endforeach
</form>
<div class="st">ახალი ბოტი სერვერზე: @if($live)<b class="ok">მუშაობს</b>@else<b class="no">ჯერ ჩართული არ არის</b> (საჭიროა OpenAI გასაღები და ბაზის პაროლი /opt/giftoy-chatbot/.env-ში)@endif · <a href="/admin/chatbot">დაფა →</a></div>
</div></body></html>
