{{-- gt-storefront-fix v1 (r126): ზედა ზოლი 601–1199px, ქვედა მენიუ პლანშეტზე, გვერდითი მოძრაობა ტელეფონზე, -0% ნიშანი, ტელეფონის ღილაკი --}}
@php $gtBv=0; foreach((glob(public_path('gt-banners/*.jpg')) ?: []) as $gtBf){ $gtBv=max($gtBv,(int)@filemtime($gtBf)); } @endphp
<link rel="stylesheet" href="/gt-skin.css?v={{ @filemtime(public_path('gt-skin.css')) ?: 1 }}">
@if(request()->is('cart'))
<style>main{visibility:hidden!important}</style>
<script>
try{location.replace('/#cart');}catch(e){location.href='/#cart';}</script>
@endif
<style id="gt-storefront-fix">
html,body{overflow-x:clip;max-width:100%}
.gt-cart-drawer{right:0!important;transform:translateX(110%);visibility:hidden;transition:none!important}
.gt-cart-drawer.active{transform:none;visibility:visible;transition:transform .35s cubic-bezier(.22,.61,.36,1),visibility 0s!important}
.logo img{aspect-ratio:143/38}
.discount.gt-zero{display:none!important}
.main-header .phone-btn{white-space:nowrap;cursor:pointer}
@media(max-width:991.98px){
body{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px))}
#giftoy-chat-bubble{width:56px!important;height:56px!important;right:12px!important;bottom:calc(84px + env(safe-area-inset-bottom,0px))!important}
}
@media(min-width:600.02px) and (max-width:991.98px){
.main-header .hids-mob{display:none!important}
.main-header .logo a img{height:44px;width:auto}
.icon-btn,.menu-tootgle-icon{padding:13px;width:52px;height:52px}
.menu-tootgle-icon{display:flex;border-radius:18px;justify-content:center;align-items:center;position:relative;text-decoration:none;background:#451952;box-shadow:0 6px 14px 0 #45195240;border:0}
.mobile-bottom-nav{position:fixed;left:0;right:0;bottom:0;height:66px;background:#fff;display:flex!important;justify-content:space-around;align-items:center;z-index:999;box-shadow:0 -8px 30px rgba(0,0,0,.08);border-top:1px solid #ece7ef;padding-bottom:env(safe-area-inset-bottom,0px)}
.mobile-bottom-nav .nav-item{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#7a6d87;text-decoration:none;font-size:12px;font-weight:700;position:relative}
.mobile-bottom-nav .nav-item i{font-size:22px;margin-bottom:0}
.mobile-bottom-nav .center{margin-top:-27px}
.mobile-bottom-nav .center-circle{display:flex;justify-content:center;align-items:center;width:60px;height:60px;border-radius:50%;background:#ff7a00;border:5px solid #fff;box-shadow:0 12px 35px rgba(255,122,0,.45)}
.mobile-bottom-nav .center span{margin-top:6px;color:#ff7a00}
.mobile-bottom-nav .active,.mobile-bottom-nav .active i{color:#ff7a00}
.go-top-btn{display:none!important}
}
@media(min-width:992px) and (max-width:1199.98px){
.main-header .row{--bs-gutter-x:14px}
.main-header .category-btn{padding:0 10px;font-size:14px;white-space:nowrap}
.main-header .phone-btn{font-size:15px;gap:8px;padding:8px 10px;width:100%}
.main-header .phone-btn i{padding:6px;font-size:13px}
.main-header .icon-btn{padding:12px}
.main-header #mobileSearchInput,.main-header .search-wrapper input{font-size:13px}
.main-header #mobileSearchInput::placeholder{font-size:12.5px}
}
</style>
<script>window.__gtFix={bv:{{ (int)($gtBv ?? 0) }},a:{{ auth()->check() ? 1 : 0 }},e:{{ (auth()->check() && filled(auth()->user()->email)) ? 1 : 0 }}};</script>
<script src="/gt-fix.js?v={{ @filemtime(public_path('gt-fix.js')) ?: 1 }}"></script>
