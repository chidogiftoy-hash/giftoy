{{-- HR-ის გამოსაწევი მენიუ (iframe /hr-menu). ძველი ვერსია: /hr-menu?old=1 --}}
@php
    $css = @filemtime(public_path('gm-nav.css')) ?: 1;
    $js  = @filemtime(public_path('gm-nav.js')) ?: 1;
@endphp
<!DOCTYPE html>
<html lang="ka" class="gn-page">
<head>
    <meta charset="utf-8">
    <title>მენიუ</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <base target="_top">
    <style>html,body{margin:0;background:#0b1a30}</style>
    <link rel="stylesheet" href="/gm-nav.css?v={{ $css }}">
</head>
<body>
@include('admin.partials.nav')
<script src="/gm-nav.js?v={{ $js }}"></script>
</body>
</html>
