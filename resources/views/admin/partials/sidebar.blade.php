<style>
/* .metismenu li {
    background: #1f2538;
}
.bacsss {
    background:#2a3042!important;
} */

#sidebar-menu ul li a {

    font-size: 12px;
}
#sidebar-menu {
    background: #121b2c;
}
body[data-sidebar=dark] .navbar-brand-box {
    background: #121b2c;
}
.sec-color {
    color:#9e77ca!important;
}
.third-color {
    color:#4797d9!important;
}
.four-color {
    color:#4a9e89!important;
}
.metismenu li {
    font-size: 13px;
    font-weight: bold;
}
body[data-sidebar=dark] .navbar-brand-box {
    background: #121b2c;
    border-top-left-radius: 20px!important;
    margin-top: 5px!important;
    margin-left: 3px!important;
}
body[data-sidebar=dark] .vertical-menu {
    margin-left: 3px!important;
}

#sidebar-menu ul li a {

    padding: 5px 5px 3px 15px!important;
}
    #side-menu .giftoy-menu-icon {
        display: inline-block;
        vertical-align: middle;
        margin-inline-end: 8px;
    }
</style>
<div id="sidebar-menu">
    <!-- Left Menu Start -->
    <ul class="metismenu list-unstyled" id="side-menu">
        @if(auth()->check() && (auth()->user()->hasRole('ადმინისტრატორი') || auth()->user()->hasRole('მენეჯერი')))
        <li class="bacsss"><a href="{{ route('admin.career.index') }}" class="waves-effect"><i class="bx bx-briefcase" style="font-size:22px;vertical-align:middle;color:#fb923c;margin-right:10px"></i><span>კარიერა · ვაკანსიები</span></a></li>
        @endif

            @if(\App\Services\Cash\CashDirectory::roleOf(auth()->user()))
                <li class="bacsss"><a href="{{ route('cash.entry') }}" class="waves-effect"><i class="bx bx-wallet" style="font-size:22px;vertical-align:middle;color:#7046a9;margin-right:10px"></i><span>სალარო</span></a></li>
            @endif
            @if(\App\Services\Cash\CashDirectory::roleOf(auth()->user()) === 'manager')
                <li class="bacsss"><a href="{{ route('cash.employee') }}" class="waves-effect"><i class="bx bx-calculator" style="font-size:22px;vertical-align:middle;color:#7046a9;margin-right:10px"></i><span>სალარო · თანამშრომლის მხარე</span></a></li>
            @endif
            @if(\App\Services\Hr\HrDirectory::roleOf(auth()->user()))
                <li class="bacsss"><a href="{{ route('hr.entry') }}" class="waves-effect"><i class="bx bx-group" style="font-size:22px;vertical-align:middle;color:#0f8a75;margin-right:10px"></i><span>HR</span></a></li>
            @endif
        <li class="menu-title bacsss" key="t-menu"  style="color:#ff6800;">ზოგადი</li>
            <li class="bacsss">
                <a href="https://giftoy.ge/" class="waves-effect" target="_blank">{{-- 2026-12-25 (cg247): ადმინი admin.giftoy.ge-ზეა, route('index') ისევ ადმინში აბრუნებდა --}}
                    <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 68" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.06" width="68" height="61.88" rx="17.00" fill="#8845cf"/><path fill="#fff" fill-rule="evenodd" d="M28,13h11v1H28Z M25,14h17v1H25Z M23,15h21v1H23Z M21,16h11v1H21Z M36,16h10v1H36Z M20,17h6v1H20Z M28,17h4v1H28Z M36,17h3v1H36Z M41,17h6v1H41Z M19,18h5v1H19Z M28,18h3v1H28Z M36,18h4v1H36Z M43,18h5v1H43Z M18,19h5v1H18Z M27,19h4v1H27Z M37,19h3v1H37Z M44,19h5v1H44Z M17,20h5v1H17Z M27,20h3v1H27Z M37,20h4v1H37Z M45,20h5v1H45Z M16,21h5v1H16Z M26,21h4v1H26Z M37,21h4v1H37Z M46,21h4v1H46Z M16,22h4v1H16Z M26,22h3v1H26Z M38,22h3v1H38Z M47,22h4v1H47Z M15,23h4v1H15Z M26,23h3v1H26Z M38,23h3v1H38Z M48,23h4v1H48Z M15,24h4v1H15Z M25,24h4v1H25Z M38,24h4v1H38Z M48,24h4v1H48Z M14,25h4v1H14Z M25,25h4v1H25Z M38,25h4v1H38Z M49,25h4v1H49Z M14,26h28v1H14Z M44,26h9v1H44Z M14,27h39v1H14Z M13,28h40v1H13Z M13,29h31v1H13Z M50,29h4v1H50Z M13,30h4v1H13Z M24,30h4v1H24Z M40,30h3v1H40Z M51,30h3v1H51Z M13,31h4v1H13Z M24,31h4v1H24Z M41,31h1v1H41Z M13,32h3v1H13Z M24,32h4v1H24Z M13,33h3v1H13Z M24,33h4v1H24Z M12,34h4v1H12Z M24,34h4v1H24Z M12,35h4v1H12Z M24,35h4v1H24Z M13,36h4v1H13Z M24,36h4v1H24Z M45,36h12v1H45Z M13,37h4v1H13Z M24,37h4v1H24Z M36,37h2v1H36Z M45,37h13v1H45Z M13,38h4v1H13Z M25,38h5v1H25Z M31,38h7v1H31Z M45,38h13v1H45Z M13,39h4v1H13Z M24,39h14v1H24Z M45,39h13v1H45Z M14,40h23v1H14Z M46,40h12v1H46Z M14,41h24v1H14Z M49,41h9v1H49Z M14,42h10v1H14Z M25,42h4v1H25Z M36,42h1v1H36Z M49,42h9v1H49Z M15,43h5v1H15Z M26,43h3v1H26Z M48,43h10v1H48Z M15,44h5v1H15Z M26,44h3v1H26Z M47,44h11v1H47Z M16,45h4v1H16Z M27,45h3v1H27Z M46,45h12v1H46Z M17,46h4v1H17Z M27,46h3v1H27Z M44,46h8v1H44Z M54,46h4v1H54Z M18,47h4v1H18Z M27,47h4v1H27Z M43,47h8v1H43Z M54,47h4v1H54Z M19,48h5v1H19Z M28,48h3v1H28Z M42,48h9v1H42Z M55,48h3v1H55Z M20,49h6v1H20Z M28,49h4v1H28Z M41,49h9v1H41Z M57,49h1v1H57Z M21,50h12v1H21Z M35,50h1v1H35Z M42,50h6v1H42Z M22,51h14v1H22Z M43,51h4v1H43Z M24,52h12v1H24Z M44,52h2v1H44Z M26,53h11v1H26Z M31,54h5v1H31Z"/></svg>
                    <span>საიტზე გადასვლა</span>
                </a>
            </li>
        <li class="bacsss">
            <a href="{{ route('admin.dashboard') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 66" width="29" height="29" aria-hidden="true" focusable="false"><rect y="2.97" width="66" height="60.06" rx="16.50" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M32,15h2v1H32Z M31,16h4v1H31Z M30,17h6v1H30Z M28,18h10v1H28Z M27,19h12v1H27Z M26,20h14v1H26Z M25,21h16v1H25Z M24,22h18v1H24Z M23,23h20v1H23Z M21,24h23v1H21Z M20,25h26v1H20Z M19,26h28v1H19Z M18,27h30v1H18Z M17,28h32v1H17Z M16,29h34v1H16Z M15,30h36v1H15Z M14,31h38v1H14Z M13,32h40v1H13Z M18,33h30v1H18Z M18,34h30v1H18Z M18,35h30v1H18Z M18,36h30v1H18Z M18,37h12v1H18Z M35,37h13v1H35Z M18,38h11v1H18Z M37,38h11v1H37Z M18,39h10v1H18Z M38,39h10v1H38Z M18,40h10v1H18Z M38,40h10v1H38Z M18,41h10v1H18Z M38,41h10v1H38Z M18,42h10v1H18Z M38,42h10v1H38Z M18,43h10v1H18Z M38,43h10v1H38Z M18,44h10v1H18Z M38,44h10v1H38Z M18,45h10v1H18Z M38,45h10v1H38Z M18,46h10v1H18Z M38,46h10v1H38Z M18,47h10v1H18Z M38,47h10v1H38Z M18,48h10v1H18Z M38,48h10v1H38Z M18,49h10v1H18Z M39,49h8v1H39Z"/></svg>
                <span>მთავარი</span>
            </a>
        </li>

        
{{--        <li class="bacsss" style="    border-bottom: 1px solid #ffffff1a;">--}}
{{--            <a href="https://giftoy.ge/roundcube/" target="_blank" class="waves-effect">--}}
{{--                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 68" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.06" width="68" height="61.88" rx="17.00" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M18,20h34v1H18Z M17,21h35v1H17Z M18,22h32v1H18Z M19,23h30v1H19Z M21,24h27v1H21Z M16,25h1v1H16Z M22,25h24v1H22Z M52,25h1v1H52Z M15,26h3v1H15Z M23,26h22v1H23Z M50,26h3v1H50Z M15,27h5v1H15Z M25,27h19v1H25Z M49,27h4v1H49Z M15,28h6v1H15Z M26,28h16v1H26Z M48,28h5v1H48Z M15,29h7v1H15Z M27,29h14v1H27Z M47,29h6v1H47Z M15,30h8v1H15Z M28,30h12v1H28Z M45,30h8v1H45Z M15,31h9v1H15Z M30,31h8v1H30Z M44,31h9v1H44Z M15,32h11v1H15Z M31,32h6v1H31Z M43,32h10v1H43Z M15,33h12v1H15Z M32,33h4v1H32Z M42,33h11v1H42Z M15,34h13v1H15Z M40,34h13v1H40Z M15,35h14v1H15Z M39,35h14v1H39Z M15,36h16v1H15Z M37,36h16v1H37Z M15,37h17v1H15Z M36,37h17v1H36Z M15,38h38v1H15Z M15,39h38v1H15Z M15,40h38v1H15Z M15,41h38v1H15Z M15,42h38v1H15Z M15,43h38v1H15Z M15,44h38v1H15Z M16,45h37v1H16Z M17,46h35v1H17Z"/></svg>--}}
{{--                <span>ელ. ფოსტა</span>--}}
{{--            </a>--}}
{{--        </li>--}}


        <li class="menu-title sec-color" key="t-menu">მაღაზია</li>



        @if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('საწყობის თანამშრომელი') || currentUser()->hasRole('SEO მენეჯერი')  || currentUser()->hasRole('მენეჯერი'))
        <li>
            <a href="{{ route('admin.products.index') }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 68" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.06" width="68" height="61.88" rx="17.00" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M32,15h3v1H32Z M29,16h9v1H29Z M27,17h13v1H27Z M24,18h19v1H24Z M22,19h23v1H22Z M20,20h27v1H20Z M19,21h29v1H19Z M21,22h26v1H21Z M23,23h21v1H23Z M16,24h1v1H16Z M26,24h15v1H26Z M50,24h1v1H50Z M16,25h4v1H16Z M28,25h11v1H28Z M47,25h5v1H47Z M16,26h6v1H16Z M31,26h6v1H31Z M45,26h7v1H45Z M16,27h9v1H16Z M33,27h1v1H33Z M42,27h10v1H42Z M16,28h11v1H16Z M40,28h12v1H40Z M16,29h12v1H16Z M40,29h12v1H40Z M16,30h12v1H16Z M40,30h12v1H40Z M16,31h12v1H16Z M40,31h12v1H40Z M16,32h12v1H16Z M40,32h12v1H40Z M16,33h14v1H16Z M39,33h13v1H39Z M16,34h16v1H16Z M35,34h17v1H35Z M16,35h16v1H16Z M35,35h17v1H35Z M16,36h16v1H16Z M35,36h17v1H35Z M16,37h16v1H16Z M35,37h17v1H35Z M16,38h16v1H16Z M35,38h17v1H35Z M16,39h16v1H16Z M35,39h17v1H35Z M16,40h16v1H16Z M35,40h17v1H35Z M16,41h16v1H16Z M35,41h17v1H35Z M16,42h16v1H16Z M35,42h17v1H35Z M16,43h16v1H16Z M35,43h17v1H35Z M17,44h15v1H17Z M35,44h16v1H35Z M19,45h13v1H19Z M35,45h15v1H35Z M21,46h11v1H21Z M35,46h13v1H35Z M23,47h9v1H23Z M35,47h11v1H35Z M25,48h7v1H25Z M35,48h9v1H35Z M28,49h4v1H28Z M35,49h6v1H35Z M30,50h2v1H30Z M35,50h4v1H35Z"/></svg>
                <span>პროდუქციები</span>
            </a>
        </li>
        @endif
		@if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('მენეჯერი') || currentUser()->hasRole('საწყობის თანამშრომელი') || currentUser()->hasRole('თანამშრომელი'))
        <li>
            <a href="{{ route('admin.orders.index',[3,2]) }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 68" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.06" width="68" height="61.88" rx="17.00" fill="#8845cf"/><path fill="#fff" fill-rule="evenodd" d="M32,14h3v1H32Z M30,15h7v1H30Z M27,16h13v1H27Z M24,17h19v1H24Z M22,18h23v1H22Z M19,19h28v1H19Z M18,20h30v1H18Z M20,21h25v1H20Z M23,22h20v1H23Z M50,22h1v1H50Z M15,23h3v1H15Z M25,23h15v1H25Z M47,23h4v1H47Z M15,24h5v1H15Z M28,24h10v1H28Z M45,24h6v1H45Z M15,25h8v1H15Z M30,25h5v1H30Z M43,25h8v1H43Z M15,26h11v1H15Z M41,26h10v1H41Z M15,27h13v1H15Z M38,27h7v1H38Z M48,27h3v1H48Z M15,28h15v1H15Z M36,28h7v1H36Z M49,28h2v1H49Z M15,29h17v1H15Z M35,29h6v1H35Z M15,30h17v1H15Z M35,30h5v1H35Z M15,31h17v1H15Z M35,31h3v1H35Z M15,32h17v1H15Z M35,32h2v1H35Z M15,33h17v1H15Z M35,33h1v1H35Z M15,34h17v1H15Z M45,34h3v1H45Z M15,35h17v1H15Z M44,35h5v1H44Z M15,36h17v1H15Z M43,36h7v1H43Z M15,37h17v1H15Z M41,37h10v1H41Z M15,38h17v1H15Z M40,38h12v1H40Z M15,39h17v1H15Z M39,39h14v1H39Z M15,40h17v1H15Z M38,40h16v1H38Z M15,41h17v1H15Z M37,41h18v1H37Z M15,42h17v1H15Z M37,42h5v1H37Z M43,42h7v1H43Z M51,42h3v1H51Z M15,43h17v1H15Z M38,43h3v1H38Z M43,43h6v1H43Z M52,43h2v1H52Z M17,44h15v1H17Z M43,44h6v1H43Z M19,45h13v1H19Z M43,45h6v1H43Z M21,46h11v1H21Z M43,46h6v1H43Z M23,47h9v1H23Z M43,47h6v1H43Z M25,48h7v1H25Z M43,48h6v1H43Z M27,49h5v1H27Z M43,49h6v1H43Z M30,50h2v1H30Z M43,50h6v1H43Z M43,51h6v1H43Z M43,52h6v1H43Z M43,53h6v1H43Z"/></svg>
                <span>შეკვეთის გაგზავნა</span>
            </a>
        </li>

        @endif

        <li>
            <a href="{{ route('admin.orders.index') }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 68" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.06" width="68" height="61.88" rx="17.00" fill="#8845cf"/><path fill="#fff" fill-rule="evenodd" d="M32,14h4v1H32Z M30,15h8v1H30Z M28,16h12v1H28Z M27,17h14v1H27Z M27,18h4v1H27Z M36,18h5v1H36Z M26,19h4v1H26Z M37,19h5v1H37Z M26,20h3v1H26Z M38,20h4v1H38Z M25,21h4v1H25Z M39,21h3v1H39Z M25,22h4v1H25Z M39,22h4v1H39Z M25,23h4v1H25Z M39,23h4v1H39Z M25,24h4v1H25Z M39,24h4v1H39Z M20,25h27v1H20Z M19,26h30v1H19Z M18,27h32v1H18Z M18,28h32v1H18Z M18,29h32v1H18Z M18,30h32v1H18Z M18,31h32v1H18Z M18,32h32v1H18Z M18,33h32v1H18Z M18,34h32v1H18Z M17,35h34v1H17Z M17,36h34v1H17Z M17,37h34v1H17Z M17,38h34v1H17Z M17,39h34v1H17Z M17,40h34v1H17Z M17,41h34v1H17Z M17,42h34v1H17Z M17,43h34v1H17Z M16,44h35v1H16Z M16,45h36v1H16Z M16,46h36v1H16Z M16,47h36v1H16Z M16,48h35v1H16Z M17,49h34v1H17Z M18,50h32v1H18Z"/></svg>
                <span>შეკვეთები</span>
            </a>
        </li>

        @if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('SEO მენეჯერი') || currentUser()->hasRole('მენეჯერი'))
        <li>
            <a href="{{ route('admin.settings.categories.index') }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 68" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.06" width="68" height="61.88" rx="17.00" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M19,17h9v1H19Z M42,17h1v1H42Z M45,17h4v1H45Z M18,18h12v1H18Z M39,18h12v1H39Z M17,19h14v1H17Z M38,19h13v1H38Z M17,20h14v1H17Z M38,20h14v1H38Z M17,21h14v1H17Z M37,21h15v1H37Z M17,22h14v1H17Z M37,22h15v1H37Z M17,23h14v1H17Z M37,23h15v1H37Z M17,24h14v1H17Z M37,24h14v1H37Z M17,25h14v1H17Z M37,25h14v1H37Z M17,26h14v1H17Z M37,26h15v1H37Z M17,27h14v1H17Z M37,27h15v1H37Z M17,28h14v1H17Z M37,28h14v1H37Z M17,29h13v1H17Z M38,29h13v1H38Z M19,30h10v1H19Z M39,30h11v1H39Z M22,31h2v1H22Z M40,31h9v1H40Z M25,37h2v1H25Z M40,37h9v1H40Z M18,38h12v1H18Z M39,38h11v1H39Z M17,39h13v1H17Z M38,39h13v1H38Z M17,40h14v1H17Z M37,40h15v1H37Z M17,41h14v1H17Z M37,41h15v1H37Z M17,42h14v1H17Z M37,42h15v1H37Z M17,43h14v1H17Z M37,43h15v1H37Z M17,44h14v1H17Z M37,44h15v1H37Z M17,45h14v1H17Z M37,45h15v1H37Z M17,46h14v1H17Z M38,46h14v1H38Z M17,47h14v1H17Z M38,47h14v1H38Z M17,48h14v1H17Z M38,48h13v1H38Z M17,49h13v1H17Z M38,49h13v1H38Z M18,50h11v1H18Z M39,50h11v1H39Z M19,51h9v1H19Z M41,51h8v1H41Z"/></svg>
                <span>კატეგორიები</span>
            </a>
        </li>
        @endif

