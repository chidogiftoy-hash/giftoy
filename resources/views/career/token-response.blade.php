<!doctype html><html lang="ka" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Giftoy · კანდიდატის პასუხი</title>
<meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="{{ asset('career/css/giftoy-latest-exact.css') }}?v=17-dbfix"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"></head><body>
<div class="wrap" style="padding-top:32px;max-width:660px"><header class="top"><a class="brand" href="{{ url('/career') }}"><span class="logo">G</span>Giftoy <small>კარიერა</small></a></header>
<main class="card stack" style="margin:28px auto"><h1>გამარჯობა, {{ $first }}</h1>
@if(session('reply_success'))<div class="notice ok">თქვენი პასუხი შენახულია Giftoy-ის მონაცემთა ბაზაში.</div>@endif
@if($kind==='interview')
<h2>გასაუბრების დადასტურება</h2><p>თარიღი: <strong>{{ $details['date'] }}</strong> · დრო: <strong>{{ $details['time'] }}</strong></p><p>ადგილი: {{ $details['place'] }}</p>
@if(!$answer)<form method="post" action="{{ route('career.token.reply',$token) }}">@csrf<div class="ivbtns"><button class="btn go" name="answer" value="confirmed">დავადასტურო</button><button class="btn no" name="answer" value="declined">ვერ მოვალ</button></div></form>
@else<div class="notice ok">შენი პასუხი შენახულია: {{ $answer==='confirmed'?'დადასტურებულია':'უარი' }}</div>@endif
@elseif($kind==='reserve')
<h2>რეზერვის გადამოწმება</h2><p>გსურთ სამსახურის დაწყება?</p>
@if(!in_array($answer,['ready','declined'],true))<form method="post" action="{{ route('career.token.reply',$token) }}">@csrf<div class="ivbtns"><button class="btn go" name="answer" value="yes">დიახ, მსურს</button><button class="btn no" name="answer" value="no">არ მსურს</button></div></form>
@else<div class="notice ok">პასუხი შენახულია: {{ $answer==='ready'?'მსურს დაწყება':'არ მსურს' }}</div>@endif
@else<h2>გადაწყვეტილების შეტყობინება</h2><p>თქვენი კანდიდატურის განხილვის შედეგია: <strong>{{ ['hire'=>'დასაქმება','reserve'=>'რეზერვი','reject'=>'უარი'][$answer]??'გადაწყვეტილება მიღებულია' }}</strong></p>@endif
@if($errors->any())<div class="notice bad">{{ $errors->first() }}</div>@endif
</main><div class="pubfoot">Giftoy · კარიერა</div></div></body></html>
