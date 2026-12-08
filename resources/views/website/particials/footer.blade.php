<footer class="aq-footer">

  <div class="container">

      <div class="row gy-5">

      

          <div class="col-xl-4 col-lg-5">

              <a href="/" class="aq-footer-logo">

                <img src="/assets/images/footer-logo.svg?v={{ @filemtime(public_path('assets/images/footer-logo.svg')) ?: 1 }}" width="136" height="36" alt="Giftoy" loading="lazy" decoding="async">
                  

              </a>

              <p class="aq-footer-about">

                   სათამაშოების ყველაზე დიდი ქსელი საქართველოში  — 
                  23 ფილიალი, სწრაფი მიწოდება და
                  საუკეთესო ფასები ყველა ასაკის ბავშვისთვის.

              </p>

              <a href="tel:+995706706706"
                 class="aq-footer-phone">

                  <div class="aq-footer-phone-icon">

                      <i class="bi bi-telephone"></i>

                  </div>

                  <div>

                      <small>

                          ცხელი ხაზი

                      </small>

                      <strong>

                          +995 706 706 706

                      </strong>

                  </div>

              </a>

          </div>




          <div class="col-xl-2 col-lg-2 col-md-4">

              <h4 class="aq-footer-heading">

                  კატალოგი

              </h4>

              <ul class="aq-footer-links">
              @foreach($categories->take(5) as $category)

                  <li><a href="{{ route('products', ['category_id' => $category->infinati_category_id]) }}">  {{ $category->title }}</a></li>

                  @endforeach

              </ul>

              <a href="/products"
                 class="aq-footer-more">

                  ყველა კატეგორია

                  <i class="bi bi-arrow-right"></i>

              </a>

          </div>



   

          <div class="col-xl-3 col-lg-3 col-md-4">

              <h4 class="aq-footer-heading">

                  დახმარება

              </h4>

              <ul class="aq-footer-links">

                  <li><a href="/page/3">კორპორატიული გაყიდვები</a></li>

                  <li><a href="/page/4">მიწოდების სერვისი</a></li>

                  <li><a href="/page/5">ნივთის დაბრუნება</a></li>

                  <li><a href="/page/6">გადახდის მეთოდები</a></li>


              </ul>

          </div>



 

          <div class="col-xl-3 col-lg-2 col-md-4">

              <h4 class="aq-footer-heading">

                  კომპანია

              </h4>

              <ul class="aq-footer-links">

                  <li><a href="/page/1">ჩვენ შესახებ</a></li>


                  <li><a href="/login">პროფილი</a></li>

                  <li><a href="/register">რეგისტრაცია</a></li>

                  <li><a href="/contact">კონტაქტი</a></li>

                 

              </ul>

          </div>

      </div>





      <div class="aq-footer-middle">

          <div class="aq-payment">

              <span>

                  მიიღეთ გადახდები:

              </span>

              <div class="">

                  <img src="{{asset('/assets/images/payments.png')}}">

                  
              </div>

          </div>



          <div class="aq-store-buttons">

              <span>

                  აპლიკაცია:

              </span>

              <a href="https://apps.apple.com/us/app/giftoy/id67387380" target="_blank">

                <img src="/assets/images/footer-appstore.svg?v={{ @filemtime(public_path('assets/images/footer-appstore.svg')) ?: 1 }}" width="117" height="42" alt="App Store" loading="lazy" decoding="async">
                  

              </a>

              <a href="https://play.google.com/store/apps/details?id=com.giftoy.app&hl=en" target="_blank">

                <img src="/assets/images/footer-gplay.svg?v={{ @filemtime(public_path('assets/images/footer-gplay.svg')) ?: 1 }}" width="125" height="42" alt="Google Play" loading="lazy" decoding="async">
                  

              </a>

          </div>

      </div>





      <div class="aq-footer-bottom">

          <div>

              © 2026 Giftoy.ge —
              ყველა უფლება დაცულია

          </div>

          <div class="aq-footer-policy">

              <a href="/page/2">

                  წესები და პირობები

              </a>

              <a href="/page/7">

                  კონფიდენციალურობა

              </a>

          </div>

          <div class="aq-footer-social">

              <a href="https://www.facebook.com/Giftoy.ge" target="_blank"><i class="bi bi-facebook"></i></a>

              <a href="https://www.instagram.com/Gif_toy" target="_blank"><i class="bi bi-instagram"></i></a>

              <a href="https://www.tiktok.com/@gif_toy" target="_blank"><i class="bi bi-tiktok"></i></a>

              <a href="https://www.youtube.com/channel/UCzM1FibHxsl3sR0xA6BG-9w" target="_blank"><i class="bi bi-youtube"></i></a>

          </div>

      </div>

  </div>

</footer>