{{--        <li>--}}
{{--            <a href="{{ route('admin.inventory.index') }}" class="waves-effect">--}}
{{--                <i class="bx bx-list-ol"></i>--}}
{{--                <span>პროდუქციის ინვენტარიზაცია</span>--}}
{{--            </a>--}}
{{--        </li>--}}
		@if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('მენეჯერი') || currentUser()->hasRole('საწყობის თანამშრომელი') || currentUser()->hasRole('თანამშრომელი'))

		<li>
            <a href="{{ route('admin.orders.index',[3,1]) }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 68" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.06" width="68" height="61.88" rx="17.00" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M32,11h4v1H32Z M32,12h4v1H32Z M32,13h4v1H32Z M32,14h4v1H32Z M32,15h4v1H32Z M32,16h5v1H32Z M32,17h5v1H32Z M32,18h5v1H32Z M32,19h5v1H32Z M32,20h5v1H32Z M32,21h5v1H32Z M40,21h2v1H40Z M26,22h3v1H26Z M31,22h6v1H31Z M39,22h4v1H39Z M25,23h18v1H25Z M26,24h16v1H26Z M27,25h14v1H27Z M28,26h12v1H28Z M45,26h1v1H45Z M29,27h10v1H29Z M47,27h1v1H47Z M30,28h8v1H30Z M31,29h6v1H31Z M16,30h1v1H16Z M32,30h4v1H32Z M16,31h3v1H16Z M33,31h2v1H33Z M50,31h2v1H50Z M16,32h5v1H16Z M48,32h4v1H48Z M16,33h7v1H16Z M45,33h7v1H45Z M16,34h9v1H16Z M43,34h9v1H43Z M16,35h11v1H16Z M41,35h11v1H41Z M16,36h13v1H16Z M38,36h14v1H38Z M16,37h15v1H16Z M36,37h16v1H36Z M16,38h16v1H16Z M35,38h17v1H35Z M16,39h16v1H16Z M35,39h17v1H35Z M16,40h16v1H16Z M35,40h17v1H35Z M16,41h16v1H16Z M35,41h17v1H35Z M16,42h16v1H16Z M35,42h17v1H35Z M16,43h16v1H16Z M35,43h17v1H35Z M16,44h16v1H16Z M35,44h17v1H35Z M16,45h16v1H16Z M35,45h17v1H35Z M17,46h15v1H17Z M35,46h16v1H35Z M18,47h14v1H18Z M35,47h15v1H35Z M20,48h12v1H20Z M35,48h13v1H35Z M22,49h10v1H22Z M35,49h11v1H35Z M24,50h8v1H24Z M35,50h9v1H35Z M27,51h5v1H27Z M35,51h6v1H35Z M29,52h3v1H29Z M35,52h4v1H35Z M31,53h1v1H31Z M35,53h1v1H35Z"/></svg>
                <span>შეკვეთის მიღება</span>
            </a>
        </li>

            <li>
                <a href="{{ route('admin.products.my.product.stocks') }}" class="waves-effect ">
                    <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 68" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.06" width="68" height="61.88" rx="17.00" fill="#8845cf"/><path fill="#fff" fill-rule="evenodd" d="M31,13h6v1H31Z M30,14h8v1H30Z M30,15h2v1H30Z M34,15h4v1H34Z M29,16h3v1H29Z M35,16h3v1H35Z M26,17h6v1H26Z M35,17h7v1H35Z M26,18h16v1H26Z M18,19h5v1H18Z M26,19h16v1H26Z M45,19h5v1H45Z M17,20h6v1H17Z M26,20h16v1H26Z M45,20h6v1H45Z M17,21h6v1H17Z M26,21h16v1H26Z M45,21h7v1H45Z M17,22h6v1H17Z M45,22h7v1H45Z M17,23h6v1H17Z M45,23h7v1H45Z M17,24h8v1H17Z M43,24h9v1H43Z M17,25h35v1H17Z M17,26h35v1H17Z M17,27h35v1H17Z M17,28h35v1H17Z M17,29h25v1H17Z M43,29h9v1H43Z M17,30h24v1H17Z M45,30h7v1H45Z M17,31h23v1H17Z M45,31h7v1H45Z M17,32h22v1H17Z M45,32h7v1H45Z M17,33h21v1H17Z M44,33h8v1H44Z M17,34h20v1H17Z M43,34h9v1H43Z M17,35h19v1H17Z M42,35h10v1H42Z M17,36h8v1H17Z M28,36h7v1H28Z M41,36h11v1H41Z M17,37h7v1H17Z M29,37h6v1H29Z M41,37h11v1H41Z M17,38h7v1H17Z M30,38h4v1H30Z M40,38h12v1H40Z M17,39h7v1H17Z M31,39h2v1H31Z M39,39h13v1H39Z M17,40h8v1H17Z M38,40h14v1H38Z M17,41h9v1H17Z M37,41h15v1H37Z M17,42h10v1H17Z M36,42h16v1H36Z M17,43h11v1H17Z M35,43h17v1H35Z M17,44h12v1H17Z M34,44h18v1H34Z M17,45h13v1H17Z M33,45h19v1H33Z M17,46h14v1H17Z M32,46h20v1H32Z M17,47h34v1H17Z M17,48h35v1H17Z M17,49h35v1H17Z M17,50h34v1H17Z M17,51h34v1H17Z M18,52h32v1H18Z M21,53h5v1H21Z"/></svg>
                    <span>პროდუქციის ინვენტარიზაცია</span>
                </a>
            </li>
        @endif
        <li style="    background-color: red;">
            <a href="{{ route('admin.discrepancies.index') }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 67 67" width="29" height="29" aria-hidden="true" focusable="false"><path fill="#fff" fill-rule="evenodd" d="M31,9h3v1H31Z M30,10h6v1H30Z M29,11h8v1H29Z M28,12h10v1H28Z M27,13h11v1H27Z M27,14h12v1H27Z M26,15h13v1H26Z M26,16h14v1H26Z M25,17h16v1H25Z M25,18h16v1H25Z M24,19h18v1H24Z M23,20h8v1H23Z M35,20h7v1H35Z M23,21h7v1H23Z M36,21h7v1H36Z M22,22h7v1H22Z M36,22h7v1H36Z M22,23h7v1H22Z M36,23h8v1H36Z M21,24h8v1H21Z M36,24h9v1H36Z M20,25h9v1H20Z M36,25h9v1H36Z M20,26h10v1H20Z M36,26h10v1H36Z M19,27h11v1H19Z M36,27h10v1H36Z M19,28h11v1H19Z M36,28h11v1H36Z M18,29h12v1H18Z M36,29h11v1H36Z M17,30h13v1H17Z M36,30h12v1H36Z M17,31h13v1H17Z M36,31h13v1H36Z M16,32h14v1H16Z M36,32h13v1H36Z M16,33h14v1H16Z M36,33h14v1H36Z M15,34h15v1H15Z M36,34h14v1H36Z M15,35h15v1H15Z M36,35h15v1H36Z M14,36h16v1H14Z M36,36h16v1H36Z M13,37h17v1H13Z M35,37h17v1H35Z M13,38h18v1H13Z M35,38h18v1H35Z M12,39h41v1H12Z M12,40h42v1H12Z M11,41h43v1H11Z M10,42h21v1H10Z M35,42h20v1H35Z M10,43h20v1H10Z M36,43h20v1H36Z M9,44h20v1H9Z M36,44h20v1H36Z M9,45h20v1H9Z M36,45h21v1H36Z M8,46h21v1H8Z M36,46h21v1H36Z M7,47h23v1H7Z M36,47h22v1H36Z M7,48h24v1H7Z M34,48h24v1H34Z M7,49h51v1H7Z M7,50h51v1H7Z M7,51h51v1H7Z M8,52h49v1H8Z M10,53h46v1H10Z"/></svg>
                <span>უზუსტობები</span>
            </a>
        </li>

        @if(currentUser()->hasRole('ადმინისტრატორი'))
        <li>
            <a href="{{ route('admin.push_notifications.index') }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.24" width="72" height="65.52" rx="18.00" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M35,14h3v1H35Z M34,15h5v1H34Z M33,16h6v1H33Z M33,17h7v1H33Z M33,18h7v1H33Z M32,19h9v1H32Z M29,20h15v1H29Z M28,21h17v1H28Z M27,22h20v1H27Z M26,23h21v1H26Z M25,24h23v1H25Z M25,25h23v1H25Z M24,26h25v1H24Z M24,27h25v1H24Z M23,28h26v1H23Z M23,29h26v1H23Z M23,30h27v1H23Z M23,31h27v1H23Z M23,32h27v1H23Z M23,33h27v1H23Z M23,34h27v1H23Z M23,35h27v1H23Z M23,36h27v1H23Z M23,37h27v1H23Z M23,38h27v1H23Z M23,39h27v1H23Z M23,40h27v1H23Z M23,41h27v1H23Z M22,42h29v1H22Z M21,43h31v1H21Z M20,44h33v1H20Z M19,45h35v1H19Z M19,46h35v1H19Z M19,47h35v1H19Z M31,51h3v1H31Z M39,51h3v1H39Z M31,52h11v1H31Z M31,53h11v1H31Z M32,54h9v1H32Z M33,55h7v1H33Z M35,56h1v1H35Z"/></svg>
                <span>PUSH შეტყობინებები</span>
            </a>
        </li>
        <li>
            <a href="{{ route('admin.sms_histories.index') }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 74 74" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.33" width="74" height="67.34" rx="18.50" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M55,19h1v1H55Z M53,20h4v1H53Z M50,21h7v1H50Z M48,22h9v1H48Z M45,23h11v1H45Z M43,24h13v1H43Z M40,25h16v1H40Z M38,26h17v1H38Z M35,27h20v1H35Z M33,28h21v1H33Z M30,29h15v1H30Z M48,29h6v1H48Z M28,30h16v1H28Z M47,30h7v1H47Z M26,31h16v1H26Z M45,31h8v1H45Z M23,32h18v1H23Z M44,32h9v1H44Z M20,33h19v1H20Z M43,33h10v1H43Z M18,34h20v1H18Z M42,34h10v1H42Z M17,35h19v1H17Z M41,35h11v1H41Z M16,36h19v1H16Z M40,36h12v1H40Z M16,37h18v1H16Z M39,37h12v1H39Z M18,38h14v1H18Z M38,38h13v1H38Z M20,39h11v1H20Z M37,39h14v1H37Z M22,40h8v1H22Z M36,40h14v1H36Z M25,41h3v1H25Z M34,41h16v1H34Z M33,42h17v1H33Z M28,43h1v1H28Z M32,43h17v1H32Z M28,44h3v1H28Z M32,44h17v1H32Z M28,45h20v1H28Z M28,46h20v1H28Z M28,47h20v1H28Z M28,48h5v1H28Z M34,48h14v1H34Z M29,49h4v1H29Z M35,49h12v1H35Z M29,50h4v1H29Z M36,50h11v1H36Z M29,51h4v1H29Z M37,51h10v1H37Z M29,52h3v1H29Z M38,52h8v1H38Z M29,53h3v1H29Z M38,53h8v1H38Z M30,54h1v1H30Z M39,54h7v1H39Z M40,55h5v1H40Z M41,56h3v1H41Z"/></svg>
                <span>გაგზავნილი შეტყობინებები</span>
            </a>
        </li>

            <li>
                <a href="{{ route('admin.products.product.stock.inventories') }}" class="waves-effect ">
                    <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 76" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.42" width="76" height="69.16" rx="19.00" fill="#24bf4c"/><path fill="#fff" fill-rule="evenodd" d="M37,15h2v1H37Z M36,16h5v1H36Z M34,17h9v1H34Z M33,18h11v1H33Z M31,19h15v1H31Z M29,20h18v1H29Z M27,21h22v1H27Z M26,22h25v1H26Z M24,23h28v1H24Z M23,24h31v1H23Z M21,25h34v1H21Z M20,26h37v1H20Z M18,27h41v1H18Z M17,28h43v1H17Z M15,29h47v1H15Z M15,30h48v1H15Z M17,31h4v1H17Z M55,31h5v1H55Z M17,32h4v1H17Z M55,32h5v1H55Z M17,33h4v1H17Z M55,33h5v1H55Z M17,34h4v1H17Z M55,34h5v1H55Z M17,35h4v1H17Z M55,35h5v1H55Z M17,36h4v1H17Z M55,36h5v1H55Z M17,37h4v1H17Z M55,37h5v1H55Z M17,38h4v1H17Z M55,38h5v1H55Z M17,39h4v1H17Z M55,39h5v1H55Z M17,40h4v1H17Z M39,40h1v1H39Z M55,40h5v1H55Z M17,41h4v1H17Z M36,41h5v1H36Z M55,41h5v1H55Z M17,42h4v1H17Z M36,42h5v1H36Z M55,42h5v1H55Z M17,43h4v1H17Z M36,43h5v1H36Z M55,43h5v1H55Z M17,44h4v1H17Z M36,44h5v1H36Z M46,44h4v1H46Z M55,44h5v1H55Z M17,45h4v1H17Z M36,45h5v1H36Z M45,45h5v1H45Z M55,45h5v1H55Z M17,46h4v1H17Z M36,46h5v1H36Z M45,46h5v1H45Z M55,46h5v1H55Z M17,47h4v1H17Z M27,47h3v1H27Z M36,47h5v1H36Z M45,47h5v1H45Z M55,47h5v1H55Z M17,48h4v1H17Z M26,48h5v1H26Z M36,48h5v1H36Z M45,48h6v1H45Z M55,48h5v1H55Z M17,49h4v1H17Z M26,49h5v1H26Z M36,49h5v1H36Z M45,49h6v1H45Z M55,49h5v1H55Z M17,50h4v1H17Z M26,50h5v1H26Z M36,50h5v1H36Z M45,50h6v1H45Z M55,50h5v1H55Z M17,51h4v1H17Z M26,51h5v1H26Z M36,51h5v1H36Z M45,51h6v1H45Z M55,51h5v1H55Z M17,52h4v1H17Z M26,52h5v1H26Z M36,52h5v1H36Z M45,52h6v1H45Z M55,52h5v1H55Z M17,53h4v1H17Z M26,53h5v1H26Z M36,53h5v1H36Z M45,53h6v1H45Z M55,53h5v1H55Z M17,54h4v1H17Z M26,54h5v1H26Z M36,54h5v1H36Z M45,54h6v1H45Z M55,54h5v1H55Z M17,55h4v1H17Z M26,55h5v1H26Z M36,55h5v1H36Z M45,55h5v1H45Z M55,55h5v1H55Z M17,56h4v1H17Z M26,56h5v1H26Z M36,56h5v1H36Z M45,56h6v1H45Z M55,56h5v1H55Z M17,57h4v1H17Z M26,57h5v1H26Z M36,57h5v1H36Z M45,57h6v1H45Z M55,57h5v1H55Z M17,58h4v1H17Z M26,58h5v1H26Z M36,58h5v1H36Z M45,58h6v1H45Z M56,58h3v1H56Z"/></svg>
                    <span>საწყობების აღწერის სტატისტიკა</span>
                </a>
            </li>

        <li style="    border-bottom: 1px solid #ffffff1a;">
            <a href="{{ route('admin.sync.index') }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 76" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.42" width="76" height="69.16" rx="19.00" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M34,19h8v1H34Z M31,20h15v1H31Z M29,21h19v1H29Z M27,22h22v1H27Z M26,23h10v1H26Z M40,23h11v1H40Z M25,24h8v1H25Z M44,24h8v1H44Z M57,24h2v1H57Z M24,25h7v1H24Z M46,25h7v1H46Z M56,25h3v1H56Z M23,26h6v1H23Z M47,26h7v1H47Z M55,26h4v1H55Z M22,27h6v1H22Z M49,27h10v1H49Z M22,28h5v1H22Z M50,28h9v1H50Z M21,29h6v1H21Z M50,29h9v1H50Z M21,30h5v1H21Z M49,30h10v1H49Z M21,31h4v1H21Z M48,31h11v1H48Z M20,32h5v1H20Z M48,32h11v1H48Z M20,33h5v1H20Z M49,33h9v1H49Z M20,34h5v1H20Z M53,34h5v1H53Z M20,35h4v1H20Z M55,40h3v1H55Z M54,41h4v1H54Z M20,42h9v1H20Z M53,42h5v1H53Z M20,43h10v1H20Z M53,43h5v1H53Z M20,44h11v1H20Z M53,44h5v1H53Z M20,45h10v1H20Z M52,45h5v1H52Z M20,46h9v1H20Z M51,46h6v1H51Z M20,47h8v1H20Z M51,47h5v1H51Z M20,48h8v1H20Z M50,48h6v1H50Z M20,49h9v1H20Z M49,49h6v1H49Z M20,50h10v1H20Z M47,50h8v1H47Z M20,51h3v1H20Z M25,51h7v1H25Z M46,51h8v1H46Z M20,52h2v1H20Z M26,52h8v1H26Z M44,52h9v1H44Z M20,53h1v1H20Z M27,53h25v1H27Z M29,54h21v1H29Z M30,55h18v1H30Z M32,56h14v1H32Z M35,57h8v1H35Z"/></svg>
                <span>სინქრონიზაცია</span>
            </a>
        </li>
