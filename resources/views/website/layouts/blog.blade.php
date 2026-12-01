<!doctype html>
<html lang="ka">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('seo_title', 'სიახლეები | Giftoy.ge')</title>
    <meta name="description" content="@yield('seo_description', 'საინტერესო სიახლეები, იდეები და რჩევები Giftoy.ge-სგან')">
    <link rel="canonical" href="@yield('canonical', url()->current())">
    <meta property="og:type" content="@yield('og_type', 'website')">
    <meta property="og:title" content="@yield('seo_title', 'სიახლეები | Giftoy.ge')">
    <meta property="og:description" content="@yield('seo_description', 'საინტერესო სიახლეები Giftoy.ge-სგან')">
    <meta property="og:url" content="@yield('canonical', url()->current())">
    @hasSection('og_image')<meta property="og:image" content="@yield('og_image')">@endif
    <meta name="twitter:card" content="summary_large_image">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
    <style>
        :root{--ink:#162039;--muted:#7d8699;--stroke:#e9edf4;--bg:#f8f9fc;--accent:#7457e7;--accent-soft:#eeeaff}
        *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;color:var(--ink);background:var(--bg);font-family:'Noto Sans Georgian',sans-serif;font-size:14px;line-height:1.7}a{color:inherit;text-decoration:none}button,input{font:inherit}img{max-width:100%;display:block}.container{width:min(1180px,calc(100% - 36px));margin:auto}
        .header{background:#fff;border-bottom:1px solid var(--stroke);position:sticky;top:0;z-index:20}.header-inner{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:76px}.brand{font-size:26px;font-weight:900;letter-spacing:-1px;color:var(--accent)}.nav{display:flex;align-items:center;gap:26px;font-weight:700}.nav a:hover{color:var(--accent)}.home-link{background:var(--ink);border-radius:12px;padding:11px 18px;color:#fff!important}
        .hero{padding:76px 0 64px;background:radial-gradient(ellipse at 90% 0%,#eee8ff 0%,transparent 56%),#fff;border-bottom:1px solid var(--stroke)}.eyebrow{display:inline-block;padding:7px 12px;background:var(--accent-soft);color:var(--accent);border-radius:100px;font-weight:800;font-size:11px;letter-spacing:.08em}.hero h1{font-size:clamp(32px,5vw,56px);letter-spacing:-1.8px;line-height:1.22;margin:17px 0 14px}.hero p{max-width:620px;color:var(--muted);font-size:16px;margin:0}.section{padding:58px 0 90px}
        .section-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:25px}.section-heading h2{font-size:25px;margin:0}.search{display:flex;gap:8px;background:#fff;border:1px solid var(--stroke);border-radius:14px;padding:6px 6px 6px 16px;max-width:390px;width:100%}.search input{border:0;outline:0;min-width:0;flex:1}.btn{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:10px;background:var(--accent);color:#fff;padding:10px 17px;font-weight:800;cursor:pointer}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:25px}
        .post-card{background:#fff;border:1px solid var(--stroke);border-radius:21px;overflow:hidden;transition:transform .2s,box-shadow .2s}.post-card:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(25,29,60,.07)}.post-photo{aspect-ratio:1.58;background:linear-gradient(135deg,#ede8ff,#f9f5ff);overflow:hidden;display:flex;align-items:center;justify-content:center;color:#8d7dcc;font-size:38px;font-weight:900}.post-photo img{width:100%;height:100%;object-fit:cover;transition:transform .35s}.post-card:hover .post-photo img{transform:scale(1.04)}.post-body{padding:23px}.meta{color:var(--muted);font-size:12px;font-weight:600}.post-body h3{font-size:18px;line-height:1.55;margin:12px 0 10px}.excerpt{color:var(--muted);line-height:1.8;min-height:50px}.read-more{color:var(--accent);font-weight:800;display:inline-block;margin-top:13px}
        .breadcrumbs{padding:28px 0;color:var(--muted);font-size:12px}.breadcrumbs a:hover{color:var(--accent)}.article-shell{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:32px;align-items:start}.article{background:#fff;border:1px solid var(--stroke);border-radius:22px;padding:clamp(22px,4vw,48px);min-width:0}.article h1{font-size:clamp(25px,3.3vw,42px);line-height:1.4;letter-spacing:-.7px;margin:13px 0 18px}.article-cover{width:100%;border-radius:16px;aspect-ratio:1.68;object-fit:cover;margin:26px 0 34px}.article-content{font-size:15px;line-height:2;color:#3b4459;overflow-wrap:anywhere}.article-content img{max-width:100%;height:auto;border-radius:12px;margin:20px auto}.article-content iframe{max-width:100%}.article-content a{color:var(--accent);text-decoration:underline}.article-content h2,.article-content h3{color:var(--ink);line-height:1.5}.article-content table{display:block;max-width:100%;overflow-x:auto;border-collapse:collapse}.article-content th,.article-content td{border:1px solid var(--stroke);padding:8px 12px}
        .aside{background:#fff;border:1px solid var(--stroke);border-radius:20px;padding:22px}.aside h3{margin:0 0 17px}.related-item{display:grid;grid-template-columns:76px 1fr;gap:12px;padding:13px 0;border-bottom:1px solid var(--stroke);align-items:center}.related-item:last-child{border:0}.related-thumb{aspect-ratio:1;object-fit:cover;width:76px;border-radius:10px;background:var(--accent-soft)}.related-title{font-size:13px;font-weight:800;line-height:1.5}.empty{text-align:center;border:1px dashed #ddd8f4;background:#fff;border-radius:20px;padding:70px 20px;color:var(--muted)}.pagination{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:36px}.pagination a,.pagination span{padding:8px 14px;background:#fff;border:1px solid var(--stroke);border-radius:9px}.pagination .active{background:var(--accent);color:#fff}.footer{border-top:1px solid var(--stroke);background:#fff;padding:32px 0;color:var(--muted)}.footer-inner{display:flex;justify-content:space-between;gap:15px}
        @media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.article-shell{grid-template-columns:1fr}.aside{order:2}}@media(max-width:620px){.nav{gap:12px;font-size:12px}.home-link{padding:8px 10px}.header-inner{min-height:64px}.brand{font-size:22px}.hero{padding:48px 0}.section{padding:38px 0 60px}.section-heading{align-items:stretch;flex-direction:column}.search{max-width:none}.grid{grid-template-columns:1fr;gap:18px}.footer-inner{flex-direction:column}}
    </style>
    @stack('styles')
</head>
<body>
<header class="header"><div class="container header-inner">
    <a class="brand" href="{{ url('/') }}">Giftoy<span style="color:#ffb544">.</span>ge</a>
    <nav class="nav"><a href="{{ route('blog.index') }}">ბლოგი</a><a class="home-link" href="{{ url('/') }}">მაღაზიაში დაბრუნება ↗</a></nav>
</div></header>
@yield('content')
<footer class="footer"><div class="container footer-inner"><span>© {{ date('Y') }} Giftoy.ge · ყველა უფლება დაცულია</span><a href="{{ route('blog.index') }}">ბლოგი და სიახლეები</a></div></footer>
@stack('scripts')
</body>
</html>
