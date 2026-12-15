{{-- 2026-12-15: V7.1 ქვედა ნაწილი --}}
<footer class="v7-foot">
  <div class="v7-foot-strip">
    <a href="tel:+995706706706"><i class="bi bi-telephone"></i> +995 706 706 706</a>
    <a href="/branches"><i class="bi bi-geo-alt"></i> {{ isset($branches) ? count($branches) : '' }} ფილიალი რუკაზე <i class="bi bi-arrow-up-right"></i></a>
    <a href="/contact"><i class="bi bi-chat-dots"></i> მოგვწერე</a>
    <a href="{{ route('page',1) }}" class="v7-foot-more">მაღაზიის ინფორმაცია <i class="bi bi-arrow-right"></i></a>
  </div>
  <div class="v7-foot-main">
    <div>
      <h4>შეკვეთა და გადახდა</h4>
      <p><a href="/page/4">მიწოდება</a><a href="/page/5">დაბრუნება</a><a href="/page/6">გადახდა</a></p>
      <div class="v7-pay"><span>VISA</span><span>MC</span><span>BOG</span><span>TBC</span><span>Apple Pay</span><span>G Pay</span></div>
    </div>
    <div>
      <h4>კომპანია</h4>
      <p><a href="{{ route('page',1) }}">ჩვენ შესახებ</a><a href="/contact">კონტაქტი</a><a href="/page/3">კორპორატიული</a></p>
      <p><a href="/page/2">წესები და პირობები</a><a href="/blog">სიახლეები</a></p>
    </div>
    <div>
      <h4>სოციალური ქსელები</h4>
      <p class="v7-soc">
        <a href="https://www.facebook.com/Giftoy.ge" target="_blank" rel="noopener" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
        <a href="https://www.instagram.com/Gif_toy" target="_blank" rel="noopener" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
        <a href="https://www.tiktok.com/@gif_toy" target="_blank" rel="noopener" aria-label="TikTok"><i class="bi bi-tiktok"></i></a>
        <a href="https://www.youtube.com/channel/UCzM1FibHxsl3sR0xA6BG-9w" target="_blank" rel="noopener" aria-label="YouTube"><i class="bi bi-youtube"></i></a>
      </p>
    </div>
    <div>
      <h4>აპლიკაცია</h4>
      <p class="v7-stores">
        <a href="https://apps.apple.com/us/app/giftoy/id6738738009" target="_blank" rel="noopener"><i class="bi bi-apple"></i> App Store</a>
        <a href="https://play.google.com/store/apps/details?id=com.giftoy.app" target="_blank" rel="noopener"><i class="bi bi-google-play"></i> Google Play</a>
      </p>
    </div>
  </div>
  <div class="v7-foot-copy">© {{ date('Y') }} Giftoy.ge</div>
</footer>