@endif
{{-- 2026-12-16: ჩანს მხოლოდ თუ როლს ეს ფუნქცია ჩართული აქვს (თანამშრომელს გამორთულია — მოთხოვნადი ჩატიდან ემატება) --}}
@if(\App\Services\GmFunctions::allowed(auth()->user(), 'requested'))
        <li style="    border-bottom: 1px solid #ffffff1a;">
            <a href="{{ route('admin.requested-products.index') }}" class="waves-effect ">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 76" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.42" width="76" height="69.16" rx="19.00" fill="#ff9b08"/><path fill="#fff" fill-rule="evenodd" d="M35,17h5v1H35Z M33,18h10v1H33Z M31,19h14v1H31Z M28,20h19v1H28Z M26,21h23v1H26Z M23,22h29v1H23Z M23,23h29v1H23Z M26,24h22v1H26Z M28,25h19v1H28Z M19,26h3v1H19Z M31,26h13v1H31Z M52,26h4v1H52Z M19,27h5v1H19Z M33,27h10v1H33Z M50,27h6v1H50Z M19,28h8v1H19Z M36,28h4v1H36Z M48,28h8v1H48Z M19,29h10v1H19Z M46,29h10v1H46Z M19,30h13v1H19Z M43,30h13v1H43Z M19,31h15v1H19Z M42,31h8v1H42Z M54,31h2v1H54Z M19,32h17v1H19Z M40,32h7v1H40Z M19,33h18v1H19Z M40,33h5v1H40Z M19,34h18v1H19Z M40,34h3v1H40Z M19,35h18v1H19Z M40,35h1v1H40Z M19,36h18v1H19Z M19,37h18v1H19Z M19,38h18v1H19Z M19,39h18v1H19Z M53,39h2v1H53Z M19,40h18v1H19Z M53,40h3v1H53Z M19,41h18v1H19Z M52,41h5v1H52Z M19,42h18v1H19Z M52,42h5v1H52Z M19,43h18v1H19Z M51,43h7v1H51Z M19,44h18v1H19Z M50,44h9v1H50Z M19,45h18v1H19Z M45,45h19v1H45Z M19,46h18v1H19Z M44,46h21v1H44Z M19,47h18v1H19Z M44,47h20v1H44Z M20,48h17v1H20Z M46,48h17v1H46Z M22,49h15v1H22Z M47,49h15v1H47Z M24,50h13v1H24Z M48,50h13v1H48Z M26,51h11v1H26Z M49,51h11v1H49Z M29,52h8v1H29Z M48,52h12v1H48Z M31,53h6v1H31Z M48,53h13v1H48Z M34,54h3v1H34Z M48,54h13v1H48Z M48,55h6v1H48Z M55,55h6v1H55Z M48,56h4v1H48Z M57,56h4v1H57Z M48,57h2v1H48Z M59,57h2v1H59Z"/></svg>
                <span>მოთხოვნადი პროდუქციები</span>
            </a>
        </li>
