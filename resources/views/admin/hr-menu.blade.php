<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8"/>
    <title>@yield('title',config('app.name'))</title>
    <meta name="viewport"
content="width=device-width,
initial-scale=1,
maximum-scale=1,
user-scalable=no">
        <meta content="GIFTOY Admin Panel" name="description"/>
    <!-- App favicon -->
    <link rel="apple-touch-icon" sizes="180x180" href="{{asset('/assets/favicon/apple-touch-icon.png')}}">
    <link rel="icon" type="image/png" sizes="32x32" href="{{asset('/assets/favicon/favicon-32x32.png')}}">
    <link rel="icon" type="image/png" sizes="16x16" href="{{asset('/assets/favicon/favicon-16x16.png')}}">
    <!-- Bootstrap Css -->
    <link href="{{ asset('admin/css/bootstrap.min.css') }}" id="bootstrap-style" rel="stylesheet" type="text/css"/>
    <!-- Icons Css -->
    <link href="{{ asset('admin/css/icons.min.css') }}" rel="stylesheet" type="text/css"/>
    <!-- App Css-->
    <link href="{{ asset('admin/css/app.min.css') }}" id="app-style" rel="stylesheet" type="text/css"/>
    <script src="https://code.jquery.com/jquery-3.6.1.min.js"></script>
<base target="_top"><style>body{margin:0}.vertical-menu{display:block!important;position:static!important;width:100%!important;height:auto!important;margin:0!important}</style></head>
<body data-sidebar="dark" data-layout-mode="light"><div id="layout-wrapper"><div class="vertical-menu"><div data-simplebar class="h-100">
<a href="#" data-v="profile" onclick="parent.go(this.dataset.v);parent.gmClose();return false" style="display:flex;align-items:center;gap:12px;padding:16px 18px;text-decoration:none;color:#fff;background:#111c33;border-bottom:1px solid rgba(255,255,255,.1)"><span id="pca" style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#10b981);display:grid;place-items:center;font-weight:800;font-size:15px;color:#fff;flex:0 0 auto"></span><span style="min-width:0"><b id="pcn" style="display:block;font-size:14px"></b><span id="pcr" style="display:block;font-size:12px;color:#9ca3af;margin-top:2px"></span><span id="pcu" style="display:block;font-size:12px;color:#9ca3af;margin-top:2px"></span></span><span style="margin-left:auto;color:#9ca3af;font-size:20px">&rsaquo;</span></a>
<script>(function(){try{var q=function(c){return parent.eval(c)};var n=q('empName(S.emp)');document.getElementById('pcn').textContent=n;document.getElementById('pca').textContent=n.split(' ').map(function(w){return w.charAt(0)}).join('').slice(0,2);var rl={admin:'ადმინისტრატორი',manager:'ხელმძღვანელი',employee:'თანამშრომელი'}[q('role()')]||'';document.getElementById('pcr').textContent=q('posName(S.emp.positionId)')+' · '+rl;document.getElementById('pcu').textContent=q('unitName(S.emp.unitId)')}catch(x){}})();</script>
@include('admin.partials.sidebar')
</div></div></div>
<script src="{{ asset('admin/libs/bootstrap/js/bootstrap.bundle.min.js') }}"></script>
<script src="{{ asset('admin/libs/metismenu/metisMenu.min.js') }}"></script>
<script src="{{ asset('admin/libs/simplebar/simplebar.min.js') }}"></script>
<script src="{{ asset('admin/libs/node-waves/waves.min.js') }}"></script>
<script src="{{ asset('admin/js/app.js') }}"></script>
<style>body{padding-bottom:16px!important}#ub{position:static;margin-top:12px;background:#0f172a;border-top:1px solid rgba(255,255,255,.12);padding:12px 16px 14px;font-family:inherit;color:#e5e7eb}#ub .n{font-size:14px;font-weight:700;color:#fff}#ub .r{font-size:12px;color:#9ca3af;margin-top:2px}#ub .u{font-size:12px;color:#9ca3af;margin-top:6px;display:flex;gap:6px;align-items:flex-start}#ub button{display:block;width:100%;margin-top:8px;padding:9px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}</style>
<div id="ub"><div class="n" id="ubn"></div><div class="r" id="ubr"></div><div class="u" id="ubu"></div><button type="button" onclick="parent.themeModal();parent.gmClose()">ინტერფეისი</button><button type="button" onclick="parent.eval('logout()');parent.gmClose()">გასვლა</button></div>
<script>(function(){try{var p=parent;var q=function(c){return p.eval(c)};document.getElementById('ubn').textContent=q('empName(S.emp)');var rl={admin:'ადმინისტრატორი',manager:'ხელმძღვანელი',employee:'თანამშრომელი'}[q('role()')]||'';document.getElementById('ubr').textContent=q('posName(S.emp.positionId)')+' · '+rl;document.getElementById('ubu').textContent=q('unitName(S.emp.unitId)')}catch(x){}})();</script>
<style>html{background:#0b1a30}body{visibility:hidden}</style><script src="/gm-menu.js?v=16"></script><script>document.body.style.visibility="visible"</script></body></html>