@endif

        @if(currentUser()->hasRole('ადმინისტრატორი'))
<li><a href="{{ route('admin.documents.index') }}" class="waves-effect"><svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 76" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.42" width="76" height="69.16" rx="19.00" fill="#8845cf"/><path fill="#fff" fill-rule="evenodd" d="M20,22h14v1H20Z M19,23h16v1H19Z M18,24h18v1H18Z M18,25h19v1H18Z M18,26h19v1H18Z M18,27h20v1H18Z M18,28h39v1H18Z M18,29h40v1H18Z M18,30h41v1H18Z M18,31h41v1H18Z M18,32h41v1H18Z M18,33h41v1H18Z M18,34h41v1H18Z M18,35h41v1H18Z M18,36h41v1H18Z M18,37h41v1H18Z M18,38h41v1H18Z M18,39h41v1H18Z M18,40h41v1H18Z M18,41h41v1H18Z M18,42h41v1H18Z M18,43h41v1H18Z M18,44h41v1H18Z M18,45h41v1H18Z M18,46h41v1H18Z M18,47h41v1H18Z M18,48h41v1H18Z M18,49h41v1H18Z M18,50h41v1H18Z M19,51h40v1H19Z M20,52h38v1H20Z M21,53h36v1H21Z"/></svg><span>დოკუმენტების მართვა</span></a></li>
@endif



<li class="menu-title bacsss third-color" key="t-menu">თანამშრომლები</li>







        <li class="bacsss">
            <a href="{{ route('admin.tickets.index') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="29" height="29" aria-hidden="true" focusable="false"><rect y="2.88" width="64" height="58.24" rx="16.00" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M28,13h10v1H28Z M26,14h15v1H26Z M24,15h19v1H24Z M22,16h22v1H22Z M21,17h24v1H21Z M20,18h26v1H20Z M19,19h11v1H19Z M35,19h12v1H35Z M18,20h10v1H18Z M37,20h11v1H37Z M18,21h9v1H18Z M39,21h10v1H39Z M17,22h9v1H17Z M40,22h9v1H40Z M17,23h9v1H17Z M40,23h10v1H40Z M16,24h10v1H16Z M31,24h4v1H31Z M40,24h10v1H40Z M16,25h11v1H16Z M30,25h5v1H30Z M40,25h11v1H40Z M16,26h19v1H16Z M40,26h11v1H40Z M15,27h20v1H15Z M40,27h11v1H40Z M15,28h18v1H15Z M40,28h11v1H40Z M15,29h17v1H15Z M39,29h12v1H39Z M15,30h16v1H15Z M38,30h13v1H38Z M15,31h16v1H15Z M37,31h14v1H37Z M16,32h14v1H16Z M35,32h16v1H35Z M16,33h14v1H16Z M35,33h16v1H35Z M16,34h15v1H16Z M34,34h16v1H34Z M16,35h34v1H16Z M17,36h33v1H17Z M17,37h14v1H17Z M35,37h14v1H35Z M18,38h12v1H18Z M35,38h14v1H35Z M18,39h12v1H18Z M35,39h13v1H35Z M19,40h11v1H19Z M35,40h12v1H35Z M19,41h12v1H19Z M34,41h13v1H34Z M19,42h27v1H19Z M18,43h26v1H18Z M18,44h25v1H18Z M18,45h23v1H18Z M17,46h7v1H17Z M28,46h11v1H28Z M17,47h5v1H17Z M17,48h2v1H17Z"/></svg>
                <span>საკითხები</span>
            </a>
        </li>



        @if(currentUser()->hasRole('ადმინისტრატორი'))
        <li class="bacsss">
            <a href="{{ route('admin.users.bonus.index') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 65 65" width="29" height="29" aria-hidden="true" focusable="false"><rect y="2.92" width="65" height="59.15" rx="16.25" fill="#24bf4c"/><path fill="#fff" fill-rule="evenodd" d="M40,13h2v1H40Z M36,14h6v1H36Z M33,15h10v1H33Z M29,16h9v1H29Z M42,16h1v1H42Z M26,17h6v1H26Z M22,18h5v1H22Z M19,19h4v1H19Z M13,22h36v1H13Z M13,23h36v1H13Z M13,24h36v1H13Z M13,25h36v1H13Z M13,26h35v1H13Z M13,27h27v1H13Z M13,28h26v1H13Z M13,29h25v1H13Z M43,29h5v1H43Z M13,30h24v1H13Z M41,30h9v1H41Z M13,31h24v1H13Z M40,31h11v1H40Z M13,32h23v1H13Z M40,32h3v1H40Z M45,32h6v1H45Z M13,33h23v1H13Z M39,33h4v1H39Z M46,33h5v1H46Z M13,34h23v1H13Z M39,34h3v1H39Z M46,34h5v1H46Z M13,35h23v1H13Z M39,35h4v1H39Z M46,35h5v1H46Z M13,36h23v1H13Z M39,36h12v1H39Z M13,37h24v1H13Z M40,37h11v1H40Z M13,38h24v1H13Z M41,38h9v1H41Z M13,39h25v1H13Z M13,40h27v1H13Z M13,41h35v1H13Z M13,42h36v1H13Z M13,43h36v1H13Z M13,44h36v1H13Z M14,45h35v1H14Z M14,46h35v1H14Z M15,47h33v1H15Z"/></svg>
                <span>გამომუშავებული თანხა</span>
            </a>
        </li>





        @endif

        @if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('მენეჯერი'))
        <li class="bacsss">
            <a href="{{ route('admin.employee_ratings.index') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 65 65" width="29" height="29" aria-hidden="true" focusable="false"><rect y="2.92" width="65" height="59.15" rx="16.25" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M25,14h6v1H25Z M23,15h9v1H23Z M22,16h12v1H22Z M21,17h13v1H21Z M20,18h15v1H20Z M20,19h15v1H20Z M20,20h16v1H20Z M20,21h16v1H20Z M20,22h16v1H20Z M20,23h16v1H20Z M20,24h16v1H20Z M20,25h15v1H20Z M21,26h13v1H21Z M21,27h13v1H21Z M23,28h9v1H23Z M24,29h7v1H24Z M44,30h1v1H44Z M43,31h3v1H43Z M42,32h4v1H42Z M42,33h4v1H42Z M21,34h3v1H21Z M42,34h5v1H42Z M19,35h11v1H19Z M41,35h6v1H41Z M17,36h12v1H17Z M38,36h1v1H38Z M40,36h9v1H40Z M16,37h13v1H16Z M33,37h21v1H33Z M15,38h14v1H15Z M33,38h21v1H33Z M14,39h15v1H14Z M34,39h19v1H34Z M14,40h16v1H14Z M35,40h17v1H35Z M13,41h18v1H13Z M36,41h15v1H36Z M13,42h19v1H13Z M37,42h14v1H37Z M13,43h19v1H13Z M38,43h12v1H38Z M13,44h19v1H13Z M38,44h12v1H38Z M13,45h19v1H13Z M37,45h13v1H37Z M13,46h19v1H13Z M37,46h14v1H37Z M17,47h2v1H17Z M37,47h14v1H37Z M37,48h5v1H37Z M46,48h5v1H46Z M37,49h4v1H37Z M48,49h3v1H48Z M37,50h1v1H37Z"/></svg>
                <span>თანამშრომლის შეფასებები</span>
            </a>
        </li>
        <li class="bacsss">
            <a href="{{ route('admin.employee_ratings.index',2) }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 66" width="29" height="29" aria-hidden="true" focusable="false"><rect y="2.97" width="66" height="60.06" rx="16.50" fill="#ff9b08"/><path fill="#fff" fill-rule="evenodd" d="M26,14h5v1H26Z M24,15h10v1H24Z M23,16h11v1H23Z M22,17h13v1H22Z M21,18h15v1H21Z M21,19h15v1H21Z M21,20h16v1H21Z M20,21h17v1H20Z M20,22h17v1H20Z M20,23h17v1H20Z M21,24h15v1H21Z M21,25h15v1H21Z M22,26h14v1H22Z M22,27h13v1H22Z M23,28h12v1H23Z M25,29h9v1H25Z M26,30h6v1H26Z M44,33h2v1H44Z M42,34h5v1H42Z M22,35h13v1H22Z M42,35h5v1H42Z M20,36h15v1H20Z M41,36h7v1H41Z M18,37h17v1H18Z M40,37h9v1H40Z M17,38h17v1H17Z M40,38h9v1H40Z M16,39h18v1H16Z M39,39h11v1H39Z M15,40h18v1H15Z M39,40h11v1H39Z M15,41h17v1H15Z M38,41h13v1H38Z M14,42h18v1H14Z M38,42h13v1H38Z M14,43h17v1H14Z M37,43h15v1H37Z M14,44h17v1H14Z M36,44h16v1H36Z M14,45h16v1H14Z M36,45h17v1H36Z M14,46h16v1H14Z M36,46h17v1H36Z M14,47h16v1H14Z M35,47h19v1H35Z M21,48h8v1H21Z M34,48h21v1H34Z M34,49h21v1H34Z M34,50h21v1H34Z M38,51h16v1H38Z"/></svg>
                <span>თანამშრომლის შეფასებები < 20</span>
            </a>
        </li>
        <li class="bacsss" style="    border-bottom: 1px solid #ffffff1a;">
            <a href="{{ route('admin.users.index') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 66" width="29" height="29" aria-hidden="true" focusable="false"><rect y="2.97" width="66" height="60.06" rx="16.50" fill="#8845cf"/><path fill="#fff" fill-rule="evenodd" d="M24,18h3v1H24Z M22,19h7v1H22Z M40,19h4v1H40Z M20,20h10v1H20Z M38,20h8v1H38Z M19,21h12v1H19Z M37,21h10v1H37Z M19,22h13v1H19Z M37,22h10v1H37Z M18,23h14v1H18Z M37,23h11v1H37Z M18,24h14v1H18Z M37,24h11v1H37Z M18,25h14v1H18Z M37,25h11v1H37Z M18,26h14v1H18Z M37,26h11v1H37Z M18,27h14v1H18Z M37,27h11v1H37Z M19,28h13v1H19Z M37,28h10v1H37Z M19,29h12v1H19Z M38,29h8v1H38Z M20,30h11v1H20Z M39,30h6v1H39Z M21,31h9v1H21Z M23,32h5v1H23Z M37,35h12v1H37Z M20,36h3v1H20Z M29,36h2v1H29Z M38,36h12v1H38Z M17,37h16v1H17Z M39,37h12v1H39Z M16,38h19v1H16Z M40,38h12v1H40Z M15,39h21v1H15Z M41,39h11v1H41Z M14,40h23v1H14Z M41,40h12v1H41Z M13,41h25v1H13Z M41,41h12v1H41Z M13,42h25v1H13Z M42,42h11v1H42Z M13,43h25v1H13Z M42,43h11v1H42Z M13,44h25v1H13Z M42,44h11v1H42Z M12,45h26v1H12Z M42,45h11v1H42Z M12,46h26v1H12Z M13,47h25v1H13Z M13,48h25v1H13Z"/></svg>
                <span>მომხმარებლები</span>
            </a>
        </li>
<li class="bacsss" style="    border-bottom: 1px solid #ffffff1a;">
            <a href="{{ route('admin.customer_restrictions.index') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 66" width="29" height="29" aria-hidden="true" focusable="false"><rect y="2.97" width="66" height="60.06" rx="16.50" fill="#8845cf"/><path fill="#fff" fill-rule="evenodd" d="M24,18h3v1H24Z M22,19h7v1H22Z M40,19h4v1H40Z M20,20h10v1H20Z M38,20h8v1H38Z M19,21h12v1H19Z M37,21h10v1H37Z M19,22h13v1H19Z M37,22h10v1H37Z M18,23h14v1H18Z M37,23h11v1H37Z M18,24h14v1H18Z M37,24h11v1H37Z M18,25h14v1H18Z M37,25h11v1H37Z M18,26h14v1H18Z M37,26h11v1H37Z M18,27h14v1H18Z M37,27h11v1H37Z M19,28h13v1H19Z M37,28h10v1H37Z M19,29h12v1H19Z M38,29h8v1H38Z M20,30h11v1H20Z M39,30h6v1H39Z M21,31h9v1H21Z M23,32h5v1H23Z M37,35h12v1H37Z M20,36h3v1H20Z M29,36h2v1H29Z M38,36h12v1H38Z M17,37h16v1H17Z M39,37h12v1H39Z M16,38h19v1H16Z M40,38h12v1H40Z M15,39h21v1H15Z M41,39h11v1H41Z M14,40h23v1H14Z M41,40h12v1H41Z M13,41h25v1H13Z M41,41h12v1H41Z M13,42h25v1H13Z M42,42h11v1H42Z M13,43h25v1H13Z M42,43h11v1H42Z M13,44h25v1H13Z M42,44h11v1H42Z M12,45h26v1H12Z M42,45h11v1H42Z M12,46h26v1H12Z M13,47h25v1H13Z M13,48h25v1H13Z"/></svg>
                <span>მომხმარებლების შეზღუდვები</span>
            </a>
        </li>
{{--        <li class="bacsss">--}}
{{--            <a href="https://hr.giftoy.ge/api/login_hr?personal_num={{ currentUser()->personal_num }}" target="_blank" class="waves-effect">--}}
{{--                <i class="bx bx-user-circle"></i>--}}
{{--                <span>თანამშრომლები (HR)</span>--}}
{{--            </a>--}}
{{--        </li>--}}
        @endif

        <li class="menu-title four-color" key="t-menu">სხვა</li>
            @if(currentUser()->hasRole('ადმინისტრატორი'))
                @include('admin.partials.invoices-menu-item')
            @endif
        @if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('მენეჯერი'))

        <li>
            <a href="{{ route('admin.blogs.index') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 67 67" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.01" width="67" height="60.97" rx="16.75" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M20,15h31v1H20Z M19,16h33v1H19Z M18,17h35v1H18Z M18,18h35v1H18Z M18,19h4v1H18Z M49,19h4v1H49Z M17,20h5v1H17Z M50,20h3v1H50Z M13,21h9v1H13Z M50,21h4v1H50Z M12,22h10v1H12Z M26,22h20v1H26Z M50,22h4v1H50Z M12,23h4v1H12Z M18,23h4v1H18Z M26,23h20v1H26Z M50,23h3v1H50Z M12,24h3v1H12Z M18,24h4v1H18Z M26,24h20v1H26Z M50,24h3v1H50Z M12,25h3v1H12Z M18,25h4v1H18Z M27,25h19v1H27Z M50,25h3v1H50Z M12,26h3v1H12Z M18,26h4v1H18Z M50,26h3v1H50Z M12,27h3v1H12Z M18,27h4v1H18Z M50,27h3v1H50Z M12,28h3v1H12Z M18,28h4v1H18Z M50,28h3v1H50Z M12,29h3v1H12Z M18,29h4v1H18Z M26,29h20v1H26Z M50,29h3v1H50Z M12,30h3v1H12Z M18,30h4v1H18Z M26,30h20v1H26Z M50,30h3v1H50Z M12,31h3v1H12Z M18,31h4v1H18Z M26,31h19v1H26Z M50,31h3v1H50Z M12,32h3v1H12Z M18,32h4v1H18Z M50,32h3v1H50Z M12,33h3v1H12Z M18,33h4v1H18Z M50,33h3v1H50Z M12,34h3v1H12Z M18,34h4v1H18Z M50,34h3v1H50Z M12,35h3v1H12Z M18,35h4v1H18Z M26,35h20v1H26Z M50,35h3v1H50Z M12,36h3v1H12Z M18,36h4v1H18Z M26,36h20v1H26Z M50,36h3v1H50Z M12,37h3v1H12Z M18,37h4v1H18Z M26,37h19v1H26Z M50,37h3v1H50Z M12,38h3v1H12Z M18,38h4v1H18Z M50,38h3v1H50Z M12,39h3v1H12Z M18,39h4v1H18Z M50,39h3v1H50Z M12,40h3v1H12Z M18,40h4v1H18Z M50,40h3v1H50Z M12,41h3v1H12Z M18,41h4v1H18Z M26,41h12v1H26Z M50,41h3v1H50Z M12,42h3v1H12Z M18,42h4v1H18Z M26,42h20v1H26Z M50,42h3v1H50Z M12,43h3v1H12Z M19,43h3v1H19Z M26,43h20v1H26Z M50,43h4v1H50Z M12,44h3v1H12Z M18,44h4v1H18Z M26,44h17v1H26Z M50,44h4v1H50Z M12,45h3v1H12Z M18,45h4v1H18Z M50,45h4v1H50Z M12,46h3v1H12Z M18,46h4v1H18Z M50,46h4v1H50Z M12,47h4v1H12Z M18,47h4v1H18Z M49,47h4v1H49Z M12,48h13v1H12Z M26,48h5v1H26Z M34,48h5v1H34Z M42,48h2v1H42Z M47,48h6v1H47Z M13,49h39v1H13Z M14,50h38v1H14Z M16,51h34v1H16Z"/></svg>
                <span>სიახლეები</span>
            </a>
        </li>

        @endif




        @if(currentUser()->hasRole('ადმინისტრატორი'))
        <li>
            <a href="{{ route('admin.transactions.index') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 67 67" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.01" width="67" height="60.97" rx="16.75" fill="#00be8b"/><path fill="#fff" fill-rule="evenodd" d="M41,14h1v1H41Z M40,15h3v1H40Z M39,16h5v1H39Z M40,17h5v1H40Z M41,18h5v1H41Z M41,19h6v1H41Z M42,20h6v1H42Z M42,21h7v1H42Z M18,22h32v1H18Z M17,23h34v1H17Z M17,24h34v1H17Z M17,25h33v1H17Z M42,26h7v1H42Z M43,27h5v1H43Z M42,28h5v1H42Z M41,29h5v1H41Z M40,30h5v1H40Z M40,31h4v1H40Z M41,32h2v1H41Z M24,33h1v1H24Z M23,34h3v1H23Z M21,35h6v1H21Z M20,36h6v1H20Z M20,37h5v1H20Z M18,38h6v1H18Z M17,39h6v1H17Z M16,40h31v1H16Z M15,41h33v1H15Z M15,42h33v1H15Z M15,43h33v1H15Z M16,44h8v1H16Z M17,45h6v1H17Z M18,46h6v1H18Z M19,47h6v1H19Z M20,48h6v1H20Z M21,49h5v1H21Z M23,50h3v1H23Z M24,51h1v1H24Z"/></svg>
                <span>ტრანზაქციები</span>
            </a>
        </li>
                  <li>
            <a href="{{ route('admin.settings.ticket_subjects.index') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 67 67" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.01" width="67" height="60.97" rx="16.75" fill="#8845cf"/><path fill="#fff" fill-rule="evenodd" d="M15,14h36v1H15Z M13,15h40v1H13Z M12,16h42v1H12Z M11,17h43v1H11Z M11,18h4v1H11Z M20,18h2v1H20Z M28,18h2v1H28Z M50,18h5v1H50Z M11,19h3v1H11Z M20,19h1v1H20Z M28,19h1v1H28Z M51,19h4v1H51Z M11,20h4v1H11Z M20,20h1v1H20Z M28,20h1v1H28Z M51,20h4v1H51Z M11,21h44v1H11Z M11,22h44v1H11Z M11,23h44v1H11Z M11,24h44v1H11Z M11,25h4v1H11Z M50,25h5v1H50Z M11,26h3v1H11Z M51,26h4v1H51Z M11,27h3v1H11Z M51,27h4v1H51Z M11,28h3v1H11Z M51,28h4v1H51Z M11,29h3v1H11Z M51,29h4v1H51Z M11,30h3v1H11Z M27,30h13v1H27Z M51,30h4v1H51Z M11,31h3v1H11Z M27,31h13v1H27Z M51,31h4v1H51Z M11,32h3v1H11Z M27,32h13v1H27Z M51,32h4v1H51Z M11,33h3v1H11Z M28,33h12v1H28Z M51,33h4v1H51Z M11,34h3v1H11Z M31,34h4v1H31Z M51,34h4v1H51Z M11,35h3v1H11Z M31,35h4v1H31Z M51,35h4v1H51Z M11,36h3v1H11Z M31,36h4v1H31Z M51,36h4v1H51Z M11,37h3v1H11Z M31,37h4v1H31Z M51,37h4v1H51Z M11,38h3v1H11Z M31,38h4v1H31Z M51,38h4v1H51Z M11,39h3v1H11Z M31,39h4v1H31Z M51,39h4v1H51Z M11,40h3v1H11Z M31,40h4v1H31Z M51,40h4v1H51Z M11,41h3v1H11Z M31,41h4v1H31Z M51,41h4v1H51Z M11,42h4v1H11Z M31,42h4v1H31Z M51,42h4v1H51Z M11,43h4v1H11Z M31,43h4v1H31Z M51,43h4v1H51Z M11,44h4v1H11Z M31,44h4v1H31Z M51,44h4v1H51Z M11,45h4v1H11Z M51,45h4v1H51Z M11,46h4v1H11Z M51,46h4v1H51Z M11,47h4v1H11Z M51,47h4v1H51Z M11,48h4v1H11Z M51,48h4v1H51Z M11,49h4v1H11Z M50,49h5v1H50Z M11,50h43v1H11Z M12,51h41v1H12Z M13,52h39v1H13Z M14,53h36v1H14Z"/></svg>
                <span>საკითხის სათაურები</span>
            </a>
        </li>
        <li>
            <a href="{{ route('admin.reports.orders') }}" class="waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 67 67" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.01" width="67" height="60.97" rx="16.75" fill="#008df8"/><path fill="#fff" fill-rule="evenodd" d="M44,14h5v1H44Z M42,15h8v1H42Z M42,16h9v1H42Z M42,17h9v1H42Z M42,18h9v1H42Z M42,19h9v1H42Z M42,20h9v1H42Z M42,21h9v1H42Z M42,22h9v1H42Z M42,23h9v1H42Z M30,24h6v1H30Z M42,24h9v1H42Z M29,25h8v1H29Z M42,25h9v1H42Z M28,26h9v1H28Z M42,26h9v1H42Z M28,27h9v1H28Z M42,27h9v1H42Z M28,28h9v1H28Z M42,28h9v1H42Z M28,29h9v1H28Z M42,29h9v1H42Z M28,30h9v1H28Z M42,30h9v1H42Z M28,31h9v1H28Z M42,31h9v1H42Z M16,32h7v1H16Z M28,32h9v1H28Z M42,32h9v1H42Z M15,33h9v1H15Z M28,33h9v1H28Z M42,33h9v1H42Z M14,34h10v1H14Z M28,34h9v1H28Z M42,34h9v1H42Z M14,35h10v1H14Z M28,35h9v1H28Z M42,35h9v1H42Z M14,36h10v1H14Z M28,36h9v1H28Z M42,36h9v1H42Z M14,37h10v1H14Z M28,37h9v1H28Z M42,37h9v1H42Z M14,38h10v1H14Z M28,38h9v1H28Z M42,38h9v1H42Z M14,39h10v1H14Z M28,39h9v1H28Z M42,39h9v1H42Z M14,40h10v1H14Z M28,40h9v1H28Z M42,40h9v1H42Z M15,41h9v1H15Z M28,41h9v1H28Z M42,41h9v1H42Z M15,42h9v1H15Z M28,42h9v1H28Z M42,42h9v1H42Z M15,43h9v1H15Z M28,43h9v1H28Z M42,43h9v1H42Z M15,44h9v1H15Z M28,44h9v1H28Z M42,44h9v1H42Z M15,45h9v1H15Z M28,45h9v1H28Z M42,45h9v1H42Z M15,46h9v1H15Z M28,46h9v1H28Z M42,46h9v1H42Z M15,47h9v1H15Z M28,47h9v1H28Z M42,47h9v1H42Z M15,48h8v1H15Z M29,48h8v1H29Z M42,48h8v1H42Z M47,49h1v1H47Z"/></svg>
                <span>რეპორტები</span>
            </a>
        </li>

        <li>
            <a href="javascript: void(0);" class="has-arrow waves-effect">
                <svg class="giftoy-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 67 67" width="29" height="29" aria-hidden="true" focusable="false"><rect y="3.01" width="67" height="60.97" rx="16.75" fill="#24bf4c"/><path fill="#fff" fill-rule="evenodd" d="M30,13h6v1H30Z M30,14h6v1H30Z M30,15h6v1H30Z M30,16h6v1H30Z M30,17h6v1H30Z M20,18h3v1H20Z M29,18h8v1H29Z M44,18h2v1H44Z M19,19h5v1H19Z M26,19h14v1H26Z M42,19h5v1H42Z M18,20h30v1H18Z M18,21h31v1H18Z M18,22h31v1H18Z M19,23h29v1H19Z M20,24h11v1H20Z M35,24h12v1H35Z M20,25h8v1H20Z M38,25h8v1H38Z M20,26h7v1H20Z M39,26h8v1H39Z M19,27h7v1H19Z M40,27h7v1H40Z M19,28h7v1H19Z M41,28h7v1H41Z M18,29h7v1H18Z M41,29h7v1H41Z M14,30h11v1H14Z M42,30h11v1H42Z M14,31h10v1H14Z M42,31h11v1H42Z M14,32h10v1H14Z M42,32h11v1H42Z M14,33h10v1H14Z M42,33h11v1H42Z M14,34h10v1H14Z M42,34h11v1H42Z M14,35h10v1H14Z M42,35h11v1H42Z M18,36h7v1H18Z M42,36h7v1H42Z M19,37h6v1H19Z M41,37h7v1H41Z M19,38h7v1H19Z M40,38h8v1H40Z M20,39h7v1H20Z M40,39h7v1H40Z M20,40h8v1H20Z M38,40h9v1H38Z M20,41h10v1H20Z M36,41h11v1H36Z M19,42h28v1H19Z M18,43h30v1H18Z M17,44h32v1H17Z M18,45h31v1H18Z M19,46h5v1H19Z M26,46h14v1H26Z M41,46h7v1H41Z M20,47h3v1H20Z M29,47h9v1H29Z M43,47h4v1H43Z M21,48h1v1H21Z M30,48h6v1H30Z M44,48h2v1H44Z M30,49h6v1H30Z M30,50h6v1H30Z M30,51h6v1H30Z M30,52h6v1H30Z"/></svg>
                <span key="t-dashboards">პარამეტრები</span>
            </a>
            <ul class="sub-menu" aria-expanded="false">
                <li><a href="{{ route('admin.settings.pages.index') }}" key="t-default">გვერდები</a></li>
                {{---<li><a href="{{ route('admin.settings.languages.index') }}" key="t-default">თარგმანი</a></li>---}}
                <li><a href="{{ route('admin.settings.stocks.index') }}" key="t-default">ფილიალები</a></li>
            </ul>
        </li>
        @endif


    </ul>
</div>
